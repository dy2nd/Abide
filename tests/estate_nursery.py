from places import *
with sync_playwright() as pw:
    cards=[dict(id=10000+i,n=0,ref='Job 2:'+str(i),words='Sample passage') for i in range(1,6)]
    p=start(pw,5,cards=cards)
    p.tapdo('shop')
    p.tapdo('place:nursery')
    p.tapdo('construct:nursery')
    p.tapdo('new')
    p.locator('.feed .later-button').first.tap()
    before=p.saved()
    assert len(before['later'])==1 and len(before['cards'])==5
    p.reload()
    p.tapdo('page:3')
    p.visit('nursery')
    add=p.locator('.verse-nursery .fruit-price').first
    add.tap()
    p.locator('.queue-warning .option').tap()
    assert p.saved()==before
    add.tap()
    p.locator('.queue-warning .primary').tap()
    after=p.saved()
    assert not after.get('later') and len(after['cards'])==6
    assert after['cards'][-1]['ref']==before['later'][0]
    done()
