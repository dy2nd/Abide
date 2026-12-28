"""On mobile, the vineyard view fits the original clearing at every village size."""
from estate_mobile import *
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(browser,errors,390)
    p.set_default_timeout(18000)
    def bounds():
        return list(map(float,p.locator('.valley').get_attribute('viewBox').split()))
    for n in (0,3,15,45,100,250):
        seed(p,n,min(n,100))
        assert not p.locator('.v-shortcuts,[aria-label=Districts]').count()
        initial=bounds()
        p.locator('.v-properties summary').tap()
        p.locator('[data-plot=vineyard]').tap()
        x,y,w,h=bounds()
        left,top,width,height=initial
        assert left<=x and top<=y and x+w<=left+width+.01 and y+h<=top+height+.01
        assert x<=935.01 and y<=566.01 and x+w>=1284.99 and y+h>=915.99,(n,bounds())
        assert p.locator('.v-focus .v-harvest').is_visible()
        p.locator('[data-place="3"]').tap()
        assert bounds()==initial
        p.locator('[data-zoom=in]').tap()
        assert bounds()[2]<initial[2]
        p.locator('.v-map').press('Home')
        assert bounds()==[x,y,w,h]
        assert not p.locator('dialog[open]').count()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print('Vineyard',n,bounds())
    assert not errors,errors
    browser.close()
