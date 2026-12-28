from places import *
with sync_playwright() as pw:
    cards=[dict(id=i,ref='John 1:'+str(i),words='An illustrative test example with many words to learn in the morning together',n=1,stage=2) for i in range(1,11)]
    p=start(pw,10,cards=cards,last=7)
    p.tapdo('shop')
    p.tapdo('place:school')
    p.tapdo('construct:school')
    p.tapdo('page:0')
    gaps=p.locator('.word-gap').count()
    p.tapdo('page:3')
    p.visit('school')
    for v in ('2','extra'):p.locator('.school label:has([value="'+v+'"])').tap()
    p.locator('.school .primary').tap()
    p.reload()
    assert 'John 1:7' in p.inner_text('.lesson')
    assert 0<p.locator('.word-gap').count()<gaps
    assert len(p.saved()['focus'])==2
    done()
