"""First-read context is the only context sheet that advances a card."""
from estate_mobile import *
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    p=phone(b,errors,320)
    p.set_default_timeout(15000)
    p.set_viewport_size(dict(width=320,height=568))
    def tap(action):tap_action(p,action)
    def cards():return p.evaluate('k=>JSON.parse(localStorage.getItem(k))?.cards',key)
    intro=p.locator('.lesson.intro .face')
    sheet=p.locator('.context-sheet[open]')
    def choices():
        assert [s.strip() for s in intro.locator('button').all_inner_texts()]==['Understand this verse','I already know this']
        assert intro.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    choices()
    assert intro.locator('button').evaluate_all('(bs)=>bs.map(b=>getComputedStyle(b).backgroundColor)')==['rgb(177, 62, 21)','rgb(255, 255, 255)']
    before=cards()
    for method in ['close','escape','continue']:
        intro.locator('.understand').tap()
        assert 'John 15:4' in sheet.inner_text()
        done=sheet.locator('.context-body > .context-begin:last-child')
        assert done.inner_text().strip()=='Got it'
        if method=='continue':
            done.tap()
            break
        if method=='close':sheet.locator('[aria-label="Close verse context"]').tap()
        else:p.keyboard.press('Escape')
        sheet.wait_for(state='detached')
        assert cards()==before
        choices()
    assert not sheet.count()
    assert next(c for c in cards() if c['id']==1001)['turn']=='number'
    p.locator('[data-repeat-next]').tap()
    assert 'John 15:5' in intro.inner_text()
    tap('skip')
    assert not p.locator('dialog[open],.lesson.intro,.repeat-card').count()
    tap('page:2')
    tap('saved-study:1001')
    assert 'John 15:4' in sheet.inner_text() and not sheet.locator('[data-do=begin]').count()
    psalm=json.loads(Path('niv-catalog.json').read_text())['verses']['Psalm 1:3']
    for ref,words in [('Psalm 1:3',psalm),('Imported label','My saved words')]:
        data=dict(cards=[dict(id=12,n=0,ref=ref,words=words)],days=[],mastered=[],reverse=False,romansAdded=True)
        p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[key,data])
        p.reload()
        intro.wait_for()
        choices()
        intro.locator('.understand').tap()
        assert sheet.locator('blockquote').inner_text()==words
        assert ('Reflect' if ref=='Imported label' else 'Who was it for') in sheet.inner_text()
        sheet.locator('.context-begin').tap()
        p.locator('[data-repeat-next]').wait_for()
        assert cards()[0]['turn']=='number'
    assert not errors, errors
    print('First read, close, Escape, bottom action, repeat, skip and library passed')
