"""Check the vineyard introduction with a disposable guest."""
import json
from pathlib import Path
from shutil import which
from sys import argv
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
    page = browser.new_page(viewport={"width": 360, "height": 740}, timezone_id="UTC",
                            has_touch=True, is_mobile=True, service_workers="block")
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def serve(route):
        url = urlparse(route.request.url)
        if url.hostname == "localhost":
            file = Path("pages") / (url.path.removeprefix("/Abide/") or "index.html")
            assert file.resolve().is_relative_to(Path("pages").resolve())
            return route.fulfill(path=file)
        return route.fulfill(json={"external": {"google": False}},
                             headers={"Access-Control-Allow-Origin": "*"})

    def tap(action):
        page.locator(f'[data-do="{action}"]:visible').first.tap()


    def dismiss(which="next"):
        page.locator(f'[data-guide="{which}"]').tap()
        page.wait_for_selector("dialog.guide", state="detached")

    def check_tip(title):
        page.wait_for_selector("dialog.guide[open]")
        assert page.inner_text("#pip-title") == title
        assert page.locator(".pip-scene").count() == 1
        assert page.evaluate("document.querySelector('dialog.guide').scrollWidth <= innerWidth")

    live = "--live" in argv
    if not live:
        page.route("**/*", serve)
    page.set_viewport_size(dict(width=320, height=568))
    page.goto("https://dy2nd.github.io/Abide/" if live else "https://localhost/Abide/")
    check_tip("Welcome to Abide")
    line = page.inner_text("#pip-line")
    assert all(word in line for word in ["Pip", "Jesus", "vine", "fruit", "village"])
    assert page.locator(".pip-hop animateTransform").count()
    page.wait_for_timeout(900)
    page.locator(".pip-scene").tap()
    page.wait_for_selector("dialog.guide", state="detached")
    page.reload()
    page.wait_for_selector(".understand")
    assert not page.locator("dialog.guide").count()
    for action,title in [("daily","A little each day"),("page:1","Time for Review"),
                         ("page:2","Your verses"),("page:3","Welcome to my home!"),
                         ("farm","A place to grow"),("more","Find your next verse")]:
        tap(action)
        check_tip(title)
        dismiss()
        if action in ["daily","farm","more"]:
            tap("close")
    tap("page:0")
    tap("page:3")
    assert not page.locator("dialog.guide").count()
    page.emulate_media(reduced_motion="reduce")
    tap("settings")
    tap("guide")
    check_tip("Welcome to Abide")
    assert not page.locator(".pip-hop animateTransform").count()
    assert not page.evaluate("document.querySelector('dialog.guide').getAnimations({subtree:true}).length")
    dismiss("skip")
    page.reload()
    tap("page:1")
    assert not page.locator("dialog.guide").count()
    assert not page.evaluate("localStorage.getItem('abide-pages-v1:/Abide/')")
    # Returning guests who saw the old welcome get the new greeting once.
    # Their other tips stay dismissed. The existing skip-all case is above.
    page.evaluate("""localStorage.setItem('abide-guide-v1:/Abide/:guest',
                                           JSON.stringify(['practice', 'review']))""")
    page.reload()
    check_tip("Welcome to Abide")
    dismiss()
    tap("page:1")
    assert not page.locator("dialog.guide").count()
    page.reload()
    page.wait_for_selector(".understand")
    assert not page.locator("dialog.guide").count()
    assert not errors, errors
    browser.close()
    print("First visits, scene tap, persistence, replay, reduced motion and skip passed")
