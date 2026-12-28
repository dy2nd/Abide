"""Scrapbook is free. All outfits have independent permanent purchases."""
from places import *
with sync_playwright() as pw:
    p=start(pw,30,fruit=dict(owned={},harvests={},upgrades=[],estate=dict(version=1,paid={},dates={})))
    p.set_viewport_size(dict(width=320,height=568))
    p.visit('pip')
    assert p.locator('.hut-choices button').first.get_attribute('data-do')=='album'
    assert not p.locator('dialog[open] [data-do=guide]').count()
    before=p.saved().get('fruit',{})
    p.tapdo('album')
    assert p.locator('.pip-photo').is_visible() and p.saved().get('fruit',{})==before
    p.tapdo('close')
    p.visit('pip')
    p.tapdo('wardrobe')
    paid={}
    for item,price in [('red',15),('sage',25),('blue',25),('grape',30),('straw',35),('blossom',40)]:
        assert p.locator('dialog[open]').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        assert str(price)+' fruit' in p.inner_text('[data-do="place:'+item+'"]:visible')
        p.tapdo('place:'+item)
        assert p.saved().get('fruit',{}).get('estate',{}).get('paid',{})==paid
        p.tapdo('construct:'+item)
        paid[item]=price
        assert p.locator('html').get_attribute('data-scarf')==item
        assert p.saved().get('fruit',{})['estate']['paid']==paid
    p.tapdo('scarf:plain')
    assert p.locator('html').get_attribute('data-scarf')=='plain'
    p.tapdo('scarf:sage')
    p.reload()
    p.wait_for_selector('html[data-scarf=sage]',state='attached')
    assert p.saved().get('fruit',{})['estate']['paid']==paid
    done()
