"""Test daily rewards and on-map purchases in a disposable guest profile."""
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
        page.locator(f'[data-do="{action}"]:visible').first.tap()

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
    page.wait_for_selector(".understand")
    tap("daily")
    tap("daily-review")
    tap("begin")
    grade("right")
    for _ in range(2):
        tap("daily")
        tap("daily-practice")
        if page.locator("[data-do=begin]").count():
            tap("begin")
        grade("right")
    tap("daily")
    tap("daily-read")
    assert page.inner_text(".today-reading blockquote")
    tap("daily-finish")
    assert "35 fruit" in page.inner_text(".today-prize")
    assert page.locator(".today-task.done").count() == 3
    tap("close")
    page.reload()
    tap("daily")
    assert "35 fruit" in page.inner_text(".today-prize")
    tap("close")
    # Finish the first card, then spend the bonus and mastery reward.
    for _ in range(3):
        tap("select:1001")
        grade("right")
    tap("page:3")
    assert "45 fruit" in page.inner_text(".farm strong")
    page.locator(".v-price[data-offer=growerHome]").tap()
    assert "−30 fruit" in page.inner_text(".home-offer")
    tap("upgrade:growerHome")
    page.reload()
    tap("page:3")
    assert "15 fruit" in page.inner_text(".farm strong")
    assert page.locator("[data-upgrade=growerHome]").count() == 1
    page.clock.set_fixed_time("2026-07-02T12:00:00Z")
    page.reload()
    tap("daily")
    assert not page.locator(".today-task.done").count()
    tap("daily-review")
    grade("right")
    tap("page:3")
    assert "17 fruit" in page.inner_text(".farm strong")
    assert not errors, errors
    browser.close()
    print("Checklist, once-only bonus, map purchase and next-day review passed")
