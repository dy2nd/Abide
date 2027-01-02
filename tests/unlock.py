"""Wait past all old timers, then deliberately advance or dismiss each reveal."""
from estate_mobile import *
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    errors=[]
    p=phone(browser,errors,320)
    p.set_viewport_size(dict(width=320,height=568))
    p.set_default_timeout(15000)
    def tap(action):tap_action(p,action)
    def saved():return p.evaluate("k=>localStorage.getItem(k)",key)
    notice=p.locator('.estate-reveal')
    def check(name):
        assert notice.is_visible() and name in notice.inner_text()
        assert notice.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        assert notice.locator('button').bounding_box()['y']<p.locator('nav').bounding_box()['y']-40
    seed(p,10)
    p.emulate_media(reduced_motion='no-preference')
    tap('shop')
    tap('place:library')
    tap('construct:library')
    before=saved()
    p.wait_for_timeout(3400)
    check('Village Library')
    assert notice.locator('button').inner_text()=='Got it'
    notice.locator('button').tap()
    assert not notice.count() and saved()==before
    assert json.loads(before)['fruit']['estate']['paid']['library']==60
    p.emulate_media(reduced_motion='reduce')
    data=dict(cards=[dict(id=12,n=2,stage=3,turn='recite',ref='John 1:1',words='A test passage')],
              mastered=['Genesis 1:1','Genesis 1:2'],days=[],reverse=False,romansAdded=True)
    p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,data])
    p.reload()
    tap('flip')
    tap('right')
    before=saved()
    p.wait_for_timeout(3300)
    assert 'Stone well' in p.inner_text('aside') and 'Scholar’s House' in p.inner_text('aside')
    tap('page:3')
    assert not p.locator('.unlock-dismiss').count()
    check('Stone Well')
    notice.locator('button').tap()
    p.wait_for_timeout(3100)
    check('Scholar’s House')
    p.keyboard.press('Escape')
    assert not notice.count()
    tap('page:0')
    tap('page:3')
    assert not notice.count() and saved()==before and not errors,errors
    print('Paid and earned buildings, persistent announcements, Next, Got it, Escape and no repeated charges passed')
    browser.close()
