from places import *
with sync_playwright() as pw:
    p=start(pw,16,cards=[dict(n=3,id=91,ref="Romans 8:38–39",words="Test passage",level=2,due="2025-02-05")])
    p.tapdo('shop')
    p.tapdo('place:scriptorium')
    p.tapdo('construct:scriptorium')
    old=p.saved()
    p.visit('scriptorium')
    p.locator('dialog[open] input[type=search]').fill('Romans 8')
    p.locator('dialog[open] button:has-text("Romans 8:38")').first.tap()
    assert 'Romans 8:38' in p.inner_text('#study-ref')
    assert old==p.saved()
    done()
    p=start(pw,100)
    p.set_viewport_size({'width':320,'height':740})
    p.locator('.valley [data-estate=scriptorium]').last.tap()
    assert p.locator('dialog[open]').count()==1
    assert p.locator('.learned-shelf').is_visible()
    done()
