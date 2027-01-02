"""Olive mill, quest, Practice and Discover share three free daily picks."""
from estate_mobile import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(b,errors,320)
    p.set_default_timeout(15000)
    p.clock.set_fixed_time('2026-09-02T12:00:00Z')
    seed(p,8)
    def tap(action):tap_action(p,action)
    def state():return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
    def open_mill():
        p.locator('.v-map').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        point=p.locator('.valley').evaluate('''e=>{
            const pt=new DOMPoint(1452,395).matrixTransform(e.getScreenCTM())
            return [pt.x,pt.y]
        }''')
        p.touchscreen.tap(*point)
        p.locator('.mill-readings').wait_for()
    def refs_today():return p.locator('.mill-readings h3').all_inner_texts()
    open_mill()
    assert p.inner_text('#dialog-title')=='Olive mill'
    picks=refs_today()
    assert len(set(picks))==3
    mill=p.locator('.mill-readings')
    assert mill.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert all('Free' in label for label in mill.locator('.fruit-price').all_inner_texts())
    mill.locator('.study-link').first.tap()
    assert p.inner_text('#study-ref')==picks[0]
    p.locator('[aria-label="Close verse context"]').tap()
    tap('close')
    tap('daily')
    assert p.locator('.quest-pick span').all_inner_texts()==picks
    assert p.locator('.quest-pick.read').count()==1
    tap('close')
    tap('page:0')
    assert p.locator('.recs .rec strong').all_inner_texts()==picks
    p.locator('.recs .fruit-price').first.tap()
    tap('more')
    search=p.locator('.find input')
    def result(ref):
        # Search can also return overlapping verse ranges.
        return p.locator('.feed .rec').filter(has=p.get_by_text(ref,exact=True)).locator('.fruit-price')
    search.fill(picks[1])
    assert 'free' in result(picks[1]).inner_text().lower()
    result(picks[1]).tap()
    other=next(r for r in ['John 3:16','Romans 8:28','Psalm 1:3','Proverbs 3:5'] if r not in picks)
    search.fill(other)
    assert '−2' in result(other).inner_text()
    result(other).tap()
    tap('close')
    tap('page:3')
    open_mill()
    assert refs_today()==picks
    mill.locator('.fruit-price').last.tap()
    assert mill.locator('.fruit-price:disabled').count()==3
    owned=state()['fruit']['owned']
    assert all(owned[ref]==0 for ref in picks) and owned[other]==2
    p.reload()
    tap('page:3')
    open_mill()
    assert refs_today()==picks and mill.locator('.fruit-price:disabled').count()==3
    tap('close')
    p.clock.set_fixed_time('2026-09-03T12:00:00Z')
    open_mill()
    assert len(set(refs_today()))==3 and not set(picks).intersection(refs_today())
    # A price shown as free before midnight must never silently charge fruit.
    old_pick=refs_today()[0]
    tap('close')
    tap('page:0')
    tap('more')
    p.locator('.find input').fill(old_pick)
    offer=result(old_pick)
    assert 'free' in offer.inner_text().lower()
    tap('custom')
    p.locator('.custom-verse input').fill(old_pick)
    custom=p.locator('.custom-verse .primary')
    assert 'Free' in custom.inner_text()
    p.clock.set_fixed_time('2026-09-04T12:00:00Z')
    custom.tap()
    assert '−2' in custom.inner_text()
    p.keyboard.press('Escape')
    offer.tap()
    assert '−2' in offer.inner_text()
    assert old_pick not in state()['fruit']['owned']
    assert not errors,errors
    print('Olive mill, context credit, free daily adds, paid Discover, reload and rollover passed')
