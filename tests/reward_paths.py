"""Exercise the reward paths and upgrade prerequisites on a narrow phone."""
from estate_mobile import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(b,errors,320)
    def tap(action):
        p.locator('[data-do="'+action+'"]:visible').first.tap()
    def saved():
        return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
    def show(path):
        tap('farm')
        tap('path:'+path)
        assert p.locator('.workshop').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    seed(p,5)
    show('word')
    tap('plaque:word1')
    p.locator('.reward-verse .primary').tap()
    assert p.input_value('.custom-verse input')=='Psalm 1:3'
    p.fill('.custom-verse textarea','Sample card for a test')
    p.tap('.custom-verse .primary')
    assert p.inner_text('#card-prompt h2')=='Psalm 1:3'
    assert p.inner_text('.reward-counter').startswith('0 / 2')
    tap('rewards')
    tap('tier:cap1')
    assert 'cap1' in saved()['fruit']['tiers']
    tap('page:0')
    assert '0 / 3' in p.inner_text('.reward-counter')
    tap('page:3')
    show('word')
    tap('plaque:word1')
    p.locator('.reward-verse .primary').tap()
    assert p.inner_text('#card-prompt h2')=='Psalm 1:3'
    mastered=['Psalm 119:'+str(n) for n in range(1,116)]+['Psalm 1:3','Jeremiah 17:8','John 15:2','Galatians 5:22','John 15:16','Isaiah 5:2','Luke 8:15','Psalm 65:9','Matthew 13:8','John 15:8']
    p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,dict(cards=[],days=[],mastered=mastered,reverse=False,romansAdded=True)])
    p.reload()
    tap('page:3')
    for upgrade in ('vines','well','mill'):
        tap('farm')
        tap('upgrade:'+upgrade)
    for name,prefix,count in [('word','word',5),('capacity','cap',3),('cultivation','grow',5)]:
        for n in range(1,count+1):
            show(name)
            tier=prefix+str(n)
            tap('tier:'+tier)
            assert tier in saved()['fruit']['tiers']
    p.reload()
    tap('page:3')
    assert '643 fruit' in p.inner_text('.farm strong'),p.inner_text('.farm strong')
    show('word')
    menu=p.inner_text('.path-menu')
    assert '20 / verse' in menu and '20 / harvest' in menu and 'Unlimited' in menu,menu
    p.tap('.past summary')
    tap('plaque:word4')
    assert 'Galatians 5:22' in p.inner_text('.reward-verse')
    assert p.locator('.reward-verse blockquote').count()==1
    assert not errors,errors
    b.close()
    print('Custom learning, saved return, thirteen purchases, final balance, plaques and reload passed')
