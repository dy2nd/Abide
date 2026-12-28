"""Pip on a small phone, including a skipped tour and an ordinary return visit."""
from estate_mobile import *

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    errors=[]
    p=phone(browser,errors,320)
    p.set_default_timeout(15000)
    p.set_viewport_size({"width":320,"height":568})
    seed(p,10)
    prefs='abide-guide-v1:/Abide/:guest'
    def dismiss(title):
        p.wait_for_selector("dialog.guide[open]")
        assert p.inner_text('#pip-title')==title
        assert p.locator('#pip-line').inner_text().strip()
        assert p.locator('dialog.guide').evaluate('e=>e.scrollWidth<=e.clientWidth')
        p.locator('[data-guide=next]').tap()
        p.wait_for_selector("dialog.guide",state="detached")
    def help_at(parent,title):
        p.locator(parent+' [data-pip-help]').tap()
        dismiss(title)
    def find():
        if not p.locator('.v-properties[open]').count():p.locator('.v-properties summary').tap()
        p.locator('[data-plot=scholar]').tap()
        assert p.locator('.v-focus').is_visible()
    find()
    assert not p.locator('dialog.guide').count()
    help_at('.v-focus','Scholar’s House')
    assert p.evaluate("k=>JSON.parse(localStorage.getItem(k))",prefs)==['*']
    p.evaluate("k=>localStorage.setItem(k,JSON.stringify(['vine-3-practice','vine-4-village']))",prefs)
    p.reload()
    tap_action(p,'page:3')
    find()
    dismiss('Scholar’s House')
    tap_action(p,'place:scholar')
    assert not p.locator('dialog.guide').count()
    help_at('.modalTitle','Scholar’s House')
    tap_action(p,'close')
    p.reload()
    tap_action(p,'page:3')
    find()
    assert not p.locator('dialog.guide').count()
    tap_action(p,'shop')
    help_at('.modalTitle','Vineyard shop')
    tap_action(p,'place:library')
    dismiss('Village Library')
    assert p.locator('.estate-sheet').is_visible()
    tap_action(p,'close')
    tap_action(p,'more')
    dismiss('What do you need today?')
    p.locator('.find input').fill('John')
    help_at('.modalTitle','What do you need today?')
    assert p.input_value('.find input')=='John'
    assert p.locator('#dialog-title').evaluate('e=>e.offsetHeight<40')
    assert not errors,errors
    print('Pip first and repeat visits, manual help, skip preference, purchase preview and search passed')
    browser.close()
