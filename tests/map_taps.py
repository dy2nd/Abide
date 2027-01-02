"""Real roof taps open menus without moving the camera, buying or harvesting."""
from estate_mobile import *

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(browser,errors,320)
    p.set_default_timeout(15000)
    seed(p,8)
    m=p.locator('.v-map')
    m.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    svg=p.locator('.valley')
    def point(x,y):
        return svg.evaluate('''(el,xy)=>{
            const pt=new DOMPoint(...xy).matrixTransform(el.getScreenCTM())
            return [pt.x,pt.y]
        }''',[x,y])
    def touch(x,y,expected):
        camera=svg.get_attribute('viewBox')
        previous=p.evaluate("k=>JSON.parse(localStorage.getItem(k)).fruit",key)
        p.touchscreen.tap(*point(x,y))
        p.wait_for_selector('dialog[open]')
        assert p.inner_text('#dialog-title')==expected,(x,y,p.inner_text('#dialog-title'))
        if expected=='Hillside Cottage':assert p.locator('.today-panel .quest-pick').count()==3
        if expected=='Olive mill':assert p.locator('.mill-readings .rec').count()==3
        if expected=='Vineyard':
            tap_action(p,'path:capacity')
            assert p.inner_text('#dialog-title')==expected
        tap_action(p,'close')
        assert not p.locator('dialog[open]').count()
        assert camera==svg.get_attribute('viewBox')
        assert previous==p.evaluate("k=>JSON.parse(localStorage.getItem(k)).fruit",key)

    touch(1080,405,'Hillside Cottage')
    touch(936,490,'Scholar’s House')
    touch(810,625,'Pip’s Hut')
    touch(1366,903,'Village Library')
    touch(1452,395,'Olive mill')
    touch(1235,427,'Grower’s cottage')
    touch(1060,690,'Vineyard')
    p.locator('.v-properties summary').tap()
    p.locator('[data-plot=scholar]').tap()
    assert p.locator('.v-focus').is_visible() and not p.locator('dialog[open]').count()
    touch(936,490,'Scholar’s House')
    # A drag beginning on the same roof pans without opening its menu.
    x,y=point(936,490)
    camera=svg.get_attribute('viewBox')
    cdp=p.context.new_cdp_session(p)
    for event,dx in [('Start',0),('Move',18),('Move',70),('End',None)]:
        points=[] if dx is None else [dict(x=x+dx,y=y,id=1)]
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=points))
    p.wait_for_function("!document.querySelector('.v-scene').style.transform")
    assert camera!=svg.get_attribute('viewBox')
    assert not p.locator('dialog[open]').count()
    # Finish the raw CDP gesture before using Playwright's next input device.
    # Never calculate a roof coordinate while it is outside the zoomed view.
    p.locator('[data-place="3"]').click()
    p.wait_for_selector('.v-map[data-overview]')
    m.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    p.touchscreen.tap(*point(1235,427))
    tap_action(p,'upgrade:growerHome')
    # Finish the raw CDP gesture before using Playwright's next input device.
    # Never calculate a roof coordinate while it is outside the zoomed view.
    p.locator('[data-place="3"]').click()
    p.wait_for_selector('.v-map[data-overview]')
    m.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    p.touchscreen.tap(*point(1235,427))
    assert p.locator('.workshop[data-shop=homes]').is_visible()
    assert p.inner_text('#dialog-title')=='Grower’s cottage'
    assert p.locator('dialog[open]').count()==1
    tap_action(p,'close')
    assert not p.locator('dialog[open]').count()
    assert not errors,errors
    browser.close()
    print('Direct map visits, previews, Find, drag, camera and fruit checks passed')
