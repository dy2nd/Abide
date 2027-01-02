"""Offline mobile release smoke tests. Run with Playwright after npm run build."""
import json
import shutil
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright


def check(browser, width, height, native=False):
    host = 'appassets.androidplatform.net' if native else 'localhost'
    page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=True,
                            has_touch=True, reduced_motion='reduce', service_workers='block', timezone_id='UTC')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(9000)

    def serve(route):
        url = urlparse(route.request.url)
        if url.hostname == host:
            path = Path('pages') / (url.path.removeprefix('/Abide/') or 'index.html')
            assert path.resolve().is_relative_to(Path('pages').resolve())
            return route.fulfill(path=path)
        return route.fulfill(json={'external': {'google': False}},
                             headers={'Access-Control-Allow-Origin': '*'})

    page.route('**/*', serve)
    if native:
        page.add_init_script("""window.clock=''
        window.AbideAndroid={
            reminderTime:()=>window.clock, setReminder:t=>{window.clock=t; return true},
            practiceToday:v=>window.practiced=v, publish:()=>{}, clearWidget:()=>{}
        }""")
    if native:
        page.clock.set_fixed_time('2026-08-01T23:59:05Z')
    page.goto('https://' + host + '/Abide/')
    page.locator('[data-guide="skip"]').tap()
    page.wait_for_selector("dialog.guide", state="detached")

    def tap(action):
        if action == "begin":
            page.locator(".lesson.intro .understand").tap()
            assert page.inner_text(".context-sheet [data-do=begin]").strip() == "Got it"
        page.locator(f'[data-do="{action}"]:visible').first.tap()
        if action in ("begin", "miss", "almost", "right") and page.locator("[data-repeat-next]").is_visible():
            page.locator("[data-repeat-next]").tap()

    def fits():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')

    def progress():
        return json.loads(page.evaluate("localStorage.getItem('abide-pages-v1:/Abide/')"))

    page.wait_for_selector('.lesson')
    fits()
    if native:
        page.evaluate('window.AbideAndroid.shareApp=()=>{window.shared=true;return true}')
    else:
        page.evaluate('navigator.share=async data=>{window.shared=data}')
    tap('settings')
    page.locator('dialog[open] [data-do=share]').tap()
    assert page.evaluate('window.shared') == (True if native else {'url':'https://dy2nd.github.io/Abide/'})
    tap('close')
    if native:
        tap('settings')
        tap('reminders')
        page.fill('#reminder', '09:30')
        page.tap('#schedule')
        assert page.evaluate("window.clock==='09:30'")
        page.tap('#cancel-reminder')
        assert page.evaluate("window.clock===''")
        tap('close')
    assert page.inner_text('#card-prompt h2') == 'John 15:4'
    assert page.locator('[data-do=skip]').bounding_box()['y']+44 <= page.locator('nav').bounding_box()['y']
    page.tap('.understand')
    assert 'Remain in me' in page.inner_text('.context-body blockquote')
    page.tap('.context-sheet [aria-label="Close verse context"]')
    tap('more')
    assert page.locator('.feed .study-link').count()
    assert not page.locator('[data-do^="pick:"],[data-do=custom]').count()
    tap('close')
    tap('page:2')
    remove = page.locator('[data-do^="delete:"]')
    assert remove.count() == 3 and all('Remove' in label for label in remove.all_inner_texts())
    remove.first.tap()
    assert 'John 15:4' in page.inner_text('#dialog-title')
    page.locator('.remove-actions .option').tap()
    assert remove.count() == 3
    tap('page:0')
    tap('page:3')
    assert '20 fruit' in page.inner_text('.farm')
    assert page.locator('.farm [data-do=collect]').is_enabled()
    assert 'Harvest +2' in page.inner_text('.v-pick')
    tap('page:0')
    refs = ['John 15:4','John 15:5','Matthew 7:20']
    for ref in refs:
        assert page.inner_text('#card-prompt h2') == ref
        assert not page.locator(".lesson.intro [data-do=begin]").count()
        assert page.inner_text(".lesson.intro .understand").strip() == "Understand this verse"
        assert page.inner_text(".lesson.intro [data-do=skip]").strip() == "I already know this"
        tap('begin')
        assert progress()['days'] == [] and not progress()['mastered']
        assert not progress()['fruit'].get('qualified')
    assert refs[0] not in page.inner_text('main')
    tap('flip')
    tap('miss')
    assert not progress()['fruit'].get('qualified')
    tap('page:3')
    assert page.locator('.farm [data-do=collect]').is_enabled()
    tap('page:0')
    # One other card between a missed number and its retry.
    for ref in (refs[1], refs[0], refs[2]):
        assert ref not in page.inner_text('main')
        assert ref.split(':')[0] in page.inner_text('#card-prompt')
        tap('flip')
        assert page.inner_text('#card-prompt h2') == ref
        tap('right')
        assert not progress()['mastered']
    expected = {ref: ['Fill the gaps', 'Name the verse', 'Recite'] for ref in refs}
    expected[refs[0]][:0] = ['Miss gaps', 'More clues']
    for i in range(11):
        if i==4:
            page.reload()
            page.wait_for_selector('.lesson')
        current = progress()
        card = next(c for c in current['cards'] if c['id']==current['last'])
        challenge = expected[card['ref']].pop(0)
        if challenge == 'Miss gaps':
            assert 'Fill the gaps' in page.inner_text('.lesson .top')
            before_miss = page.locator('.word-gap').count()
            assert before_miss
            tap('flip')
            tap('miss')
            assert progress()['last'] != card['id']
            continue
        assert challenge in page.inner_text('.lesson .top')
        if challenge in ('More clues', 'Fill the gaps'):
            assert page.locator('.word-gap').count()
            if challenge == 'More clues':
                assert page.locator('.word-gap').count() < before_miss
        elif challenge == 'Name the verse':
            assert page.inner_text('.cue').startswith('Which book')
            assert card['ref'] not in page.inner_text('main')
            assert page.inner_text('#card-prompt') == card['words']
        else:
            assert page.inner_text('#card-prompt') == card['ref']
        tap('flip')
        tap('right')
        after = progress()
        assert set(after['mastered']) == {ref for ref in refs if not expected[ref]}
        if sum(bool(turns) for turns in expected.values()) > 1:
            assert after['last'] != card['id']
        fits()
    assert set(progress()['mastered']) == {'John 15:4','John 15:5','Matthew 7:20'}
    credits=progress()['fruit']['mastery']
    assert sorted(row['amount'] for row in credits.values())==[0,10,10]
    assert not page.locator('.first-vines').count()
    if native:
        assert page.evaluate('window.practiced')
    due = progress()['cards'][0]['due']
    tap('page:1')
    tap('flip')
    tap('right')
    assert progress()['cards'][0]['due'] == due
    tap('flip')
    tap('miss')
    assert sorted(c['n'] for c in progress()['cards']) == [1,3,3]
    assert len(progress()['mastered']) == 3
    tap('page:3')
    assert page.locator('.v-pick').is_visible()
    assert 'Harvest +2' in page.text_content('.v-pick')
    page.tap('.v-visit')
    assert page.locator('dialog[open]').count()==1
    tap('close')
    page.tap('[data-sapling]')
    assert page.locator('.tree-pin').count() == 1
    assert page.evaluate('''() => {
      const pin = document.querySelector('.tree-pin').getBoundingClientRect()
      const map = document.querySelector('.valley').getBoundingClientRect()
      return pin.top >= map.top && pin.bottom <= map.bottom && pin.left >= map.left && pin.right <= map.right
    }''')
    fits()
    tap('new')
    page.fill('.find input', 'Jhon 3:16')
    page.tap('.feed .study-link')
    assert page.inner_text('#study-ref') == 'John 3:16'
    page.tap('.context-sheet [aria-label="Close verse context"]')
    assert '40 fruit' in page.inner_text('#results .harvest-bar')
    assert '−2' in page.inner_text('.feed .fruit-price')
    tap('pick:0')
    assert '−2' in page.inner_text('.feed .fruit-price:disabled')
    assert '38 fruit' in page.inner_text('#results .harvest-bar')
    tap('close')
    tap('farm')
    assert '−12 fruit' in page.inner_text('[data-do="upgrade:vines"]')
    tap('upgrade:vines')
    assert '−12 fruit' in page.inner_text('aside')
    assert page.locator('[data-upgrade=vines]').count() == 1
    assert '26 fruit' in page.inner_text('.farm')
    # The vines open Farm directly without auto-collecting.
    target=page.evaluate('''() => {
      const svg=document.querySelector('.valley')
      const p=new DOMPoint(1060,690).matrixTransform(svg.getScreenCTM())
      return [p.x,p.y]
    }''')
    page.touchscreen.tap(*target)
    assert '26 fruit' in page.inner_text('.farm')
    assert page.locator('.workshop').is_visible()
    assert page.locator('dialog[open] .modalTitle [data-pip-help]').is_visible()
    page.tap('.workshop [data-do=collect]')
    tap('close')
    assert '29 fruit' in page.inner_text('.farm')
    assert page.locator('.farm [data-do=collect]').is_disabled()
    assert page.inner_text('.farm [data-countdown]')
    assert 'Upgrades' in page.text_content('.v-pick')
    assert len(progress()['cards']) == 4
    page.reload()
    page.wait_for_selector('.lesson')
    assert len(progress()['cards']) == 4
    tap('page:3')
    assert '29 fruit' in page.inner_text('.farm')
    assert page.locator('[data-upgrade=vines]').count() == 1
    if native:
        assert page.inner_text('.farm [data-countdown]') == '55s'
        page.clock.set_fixed_time('2026-08-01T23:59:59Z')
        page.wait_for_selector('.farm [data-countdown]:text-is("1s")')
        page.clock.set_fixed_time('2026-08-02T00:00:00Z')
        page.wait_for_selector('.farm [data-do=collect]:enabled')
        page.tap('.v-pick')
        assert '32 fruit' in page.inner_text('.farm')
        tap('page:1')
        assert 'Review' in page.inner_text('main h1')
        tap('flip')
        tap('right')
        tap('page:3')
        assert page.locator('.farm [data-do=collect]').is_disabled()
        assert '34 fruit' in page.inner_text('.farm')
        assert '24h' in page.inner_text('.farm')
    tap('farm')
    if native:
        tap('decor')
        assert page.locator('.decor-sample svg').first.bounding_box()['height'] > 50
        assert page.locator('[data-do="upgrade:marketFlags"]').is_disabled()
        tap('upgrade:bloomGarden')
        assert page.locator('[data-upgrade=bloomGarden]').count()==1
        for expected in (0,1):
            tap('farm')
            tap('decor')
            tap('toggle:bloomGarden')
            assert page.locator('[data-upgrade=bloomGarden]').count()==expected
            assert '22 fruit' in page.inner_text('.farm')
    else:
        tap('homes')
        assert page.locator('[data-do="upgrade:bakerHome"]').is_disabled()
        assert page.locator('[data-do="upgrade:growerHome"]').is_disabled()
        tap('close')
        # A second day earns a review and harvest, enough to buy the cottage.
        page.clock.set_fixed_time(due+'T12:00:00Z')
        tap('page:1')
        tap('flip')
        tap('right')
        tap('page:3')
        tap('collect')
        tap('farm')
        tap('homes')
        tap('upgrade:growerHome')
        assert page.locator('[data-upgrade=growerHome]').count()==1
    assert len(progress()['mastered'])==3
    assert page.locator('[data-site]').count()==2
    if native:
        # Two starters are in Review. Only the two active cards count.
        def active():
            return sum(c['n'] < 3 for c in progress()['cards'])

        assert active() == 2
        tap('new')
        pick = page.locator('.feed .fruit-price:enabled').first
        for count in (3, 4, 5):
            pick.tap()
            assert active() == count
            assert not page.locator('.queue-warning[open]').count()
        before = progress()
        pick.tap()
        warning = page.locator('.queue-warning[open]')
        assert 'learning 5 verses' in warning.inner_text()
        assert 'Pip' in warning.inner_text()
        assert not warning.locator('animateTransform').count()
        assert warning.evaluate('e=>e.scrollWidth<=e.clientWidth')
        warning.locator('.option').tap()
        assert before == progress()
        pick.tap()
        warning.locator('.primary').tap()
        assert active() == 6
        pick.tap()
        assert 'learning 6 verses' in warning.inner_text()
        warning.locator('.option').tap()
    assert not errors, errors
    page.close()
    print('Mobile OK', width, height, 'mock Android' if native else 'web')


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'))
    check(browser, 320, 568, True)
    check(browser, 360, 740)
    check(browser, 390, 844)
    check(browser, 412, 915)
    check(browser, 768, 1024)
    browser.close()
