from places import *
with sync_playwright() as pw:
    p=start(pw,10,cards=[dict(n=3,due='2024-01-01',level=0,ref='John 1:1',id=13,words='A test passage')])
    p.tapdo('shop')
    p.tapdo('place:forge')
    p.tapdo('construct:forge')
    p.tapdo('page:1')
    if p.locator('[data-guide=skip]').count():p.locator('[data-guide=skip]').tap()
    p.tapdo('flip')
    p.tapdo('miss')
    p.reload()
    p.tapdo('page:3')
    p.visit('forge')
    p.tapdo('drill:13')
    assert 'John 1:1' in p.inner_text('.lesson')
    p.tapdo('flip')
    p.tapdo('right')
    assert p.saved()['cards'][0]['n']==2
    done()
