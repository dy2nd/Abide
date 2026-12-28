from estate_mobile import *
def start(pw,n=250,**extra):
    global browser,errors
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    errors=[]
    p=phone(browser,errors,340)
    data=dict(cards=[],mastered=refs[:n],days=[],reverse=False,romansAdded=True)
    data.update(extra)
    p.evaluate("([k,d])=>localStorage.setItem(k,JSON.stringify(d))",[key,data])
    p.reload()
    p.tapdo=lambda action:p.locator('[data-do="'+action+'"]:visible').first.tap()
    p.saved=lambda:p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
    p.tapdo('page:3')
    def visit(place):
        if not p.locator('.v-properties[open]').count():p.locator('.v-properties summary').tap()
        p.locator('[data-plot="'+place+'"]').first.tap()
        p.tapdo('place:'+place)
    p.visit=visit
    return p
def done():
    assert not errors,errors
    browser.close()
