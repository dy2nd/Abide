"""Check the actual first introduction and manual help at the unlock boundary."""
from estate_mobile import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(b,errors,320)
    p.set_default_timeout(15000)
    p.set_viewport_size(dict(width=320,height=568))
    seed(p,29)
    assert not p.locator('button[data-find="30"]').count()
    seed(p,30)
    p.evaluate("localStorage.setItem('abide-guide-v1:/Abide/:guest',JSON.stringify(['vine-3-practice','vine-4-village']))")
    p.reload()
    tap_action(p,'page:3')
    progress=p.evaluate('k=>localStorage.getItem(k)',key)
    p.locator('.v-index:not(.v-properties) summary').tap()
    p.locator('button[data-find="30"]').tap()
    for turn in range(2):
        if turn:p.locator('.v-focus [data-pip-help]').tap()
        p.wait_for_selector('dialog.guide[open]')
        assert p.inner_text('#pip-title')=='Lakeside inn'
        assert p.locator('#pip-line').evaluate('e=>e.firstChild.textContent.trim()')=='Travelers rest here on the road by the lake.'
        detail=p.locator('#pip-line .pip-fruit')
        assert detail.inner_text()=='This inn marks 30 memorized verses and opens for free.'
        assert detail.evaluate("e=>getComputedStyle(e).color==='rgb(54, 95, 64)' && Number(getComputedStyle(e).fontWeight)>=600")
        assert p.locator('dialog.guide').evaluate('e=>e.scrollWidth<=e.clientWidth && e.scrollHeight<=e.clientHeight+1')
        p.locator('[data-guide=next]').tap()
        p.wait_for_selector('dialog.guide',state='detached')
    assert not p.locator('.v-focus .v-task').count()
    assert p.evaluate('k=>localStorage.getItem(k)',key)==progress
    p.locator('[data-place="3"]').tap()
    p.locator('[data-zoom=in]').tap()
    assert not errors,errors
    b.close()
    print('Inn threshold, introduction, green milestone, manual help and navigation passed')
