from places import *
with sync_playwright() as pw:
    p=start(pw,70)
    p.visit('bell')
    assert 'Android' in p.inner_text('dialog[open]')
    p.tapdo('close')
    p.tapdo('shop')
    p.tapdo('place:mason')
    p.tapdo('construct:mason')
    for upgrade in ('paths','bridge','walls'):
        p.visit('mason')
        assert p.locator('dialog[open]').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        size=p.locator('dialog[open] .masonry-sample').first.bounding_box()
        assert size['width']>=84 and size['height']>=50, size
        p.tapdo('place:'+upgrade)
        p.tapdo('construct:'+upgrade)
        assert upgrade in p.saved()['fruit']['estate']['paid']
    p.reload()
    p.tapdo('page:3')
    p.visit('mason')
    assert p.inner_text('dialog[open]').count('Installed')==3
    done()
