"""Read and pray without grading, charging or recording a prayer."""
from estate_mobile import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(b,errors,320)
    p.set_default_timeout(15000)
    p.set_viewport_size(dict(width=320,height=568))
    def saved():return p.evaluate("k=>localStorage.getItem(k)",key)
    def tap_roof():
        p.locator('.v-map').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        point=p.locator('.valley').evaluate('e=>{const v=new DOMPoint(-685,519).matrixTransform(e.getScreenCTM());return [v.x,v.y]}')
        p.touchscreen.tap(*point)
        p.wait_for_selector('.chapel-reading')
    def fits():
        assert p.locator('dialog:has(.chapel)').evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    seed(p,249)
    assert not p.locator('[data-find="250"],[data-site="250"]').count()
    seed(p,250)
    before=saved()
    tap_roof()
    fits()
    assert p.inner_text('.chapel h3')=='John 15:5'
    p.locator('[data-choose]').tap()
    fits()
    assert p.locator('[data-choice]').count()==8
    p.locator('.chapel input').fill('wisdom')
    p.locator('[data-choice]').tap()
    assert p.inner_text('.chapel h3')=='James 1:5'
    p.locator('[data-pray]').tap()
    fits()
    assert 'wisdom' in p.inner_text('.chapel-prayer')
    p.locator('[data-read]').tap()
    assert p.inner_text('.chapel h3')=='James 1:5'
    p.locator('[data-pray]').tap()
    p.locator('.chapel-main').tap()
    assert not p.locator('dialog[open]').count() and saved()==before
    data=json.loads(before)
    words='My saved wording <em>personal</em> & '+('a long reading '*75)
    data['cards']=[dict(id=2002,ref='Job 1:21',words=words,n=0,star=True)]
    p.evaluate('([k,d])=>localStorage.setItem(k,JSON.stringify(d))',[key,data])
    p.reload()
    tap_action(p,'page:3')
    before=saved()
    p.locator('.v-properties summary').tap()
    p.locator('[data-find="250"]').tap()
    tap_action(p,'chapel')
    assert p.locator('.chapel blockquote').text_content()==words
    assert not p.locator('.chapel em').count()
    p.locator('[data-pray]').tap()
    p.locator('.chapel-prayer').wait_for()
    assert 'phrase' in p.inner_text('.chapel-prayer')
    fits()
    p.locator('.chapel-main').tap()
    assert saved()==before and not errors,errors
    b.close()
    print('Chapel threshold, roof tap, eight readings, prayer, Find, long bookmark and unchanged progress passed')
