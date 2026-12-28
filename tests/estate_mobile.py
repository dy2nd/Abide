"""Drive real buttons in a disposable mobile browser, without production accounts."""
from datetime import date,timedelta
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from sys import argv
import json,shutil

base=Path(argv[1] if len(argv)>1 else "pages").resolve()
refs=[r for r in json.loads(Path("niv-catalog.json").read_text())["verses"] if "–" not in r and "-" not in r]
key="abide-pages-v1:/Abide/"
def tap_action(p,action):
    target='[data-do="'+action+'"]'
    group=p.locator('dialog[open] .estate-shop details:not([open]):has('+target+') summary')
    if group.count():group.tap()
    p.locator(target+':visible').first.tap()
def seed(p,n,days=1):
    data=dict(cards=[],mastered=refs[:n],days=[str(date(2025,1,1)+timedelta(i)) for i in range(days)],reverse=False,romansAdded=True)
    p.evaluate("([k,v])=>localStorage.setItem(k,JSON.stringify(v))",[key,data])
    p.reload()
    p.locator('[data-do="page:3"]').first.tap()
    assert p.locator(".village").get_attribute("data-level")==str(n)
def phone(b,errors,width=360):
    p=b.new_page(viewport={"width":width,"height":740},reduced_motion="reduce",is_mobile=True,has_touch=True,service_workers="block")
    p.set_default_timeout(5000)
    def route(r):
        u=urlparse(r.request.url)
        if u.hostname=="localhost":
            file=(base/(u.path.removeprefix("/Abide/") or "index.html")).resolve()
            assert file.is_relative_to(base)
            return r.fulfill(path=file)
        return r.fulfill(json={"external":{"google":False}},headers={"Access-Control-Allow-Origin":"*"})
    p.route("**/*",route)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto("https://localhost/Abide/")
    p.locator("[data-guide=skip]").tap()
    p.wait_for_selector("dialog.guide",state="detached")
    return p
if __name__=="__main__":
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which("chromium"))
        errors=[]
        p=phone(b,errors,320)
        seed(p,250,100)
        p.locator(".v-properties summary").tap()
        buttons=p.locator("[data-plot]")
        assert buttons.count()==22
        for button in buttons.all():
            place=button.get_attribute("data-plot")
            button.tap()
            if place=="vineyard":
                assert p.locator('.v-map').evaluate("el=>el===document.activeElement && el.getBoundingClientRect().top>=-1 && el.getBoundingClientRect().bottom<=innerHeight")
                assert p.locator('.v-focus .v-harvest').is_visible()
                assert not p.locator('.v-shortcuts').count()
            else:
                assert p.locator(".v-focus").is_visible(),place
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors,errors
        print("All 22 places accessible on 320px phone")
        b.close()
