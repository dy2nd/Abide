from places import *
with sync_playwright() as pw:
    p=start(pw,250)
    p.visit('pip')
    p.tapdo('album')
    dialog=p.locator('dialog[open]').last
    p.wait_for_function("""()=>document.querySelector(".pip-photo img")?.naturalWidth>0""")
    assert dialog.evaluate('el=>el.scrollWidth<=el.clientWidth')
    for i in range(6):
        dialog.get_by_role('button',name='Next',exact=False).tap()
    assert 'Recreated' in dialog.inner_text()
    dialog.get_by_role('button',name='Previous',exact=False).tap()
    done()
