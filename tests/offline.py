"""Check the installed web app's Practice queue using a temporary guest."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


class Pages(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        route = urlsplit(path).path
        root = Path("pages").resolve()
        assert route.startswith("/Abide/")
        file = (root / route.removeprefix("/Abide/")).resolve()
        assert file.is_relative_to(root)
        return str(file)

    def log_message(self, *args):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), Pages) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
    profile = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    profile.route("https://**/*", lambda r: r.abort())
    page = profile.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def act(name):
        page.locator(f'[data-do="{name}"]:visible').first.tap()

    def ref():
        return page.inner_text("#card-prompt h2")

    page.goto(f"http://127.0.0.1:{server.server_port}/Abide/")
    page.locator('[data-guide="skip"]').tap()
    page.wait_for_selector(".guide", state="detached")
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    assert ref() == "John 15:4"
    act("begin")
    profile.set_offline(True)
    assert page.reload().from_service_worker
    assert ref() == "John 15:5"
    act("begin")
    assert ref() == "Matthew 7:20"
    act("begin")
    assert ref() == "John 15:4" and page.locator(".word-gap").count()
    act("flip")
    act("right")
    assert page.reload().from_service_worker
    assert ref() == "John 15:5"
    profile.set_offline(False)
    page.reload()
    assert ref() == "John 15:5"
    for _ in range(2):
        act("flip")
        act("right")
    assert "remain in me" in page.inner_text("#card-prompt").lower()
    assert "John 15:4" not in page.inner_text("main")
    assert not errors, errors
    browser.close()
    server.shutdown()
    print("Guest rotation and recall survived offline reloads and reconnection")
