from places import *
with sync_playwright() as pw:
    p=start(pw,5)
    for color in ['sage','blue','red','sage']:
        p.visit('pip')
        if color!='red' and color not in p.saved().get('fruit',{}).get('estate',{}).get('paid',{}):
            p.tapdo('place:'+color)
            p.tapdo('construct:'+color)
        else:p.tapdo('scarf:'+color)
        p.reload()
        assert p.locator('html').get_attribute('data-scarf')==color
        p.tapdo('page:3')
    assert p.saved()['fruit']['estate']['paid']=={'sage':25,'blue':25}
    done()
