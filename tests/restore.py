"""Check a fresh installation and repeated backup imports in a disposable guest."""
import json
from pathlib import Path
from shutil import which
from sys import argv
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
    page = browser.new_page(viewport={"width": 360, "height": 740}, reduced_motion="reduce",
                            has_touch=True, is_mobile=True, service_workers="block")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(9000)

    def serve(route):
        url = urlparse(route.request.url)
        if url.hostname == "localhost":
            root = Path("pages")
            file = root / (url.path.removeprefix("/Abide/") or "index.html")
            assert file.resolve().is_relative_to(root.resolve())
            return route.fulfill(path=file)
        return route.fulfill(json={"external": {"google": False}},
                             headers={"Access-Control-Allow-Origin": "*"})

    def tap(action):
        page.locator(f'[data-do="{action}"]:visible').first.tap()

    live = "--live" in argv
    if not live:
        page.route("**/*", serve)
    page.goto("https://dy2nd.github.io/Abide/" if live else "https://localhost/Abide/")
    page.locator("[data-guide=skip]").tap()
    page.wait_for_selector(".understand")
    def state():
        return page.evaluate("JSON.parse(localStorage.getItem('abide-pages-v1:/Abide/'))")

    def preview(backup):
        tap("settings")
        tap("transfer")
        page.fill('textarea[aria-label="Progress code"]', json.dumps(backup))
        tap("restore")

    assert page.inner_text("#card-prompt h2") == "John 15:4"
    old = dict(cards=[dict(id=1001, n=1, ref="Psalm 23:1", words="Test passage", star=True)],
               last=1001, reverse=True, days=["2025-01-01"])
    preview(old)
    assert "Restore progress" in page.inner_text("#dialog-title")
    assert not page.locator('[data-do="confirm"]').count()
    tap("close")
    assert state() is None
    preview(old)
    tap("merge")
    page.reload()
    assert page.inner_text("#card-prompt h2") == "Psalm 23:1"
    restored = state()
    assert restored["cards"] == old["cards"] and restored["days"] == old["days"]
    assert restored["reverse"] and not restored.get("starter")
    preview(old)
    tap("merge")
    assert state()["cards"] == old["cards"]
    preview(dict(cards=[], days=[], reverse=False))
    tap("confirm")
    page.reload()
    page.wait_for_selector(".empty")
    assert not state()["cards"] and state()["days"] == old["days"]
    assert not errors, errors
    print("Fresh restore, cancellation, repeated merge, explicit replacement and reload passed")
    browser.close()
