from places import *
with sync_playwright() as pw:
    p=start(pw,30)
    for item in ['market','treasury']:
        p.tapdo('shop')
        p.tapdo('place:'+item)
        p.tapdo('construct:'+item)
    p.tapdo('shop')
    shop=p.inner_text('.estate-shop')
    p.tapdo('close')
    p.visit('market')
    assert shop==p.inner_text('.estate-shop')
    p.tapdo('close')
    p.visit('treasury')
    pane=p.locator('dialog[open]').last
    pane.locator("select").select_option("press")
    assert "17 more fruit" in pane.inner_text()
    assert sum(e["amount"] for e in p.saved()["ledger"])==-115
    assert '235' in pane.inner_text()
    assert pane.evaluate('el=>el.scrollWidth<=el.clientWidth')
    done()
