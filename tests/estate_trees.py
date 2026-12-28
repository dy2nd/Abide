from places import *
with sync_playwright() as pw:
    p=start(pw,25)
    p.tapdo('shop')
    p.tapdo('place:trees')
    p.tapdo('construct:trees')
    p.visit('trees')
    p.tapdo('place:tree0olive')
    p.tapdo('construct:tree0olive')
    p.reload()
    p.tapdo('page:3')
    assert p.saved()['days']==[]
    assert p.saved()['fruit']['estate']['paid']['tree0olive']==10
    p.visit('trees')
    assert not p.locator('[data-do="place:tree0fig"]:enabled').count()
    done()
