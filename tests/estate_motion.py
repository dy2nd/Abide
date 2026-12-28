"""Animation visibility and user preference, using a disposable mobile page."""
from places import *

with sync_playwright() as pw:
    p=start(pw)
    paused='document.querySelector(".valley").animationsPaused()'
    p.wait_for_function(paused)
    p.locator('[data-motion]').tap()
    p.wait_for_function('!'+paused)
    full=p.locator('.valley animateMotion').count()
    assert full>0
    p.locator('.v-properties summary').tap()
    p.locator('[data-plot="vineyard"]').tap()
    assert p.locator('.valley animateMotion').count()<full
    p.locator('[data-place="3"]').tap()
    assert p.locator('.valley animateMotion').count()==full
    p.evaluate('window.scrollTo(0,document.body.scrollHeight)')
    p.wait_for_function(paused)
    p.evaluate('window.scrollTo(0,0)')
    p.wait_for_function('!'+paused)
    p.locator('[data-motion]').tap()
    p.evaluate('window.scrollTo(0,document.body.scrollHeight)')
    p.wait_for_timeout(200)
    p.evaluate('window.scrollTo(0,0)')
    p.wait_for_timeout(200)
    assert p.evaluate(paused)
    done()
