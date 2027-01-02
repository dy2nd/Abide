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
        if name == "begin":
            page.locator(".lesson.intro .understand").tap()
            page.locator(".context-sheet [data-do=begin]").wait_for()
        page.locator(f'[data-do="{name}"]:visible').first.tap()
        if name in ("begin", "miss", "almost", "right") and page.locator("[data-repeat-next]").is_visible():
            page.locator("[data-repeat-next]").tap()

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
    def correct():
        act("flip")
        act("right")

    # A new card asks for the verse number before the first word gaps.
    assert ref() == "John 15:___" and page.locator(".number-blank").count()
    assert "remain in me" in page.inner_text("#card-prompt").lower()
    correct()
    assert page.reload().from_service_worker
    assert ref() == "John 15:___"
    assert "branches" in page.inner_text("#card-prompt").lower()
    profile.set_offline(False)
    page.reload()
    assert ref() == "John 15:___" and "branches" in page.inner_text("#card-prompt").lower()
    correct()
    assert ref() == "Matthew 7:___"
    correct()
    profile.set_offline(True)
    assert page.reload().from_service_worker
    starters = ["John 15:4", "John 15:5", "Matthew 7:20"]
    for reference in starters:
        assert ref() == reference and page.locator(".word-gap").count()
        correct()
    assert "remain in me" in page.inner_text("#card-prompt").lower()
    assert "John 15:4" not in page.inner_text("main")
    for reference in starters:
        assert reference not in page.inner_text("#card-prompt")
        correct()
    for reference in starters:
        assert page.inner_text("#card-prompt").strip() == reference
        correct()

    # Earn the study through real turns, then load the map and bundled
    # context from the service worker with no network available.
    assert page.reload().from_service_worker
    act("page:3")
    assert page.locator(".village").get_attribute("data-level") == "3"
    assert page.locator(".valley [data-estate=scholar]").count() == 1
    page.locator(".v-properties summary").tap()
    page.locator('[data-plot="scholar"]').tap()
    act("place:scholar")
    page.locator(".scholar input").fill("John 15:5")
    page.locator(".study-list button").filter(has_text="John 15:5").first.tap()
    assert page.inner_text("#study-ref") == "John 15:5"
    assert "branches" in page.inner_text(".context-body blockquote").lower()
    assert "In simple words" in page.inner_text(".context-body")
    assert not errors, errors
    browser.close()
    server.shutdown()
    print("Guest practice, village and Scholar study passed offline reloads and reconnection")
