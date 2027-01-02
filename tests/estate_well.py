from places import *
with sync_playwright() as pw:
    cards=[dict(id=i,n=3,due=d,level=0,ref='John 1:'+str(i),words='Sample text') for i,d in enumerate(['2025-01-02','2025-01-01','2040-01-01'],1)]
    p=start(pw,3,cards=cards)
    p.visit('well')
    assert 'Be refreshed' in p.inner_text('dialog[open]')
    p.tapdo('open:2')
    p.locator('[data-guide=skip]').first.tap() if p.locator('[data-guide=skip]').count() else None
    assert 'John 1:2' in p.inner_text('.lesson')
    p.tapdo('flip')
    p.tapdo('almost')
    p.locator("[data-repeat-next]").tap()
    p.reload()
    c=p.saved()['cards'][1]
    assert c['n']<3 and (c.get('retry') or c.get('stage')==6),c
    done()
