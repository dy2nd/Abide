"""Exercise release checks on Pages and with a simulated Android bridge."""
from pathlib import Path
from sys import argv
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import re,shutil

base=Path(argv[1] if len(argv)>1 else "pages").resolve()
manifest=Path('android/AndroidManifest.xml').read_text()
code=int(re.search(r'versionCode="(\d+)"',manifest)[1])
version=re.search(r'versionName="([\d.]+)"',manifest)[1]
live='--live' in argv
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which("chromium"))
    for native in ([False] if live else [True,False]):
        p=b.new_page(viewport=dict(width=320,height=568),is_mobile=True,has_touch=True,service_workers='block')
        errors=[]
        p.on('pageerror',lambda error:errors.append(str(error)))
        p.set_default_timeout(15000)
        host='appassets.androidplatform.net' if native else 'dy2nd.github.io'
        def serve(route):
            u=urlparse(route.request.url)
            if u.hostname!=host:return route.fulfill(json={'external':{'google':False}},headers={'Access-Control-Allow-Origin':'*'})
            if live:return route.continue_()
            if u.path.endswith('/android-version.txt'):return route.fulfill(body=metadata)
            file=(base/(u.path.removeprefix('/Abide/') or 'index.html')).resolve()
            assert file.is_relative_to(base)
            return route.fulfill(path=file)
        p.route('**/*',serve)
        if native:
            p.add_init_script("""window.checks=0;window.downloads=0
            window.AbideAndroid={practiceToday(){},publish(){},clearWidget(){},
              checkForUpdate(){window.checks++;return true},
              downloadUpdate(){return ++window.downloads>1}}
            window.signal=s=>{window.abideUpdateStatus=s;window.abideUpdateAvailable=s==='available';dispatchEvent(new Event('abide-update'))}""")
        p.goto('https://'+host+'/Abide/')
        p.locator('[data-guide=skip]').tap()
        p.wait_for_selector('dialog.guide',state='detached')
        before=p.evaluate('JSON.stringify(localStorage)')
        p.locator('[data-do=settings]').first.tap()
        panel=p.locator('dialog[open] .app-updates')
        check=panel.locator('[data-do=check-update]')
        assert version in panel.inner_text()
        assert check.is_visible() and check.bounding_box()['y']<240
        assert panel.evaluate('e=>e.closest("dialog").scrollWidth<=e.closest("dialog").clientWidth+1')
        for status in (['current'] if live else ['error','current','available']):
            metadata=dict(error='invalid',current=str(code),available=str(code+1))[status]
            check.tap()
            if native:
                assert check.is_disabled()
                p.evaluate('s=>signal(s)',status)
            panel.get_by_text(dict(error='Couldn’t check',current='up to date',available='Update Abide' if native else 'Refresh Abide')[status]).first.wait_for()
        if native:
            assert p.evaluate('checks')==3
            p.evaluate("signal('available')")
            assert p.locator('.quick [data-do=update-apk]').count()==1
            update=panel.locator('[data-do=update-apk]')
            update.tap()
            assert 'Download unavailable' in panel.inner_text()
            update.tap()
            assert p.evaluate('downloads')==2
        assert before==p.evaluate('JSON.stringify(localStorage)')
        assert not errors,errors
        p.close()
    b.close()
    print('Settings visibility, release detection and unchanged storage passed')
