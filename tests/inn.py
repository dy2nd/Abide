"""Check the actual first introduction and manual help at the unlock boundary."""
from estate_mobile import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(b,errors,320)
    p.set_default_timeout(15000)
    p.set_viewport_size(dict(width=320,height=568))
    for goal,name,noun,description in [
        (30,'Lakeside inn','inn','Travelers rest here on the road by the lake.'),
        (60,'Basket workshop','workshop','Willow baskets carry fresh oranges from the orchard to market.'),
    ]:
        seed(p,goal-1)
        assert not p.locator(f'button[data-find="{goal}"]').count()
        seed(p,goal)
        p.evaluate("localStorage.setItem('abide-guide-v1:/Abide/:guest',JSON.stringify(['vine-3-practice','vine-4-village']))")
        p.reload()
        tap_action(p,'page:3')
        progress=p.evaluate('k=>localStorage.getItem(k)',key)
        p.locator('.v-index:not(.v-properties) summary').tap()
        p.locator(f'button[data-find="{goal}"]').tap()
        for turn in range(2):
            if turn:p.locator('.v-focus [data-pip-help]').tap()
            p.wait_for_selector('dialog.guide[open]')
            assert p.inner_text('#pip-title')==name
            assert p.locator('#pip-line').evaluate('e=>e.firstChild.textContent.trim()')==description
            detail=p.locator('#pip-line .pip-fruit')
            assert detail.inner_text()==f'This {noun} marks {goal} memorized verses and opens for free.'
            assert detail.evaluate("e=>getComputedStyle(e).color==='rgb(54, 95, 64)' && Number(getComputedStyle(e).fontWeight)>=600")
            assert p.locator('dialog.guide').evaluate('e=>e.scrollWidth<=e.clientWidth && e.scrollHeight<=e.clientHeight+1')
            p.locator('[data-guide=next]').tap()
            p.wait_for_selector('dialog.guide',state='detached')
        assert p.inner_text('.v-focus strong')==name
        assert p.inner_text('.v-focus p')==description
        assert not p.locator('.v-focus .v-task').count()
        assert p.evaluate('k=>localStorage.getItem(k)',key)==progress
        p.locator('[data-place="3"]').tap()
        p.locator('[data-zoom=in]').tap()
    assert not errors,errors
    b.close()
    print('Inn and basket workshop thresholds, introduction, green milestone, manual help and navigation passed')
