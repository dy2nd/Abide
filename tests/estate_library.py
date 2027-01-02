from places import *
with sync_playwright() as pw:
    p=start(pw,10)
    p.tapdo("shop")
    p.tapdo("place:library")
    p.tapdo("construct:library")
    p.visit('library')
    p.locator('.library-options select').evaluate_all("""els=>els.forEach(el=>{el.value='hidden';el.dispatchEvent(new Event('change'))})""")
    p.locator('.library-save .primary').tap()
    assert p.saved()['themes']['Bearing fruit']=='hidden'
    p.reload()
    assert p.locator('.recs .passage').count()==0
    p.tapdo('daily')
    assert p.locator('#manual-reading').is_visible()
    p.tapdo('manual')
    assert p.inner_text('.context-sheet #study-ref')
    p.locator('[aria-label="Close verse context"]').tap()
    p.wait_for_selector('.context-sheet',state='detached')
    assert p.locator('.context-goal.done').count()==1
    assert list(p.saved()['fruit']['daily'].values())[0]['read']
    assert not p.saved()['cards']
    done()
