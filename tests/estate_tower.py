from places import *
with sync_playwright() as pw:
    p=start(pw,15,days=['2025-03-03','2025-03-04','2025-03-04','2025-03-11','2025-03-10'])
    p.visit('tower')
    pane=p.locator('dialog[open]').last
    assert pane.evaluate('el=>el.scrollWidth<=el.clientWidth')
    assert '15' in pane.inner_text()
    pane.locator('summary').first.tap()
    pane.locator('details details summary').first.tap()
    pane.locator('details[open] button').first.tap()
    assert p.locator('#study-ref').is_visible()
    done()
