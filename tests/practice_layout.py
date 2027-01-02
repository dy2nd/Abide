"""Five learning cards stay accessible without a list between Practice and recommendations."""
from estate_mobile import *

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(b,errors,360)
    p.set_default_timeout(15000)
    def tap(action):tap_action(p,action)
    words=json.loads(Path('niv-catalog.json').read_text())['verses']
    chosen=['Psalm 1:3','Philippians 2:14','2 Corinthians 4:18','Colossians 1:16','Matthew 7:20','John 3:16','Romans 8:28']
    cards=[dict(id=500+i,ref=r,words=words.get(r,'Sample text'),n=0) for i,r in enumerate(chosen)]
    for card in cards[5:]:card.update(n=3,due='2099-10-01',level=1)
    data=dict(cards=cards,days=[],reverse=False,romansAdded=True)
    p.evaluate('([k,d])=>localStorage.setItem(k,JSON.stringify(d))',[key,data])
    p.reload()
    for width,height in [(320,568),(390,844),(1280,850)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.locator('.reward-counter').wait_for()
        assert not p.locator('main .queue,main .rows').count()
        assert p.inner_text('.study + .subtitle h2')=='Recommended for you'
        assert p.locator('.recs .rec').count()==3
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert p.locator('.subtitle').evaluate('e=>e.getBoundingClientRect().top>=document.querySelector(".reward-counter").getBoundingClientRect().bottom-1')
    p.set_viewport_size(dict(width=360,height=740))
    for i,r in enumerate(chosen[:5]):
        assert p.inner_text('.position')==f'{i+1} / 5'
        assert p.inner_text('#card-prompt h2')==r
        tap('next')
    tap('prev')
    assert p.inner_text('#card-prompt h2')==chosen[4]
    tap('page:2')
    tap('open:503')
    assert p.inner_text('#card-prompt h2')==chosen[3]
    tap('page:1')
    assert p.locator('.queue .rows button').count()==2
    assert not p.locator('.recs').count()
    tap('select:506')
    assert p.inner_text('.position')=='2 / 2'
    assert len(p.evaluate('k=>JSON.parse(localStorage.getItem(k)).cards',key))==7
    assert not errors,errors
    print('Practice layout, 5-card navigation, saved cards and Review list passed')
