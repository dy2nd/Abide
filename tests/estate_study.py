from estate_mobile import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which("chromium"))
    errors=[]
    p=phone(b,errors)
    def tap(action):p.locator('[data-do="'+action+'"]:visible').first.tap()
    data=dict(cards=[dict(id=981,ref="John 15:4",words="Sample words for a test card",stage=2,n=1)],mastered=refs[:3],days=[],reverse=False,last=981)
    p.evaluate("([k,d])=>{localStorage.setItem(k,JSON.stringify(d));localStorage.setItem('abide-typing:/Abide/:guest','on')}",[key,data])
    p.reload()
    gap=p.locator('.typed-gap').first
    gap.fill("test")
    tap("page:3")
    p.locator(".v-properties summary").tap()
    p.locator('[data-plot="scholar"]').tap()
    tap("place:scholar")
    assert "John 15:4" in p.inner_text("dialog[open]")
    assert p.locator(".scholar").evaluate("el=>getComputedStyle(el).display==='flex' && el.scrollWidth<=el.clientWidth+1")
    assert p.locator(".study-list").evaluate("el=>getComputedStyle(el).overflowY==='auto' && el.scrollHeight>el.clientHeight && el.clientHeight>100")
    assert p.locator(".study-intro svg").bounding_box()["width"]>=60
    assert p.locator(".study-selects select").first.bounding_box()["height"]>=44
    p.keyboard.press("Escape")
    tap("page:0")
    assert gap.input_value()=="test"
    assert not errors,errors
    print('Scholar visit preserves current gap and draft')
