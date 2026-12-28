"""Mobile UI + simulated native bridge. No hardware or system alarms."""
from estate_mobile import *

bridge="""
window.calls=[]
window.permission='ask'
window.stored=''
window.AbideAndroid={
  publish(){},clearWidget(){},practiceToday(){},
  reminderTime(){return stored},
  setReminder(time){
    calls.push(time)
    if(time&&permission==='denied')return false
    if(!time||permission==='allowed')window.stored=time
    return true
  }
}
"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    errors=[]
    for host in ['localhost','appassets.androidplatform.net']:
        p=browser.new_page(viewport={'width':320,'height':740},reduced_motion='reduce',is_mobile=True,has_touch=True,service_workers='block')
        p.set_default_timeout(5000)
        def route(r):
            u=urlparse(r.request.url)
            if u.hostname==host:
                file=(base/(u.path.removeprefix('/Abide/') or 'index.html')).resolve()
                assert file.is_relative_to(base)
                return r.fulfill(path=file)
            return r.fulfill(json={'external':{'google':False}},headers={'Access-Control-Allow-Origin':'*'})
        p.route('**/*',route)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script(bridge)
        p.goto('https://'+host+'/Abide/')
        def tap(action):
            p.locator('[data-do="'+action+'"]:visible').first.tap()
        def visit():
            if not p.locator('.v-properties[open]').count():p.locator('.v-properties summary').tap()
            p.locator('[data-plot="bell"]').first.tap()
            tap('place:bell')
            assert p.locator('dialog[open]').last.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        p.locator('[data-guide=skip]').tap()
        p.wait_for_selector('dialog.guide',state='detached')
        data=dict(cards=[],mastered=refs[:21],days=[],reverse=False,romansAdded=True,
                  fruit=dict(owned={},harvests={},upgrades=[],estate=dict(version=1,paid={},dates={})))
        p.evaluate('([k,d])=>localStorage.setItem(k,JSON.stringify(d))',[key,data])
        p.reload()
        tap('page:3')
        tap('shop')
        tap('place:bell')
        tap('construct:bell')
        visit()
        assert p.evaluate('calls')==[]
        if host=='localhost':
            assert 'Android app' in p.inner_text('dialog[open]')
            assert not p.locator('#schedule').count()
            p.close()
            continue
        p.fill('#reminder','08:15')
        tap('close')
        assert p.evaluate('calls')==[]
        visit()
        p.fill('#reminder','08:15')
        p.tap('#schedule')
        assert 'Allow notifications' in p.inner_text('.reminder-status')
        p.evaluate("permission='denied';window.dispatchEvent(new Event('abide-reminder'))")
        assert 'off' in p.inner_text('.reminder-status')
        p.tap('#schedule')
        assert 'No reminder set' in p.inner_text('.reminder-status')
        p.evaluate("permission='allowed'")
        p.tap('#schedule')
        assert '08:15' in p.inner_text('.reminder-status')
        p.locator('dialog[open] [data-do=settings]').tap()
        assert '08:15' in p.inner_text('[data-do=reminders]')
        tap('reminders')
        assert p.input_value('#reminder')=='08:15'
        p.fill('#reminder','09:45')
        p.tap('#schedule')
        assert p.evaluate('stored')=='09:45'
        p.tap('#cancel-reminder')
        assert p.evaluate('stored')==''
        assert p.evaluate('calls')==['08:15','08:15','08:15','09:45','']
        assert 'off' in p.inner_text('.reminder-status')
        p.close()
    assert not errors,errors
    browser.close()
