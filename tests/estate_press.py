from places import *
with sync_playwright() as pw:
    data=[r for r in refs if not r.startswith('Romans ')][:25]+['Romans 8:38','Romans 8:39']
    p=start(pw,mastered=data)
    p.tapdo('shop')
    p.tapdo('place:press')
    p.tapdo('construct:press')
    old=p.saved()
    p.visit('press')
    assert 'Romans 8:38–39' in p.inner_text('dialog[open]')
    if p.locator(".press-rehearsal select").count():p.locator(".press-rehearsal select").select_option(label="Romans 8:38–39")
    words=p.inner_text(".press-words")
    p.locator(".press-rehearsal button").tap()
    assert words not in p.inner_text("dialog[open]")
    p.locator(".press-rehearsal button").tap()
    assert words==p.inner_text(".press-words")
    assert old==p.saved()
    done()
