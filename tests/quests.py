"""All three quest payments, live cottage sign, reload and midnight using synthetic guest data."""
from estate_mobile import *

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    page=phone(browser,errors,320)
    page.set_viewport_size({'width':320,'height':568})
    page.set_default_timeout(12000)
    page.clock.set_fixed_time("2026-09-02T12:00:00Z")
    data=dict(cards=[dict(id=i+1,n=2,stage=3,turn='recite',ref=ref,words='Sample') for i,ref in enumerate(['John 1:1','John 1:2'])],days=[],reverse=False,romansAdded=True)
    page.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,data])
    page.reload()
    def tap(action):
        if page.locator("aside .unlock-dismiss").count() and not page.locator("dialog[open]").count():
            page.locator("aside .unlock-dismiss").tap()
        page.locator('[data-do="'+action+'"]:visible').first.tap()
        if action in ("begin", "miss", "almost", "right") and page.locator("[data-repeat-next]").is_visible():
            page.locator("[data-repeat-next]").tap()
    def right():
        tap('flip')
        tap('right')
    def read(index):
        page.locator('.today-panel .quest-pick').nth(index).tap()
        ref = page.inner_text('.context-sheet #study-ref')
        assert page.inner_text('.context-sheet blockquote')
        page.locator('[aria-label="Close verse context"]').tap()
        page.wait_for_selector('.context-sheet',state='detached')
        return ref
    def check(earned):
        assert page.locator('.quest-levels .won').count()==earned
        assert page.locator('.today-panel').evaluate("el=>el.scrollWidth<=el.clientWidth")
    tap('daily')
    check(0)
    for tier in ['medium','hard','easy']:
        tap('quest:'+tier)
        check(0)
        assert page.locator('[data-do="quest:'+tier+'"]').get_attribute('aria-pressed')=='true'
    assert page.locator('.today-panel .quest-pick').count()==3
    assert not page.locator('.context-goal.done').count()
    first = read(0)
    assert page.locator('.context-goal.done').count()==1
    check(0)
    tap('close')
    right()
    tap('daily')
    check(1)
    tap('daily-review')
    right()
    tap('daily')
    check(1)
    assert read(0)==first
    check(1)
    assert not page.locator('.context-goal.done').count()
    second = read(1)
    assert second!=first
    assert "+15 fruit earned" in page.inner_text(".today-prize")
    check(2)
    tap('quest:hard')
    tap('daily-practice')
    right()
    tap('daily')
    check(2)
    tap('daily-review')
    right()
    page.reload()
    assert '2/3' in page.inner_text('.today-link')
    tap('daily')
    check(2)
    assert read(1)==second
    check(2)
    assert read(2) not in (first,second)
    assert "+25 fruit earned" in page.inner_text(".today-prize")
    check(3)
    tap('close')
    page.reload()
    assert '3/3' in page.inner_text('.today-link')
    tap('daily')
    check(3)
    assert 'Today +45' in page.inner_text('.today-prize')
    assert read(0)==first
    check(3)
    tap('close')
    tap('page:3')
    assert '85 fruit' in page.inner_text('.farm strong')
    assert '3 of 3' in page.inner_text('.v-checklist')
    assert page.locator('[data-checklist="3"]').count()==1
    page.clock.set_fixed_time("2026-09-03T12:00:00Z")
    page.reload()
    tap('daily')
    check(0)
    tap('close')
    tap('page:3')
    assert '85 fruit' in page.inner_text('.farm strong')
    assert '0 of 3' in page.inner_text('.v-checklist')
    # Opening an unrelated saved passage doesn't count. A Practice pick does.
    tap('page:2')
    tap('saved-study:1')
    page.locator('[aria-label="Close verse context"]').tap()
    page.wait_for_selector('.context-sheet',state='detached')
    tap('page:0')
    tap('daily')
    assert not page.locator('.context-goal.done').count()
    tap('close')
    page.locator('.recs .study-link').nth(2).tap()
    third = page.inner_text('.context-sheet #study-ref')
    page.locator('[aria-label="Close verse context"]').tap()
    page.wait_for_selector('.context-sheet',state='detached')
    tap('daily')
    assert page.locator('.context-goal.done').count()==1
    tap('quest:medium')
    assert read(2)==third
    assert not page.locator('.context-goal.done').count()
    check(0)
    assert not errors,errors
    print('Stacked quests, early reviews, cottage sign, reload and next day passed')
    browser.close()
