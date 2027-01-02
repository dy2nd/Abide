from estate_mobile import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which("chromium"))
    errors=[]
    p=phone(b,errors,320)
    def tap(action):
        tap_action(p,action)
    def saved():
        return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
    seed(p,1)
    tap('shop')
    tap('place:library')
    assert p.locator('[data-do="construct:library"]').is_disabled()
    assert p.locator('[data-do="construct:library"]').get_attribute('aria-describedby')=='estate-why'
    assert p.inner_text('#estate-why') and "keep 2" not in p.inner_text('.estate-sheet')
    tap("close")
    seed(p,10)
    tap('shop')
    tap('place:library')
    assert not p.locator('#estate-why').count()
    assert not p.locator('[data-do="construct:library"]').get_attribute('aria-describedby')
    assert "70 fruit" in p.inner_text('.estate-sheet')
    p.locator('.estate-sheet .option').tap()
    assert 'fruit' not in saved()
    p.emulate_media(reduced_motion='no-preference')
    tap('shop')
    tap('place:library')
    tap('construct:library')
    assert saved()['fruit']['estate']['paid']['library']==60
    assert p.locator(".estate-reveal").is_visible()
    p.reload()
    tap('page:3')
    assert not p.locator('.estate-reveal').count()
    assert '70 fruit' in p.inner_text('.farm strong')
    assert not errors,errors
    print('Passed library preview, cancellation, purchase and restore')
