"""Collect without practicing, including the lower vines, in disposable guest profiles."""
from estate_mobile import *

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(browser,errors,320)
    p.set_default_timeout(15000)
    def saved():
        return p.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    def check(amount):
        s=saved()
        assert not s['days']
        assert list(s['fruit']['harvests'].values())==[amount]
        assert not s['fruit'].get('daily') and not s['fruit'].get('qualified')
        assert p.locator('.farm [data-do="collect"]').is_disabled()
        assert p.locator('.farm [data-countdown]').is_visible()
    tap_action(p,'page:3')
    assert 'Harvest +2' in p.inner_text('.farm')
    p.locator('.v-pick').tap()
    check(2)
    p.reload()
    tap_action(p,'page:3')
    check(2)
    assert '22 fruit' in p.inner_text('.farm')
    seed(p,25,0)
    p.locator('.v-map').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    coords=p.locator('.valley').evaluate("""el=>{
        const pt=new DOMPoint(976,1000).matrixTransform(el.getScreenCTM())
        return [pt.x,pt.y]
    }""")
    p.touchscreen.tap(*coords)
    collect=p.locator('.workshop [data-do="collect"]')
    assert 'Harvest +4' in collect.inner_text()
    collect.tap()
    assert collect.is_disabled()
    tap_action(p,'close')
    check(4)
    p.reload()
    tap_action(p,'page:3')
    check(4)
    assert not errors,errors
    browser.close()
    print('Free starter and Lower vineyard collection, shared timer, reload, streak and quest isolation passed')
