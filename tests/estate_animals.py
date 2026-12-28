from places import *
with sync_playwright() as pw:
    p=start(pw,60)
    for site,upgrade in [('coop','chicks'),('sheep','lambs'),('fishing','dock')]:
        p.tapdo('shop')
        p.tapdo('place:'+site)
        p.tapdo('construct:'+site)
        before=p.saved()
        p.visit(site)
        assert p.locator('dialog[open]').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        assert p.locator('.purchase-done').count()==1
        assert p.locator('[data-do="place:'+upgrade+'"]:visible').count()==1
        size=p.locator('dialog[open] .habitat-portrait').bounding_box()
        assert size['width']>=220 and size['height']>=100, size
        if site=='fishing':
            assert 'Matthew 4:19' in p.inner_text('.shore-reading')
            p.tapdo('study:822')
            p.locator('.context-sheet button').first.tap()
        p.tapdo('place:'+upgrade)
        assert before==p.saved()
        p.tapdo('construct:'+upgrade)
        assert upgrade in p.saved()['fruit']['estate']['paid']
        after=p.saved()
        p.visit(site)
        assert p.locator('.purchase-done .purchase-check').count()==2
        assert not p.locator('dialog[open] [data-do^="construct:"],dialog[open] [data-do^="place:"]').count()
        assert p.locator('dialog[open]').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        p.tapdo('close')
        assert p.saved()==after
    assert not p.saved()['cards']
    p.visit('fishing')
    p.tapdo('pick:822')
    assert p.saved()['cards'][0]['ref']=='Matthew 4:19'
    p.tapdo("close")
    p.visit("fishing")
    assert "Saved" in p.inner_text(".shore-reading") and not p.locator(".shore-reading .fruit-price").count()
    done()
