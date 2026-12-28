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
        p.tapdo('place:'+upgrade)
        p.tapdo('construct:'+upgrade)
        assert upgrade in p.saved()['fruit']['estate']['paid']
    p.reload()
    p.tapdo('page:3')
    p.visit('mason')
    assert p.inner_text('dialog[open]').count('Installed')==3
    done()
