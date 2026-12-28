"""Animation visibility and user preference, using a disposable mobile page."""
from places import *

with sync_playwright() as pw:
    p=start(pw)
    p.set_default_timeout(20000)
    paused='[...document.querySelectorAll(".valley,.residents")].every(s=>s.animationsPaused())'
    playing='[...document.querySelectorAll(".valley,.residents")].every(s=>!s.animationsPaused())'
    p.wait_for_function(paused)
    p.locator('[data-motion]').tap()
    p.wait_for_function(playing)
    full=p.locator('.residents animateMotion').count()
    assert full>0
    assert not p.locator('.residents animate[attributeName=d]').count()
    m=p.locator('.v-map')
    m.evaluate("e=>e.scrollIntoView({block:'center'})")
    b=m.bounding_box()
    x,y=b['x']+b['width']/2,b['y']+b['height']/2
    touch=p.context.new_cdp_session(p)
    def pinch(action,d):
        points=[dict(x=x+dx,y=y,id=i) for i,dx in enumerate([-d,d])] if d else []
        touch.send('Input.dispatchTouchEvent',dict(type='touch'+action,touchPoints=points))
    pinch('Start',25)
    for d in (40,60,80,100):
        pinch('Move',d)
    p.wait_for_selector('.v-map[data-moving]')
    assert p.evaluate(paused)
    m.evaluate("""map=>map.addEventListener('pointerup',()=>{
        if(!map.hasAttribute('data-moving')){
            window.playingOnRelease=[...map.querySelectorAll('.valley,.residents')].every(s=>!s.animationsPaused())
        }
    })""")
    pinch('End',0)
    assert p.evaluate('window.playingOnRelease')
    p.wait_for_function("!document.querySelector('.v-scene').style.transform")
    p.wait_for_function(playing)
    assert m.get_attribute('data-moving') is None
    assert m.locator('.valley').get_attribute('viewBox')==m.locator('.residents').get_attribute('viewBox')
    assert m.locator('.residents animate[attributeName=d]').count()
    p.locator('[data-place="3"]').tap()
    p.locator('.v-properties summary').tap()
    p.locator('[data-plot="vineyard"]').tap()
    assert p.locator('.residents animateMotion').count()<full
    p.locator('[data-place="3"]').tap()
    assert p.locator('.residents animateMotion').count()==full
    p.evaluate('window.scrollTo(0,document.body.scrollHeight)')
    p.wait_for_function(paused)
    p.evaluate('window.scrollTo(0,0)')
    p.wait_for_function(playing)
    p.locator('[data-motion]').tap()
    p.evaluate('window.scrollTo(0,document.body.scrollHeight)')
    p.wait_for_timeout(200)
    p.evaluate('window.scrollTo(0,0)')
    p.wait_for_timeout(200)
    assert p.evaluate(paused)
    done()
