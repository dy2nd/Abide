"""The second try hides both answers and never grades the next card."""
from estate_mobile import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(b,errors,320)
    p.set_viewport_size(dict(width=320,height=568))
    p.set_default_timeout(15000)
    def tap(action):tap_action(p,action)
    def saved():return p.evaluate('k=>localStorage.getItem(k)',key)
    def fits():
        assert p.locator('.repeat-card').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    ref='John 15:4'
    words=p.inner_text('#card-prompt p')
    def repeat(show=True,typed=False):
        before=saved()
        assert ref not in p.inner_text('main') and words not in p.inner_text('main')
        assert not p.locator('.lesson,.queue,.ratings').count()
        fits()
        p.keyboard.press('ArrowRight')
        if typed:
            p.fill('.repeat-card input','John 15:8')
            p.fill('.repeat-card textarea','<b>different</b>')
        if show:
            p.locator('[data-repeat-show]').tap()
            assert p.text_content('#repeat-answer h3')==ref
            assert p.text_content('#repeat-words')==words
            fits()
            if typed:
                assert p.locator('.repeat-mine mark').count()
                assert not p.locator('.repeat-mine p b').count()
            p.locator('[data-repeat-show]').tap()
            assert not p.text_content('#repeat-answer')
        p.locator('[data-repeat-next]').tap()
        assert before==saved()
    p.locator(".lesson.intro .understand").tap()
    p.locator(".context-sheet [data-do=begin]").tap()
    repeat()
    assert 'John 15:5' in p.inner_text('#card-prompt')
    tap('settings')
    p.locator('#typing-mode').check()
    tap('close')
    for grade in ('miss','almost','right','right','right','right'):
        tap("page:2")
        tap("open:1001")
        tap('flip')
        tap(grade)
        if json.loads(saved())['mastered']:
            break
        repeat(grade!='almost',grade=='miss')
    assert json.loads(saved())['mastered']==[ref]
    assert not p.locator('.repeat-card').count()
    assert not errors,errors
    b.close()
    print('First read, three ratings, typed feedback, reveal, skip, rotation, saved grade and mastery passed')
