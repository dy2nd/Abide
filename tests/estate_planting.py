from places import *

with sync_playwright() as pw:
    p=start(pw,25)
    p.tapdo('shop')
    p.tapdo('place:trees')
    p.tapdo('construct:trees')
    species=['olive','fig','cypress']
    for plot in range(12):
        p.visit('trees')
        panel=p.locator('.planting')
        menu=panel.locator('select')
        assert menu.locator('option').count()==12-plot
        menu.select_option(str(plot))
        assert panel.locator('button svg').count()==3
        assert panel.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        for s in species:
            assert panel.locator('[data-do="place:tree'+str(plot)+s+'"]').is_visible()
        tree='tree'+str(plot)+species[plot%3]
        before=p.saved()
        p.tapdo('place:'+tree)
        assert before==p.saved()
        p.tapdo('construct:'+tree)
        assert p.saved()['fruit']['estate']['paid'][tree]==[10,15,20][plot%3]
    p.reload()
    p.tapdo('page:3')
    p.visit('trees')
    assert p.locator('.planting select').count()==0
    assert p.locator('.planting li').count()==12
    assert p.saved()['days']==[]
    done()
