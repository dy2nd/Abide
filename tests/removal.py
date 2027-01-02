"""Remove cards from a disposable guest library without losing earned progress."""
import json
from pathlib import Path
from shutil import which
from sys import argv
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
    page = browser.new_page(viewport={"width": 360, "height": 740}, timezone_id="UTC",
                            has_touch=True, is_mobile=True, service_workers="block")
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def serve(route):
        url = urlparse(route.request.url)
        if url.hostname == "localhost":
            file = Path("pages") / (url.path.removeprefix("/Abide/") or "index.html")
            assert file.resolve().is_relative_to(Path("pages").resolve())
            return route.fulfill(path=file)
        return route.fulfill(json={"external": {"google": False}},
                             headers={"Access-Control-Allow-Origin": "*"})

    def tap(action):
        if action == "begin":
            page.locator(".lesson.intro .understand").tap()
            page.locator(".context-sheet [data-do=begin]").wait_for()
        page.locator(f'[data-do="{action}"]:visible').first.tap()
        if action in ("begin", "miss", "almost", "right") and page.locator("[data-repeat-next]").is_visible():
            page.locator("[data-repeat-next]").tap()

    def state():
        return json.loads(page.evaluate("localStorage.getItem('abide-pages-v1:/Abide/')"))

    def grade(action):
        tap("flip")
        tap(action)

    live = "--live" in argv
    if not live:
        page.route("**/*", serve)
    page.clock.set_fixed_time("2026-07-01T12:00:00Z")
    page.goto("https://dy2nd.github.io/Abide/" if live else "https://localhost/Abide/")
    page.locator('[data-guide="skip"]').tap()
    page.wait_for_selector("dialog.guide", state="detached")
    page.wait_for_selector(".understand")

    def remove(key):
        tap(f"delete:{key}")
        tap(f"remove:{key}")

    button = page.locator('[data-do="delete:1001"]')
    assert button.inner_text().strip() == "Remove"
    tap("delete:1001")
    assert "John 15:4" in page.inner_text("#dialog-title")
    page.locator(".remove-actions .option").tap()
    assert not page.locator("[data-do=new]").count()
    remove(1001)
    assert not state()["mastered"] and not state()["days"]
    page.reload()
    assert page.inner_text("#card-prompt h2") == "John 15:5"
    tap("new")
    page.fill(".find input", "John 15:4")
    page.locator('.feed [data-do="pick:1001"]').filter(has_text='Add free').wait_for(state='visible')
    tap("pick:1001")
    tap("close")
    tap("page:2")
    remove(1001)
    assert [c["id"] for c in state()["cards"]] == [338, 1002]

    # A learner can cancel the prompt without seeing a hidden reference.
    tap("page:0")
    tap("begin")
    tap("begin")
    for key, ref in [(338, "John 15:5"), (1002, "Matthew 7:20")]:
        assert ref not in page.inner_text("main")
        tap(f"delete:{key}")
        assert ref not in page.inner_text("body")
        page.keyboard.press("Escape")
        grade("right")
    grade("right")
    grade("right")
    before = state()
    tap("delete:338")
    assert "John 15:5" not in page.inner_text("body")
    page.keyboard.press("Escape")
    assert state() == before
    assert "John 15:5" not in page.inner_text("main")
    grade("right")
    grade("right")
    grade("right")
    earned = state()
    assert earned["mastered"] == ["John 15:5"]
    tap("page:1")
    remove(338)
    page.reload()
    assert state()["fruit"] == earned["fruit"]
    assert state()["mastered"] == earned["mastered"]
    assert state()["days"] == earned["days"]
    assert page.inner_text("#card-prompt") == "Matthew 7:20"
    remove(1002)
    page.reload()
    page.wait_for_selector(".empty")
    assert not state()["cards"] and page.locator("[data-do=new]").count()
    assert not errors, errors
    browser.close()
    print("Removal, cancel, hidden reference, free re-add, rewards and empty reload passed")
