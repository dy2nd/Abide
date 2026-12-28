"""Distinct pictures, recorded milestones and navigation on a short phone."""
from places import *
with sync_playwright() as pw:
    history=['Job 1:21','Job 1:20','John 15:5','Psalm 23:1']
    history += [ref for ref in refs if ref not in history][:246]
    p=start(pw,250,mastered=history,days=['2025-04-02','2025-04-03'],
            fruit=dict(owned={},harvests={},upgrades=['growerHome']))
    p.set_viewport_size({'width':320,'height':568})
    p.visit('pip')
    p.tapdo('album')
    dialog=p.locator('dialog[open]').last
    album=p.locator('.pip-album')
    shots={}
    while True:
        picture=p.locator('.pip-photo img')
        picture.evaluate('img=>img.decode()')
        memory=album.get_attribute('data-memory')
        assert dialog.evaluate('el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight+1'),memory
        shots[memory]=picture.screenshot()
        if memory=='first':assert 'Job 1:21' in album.inner_text()
        if memory=='pair':assert 'Job 1:20–21' in album.inner_text()
        if memory=='v10':assert history[9] in album.inner_text()
        nxt=album.locator('button').last
        if nxt.is_disabled():break
        nxt.tap()
    assert len(shots)==len(set(shots.values()))==11
    album.locator('button').first.tap()
    assert album.get_attribute('data-memory')=='v250'
    done()
