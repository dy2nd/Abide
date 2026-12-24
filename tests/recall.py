"""Exercise a complete learning cycle in a disposable guest profile."""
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
    page.locator('[data-guide="skip"]').tap()
    page.wait_for_selector("dialog.guide", state="detached")
    page.wait_for_selector(".understand")
    assert "John 15:4" in page.inner_text("#card-prompt")
    tap("skip")
    tap("hint")
    tap("hint")
    grade("right")
    assert state()["cards"][0]["stage"] == 3
    assert "qualified" not in state()["fruit"]
    tap("select:1001")
    grade("right")
    tap("select:1001")
    assert "John 15:4" not in page.inner_text("main")
    grade("right")
    assert state()["mastered"] == ["John 15:4"]
    for day, answer, due in [(2, "almost", 3), (3, "right", 6), (6, "miss", None)]:
        page.clock.set_fixed_time(f"2026-07-{day:02d}T12:00:00Z")
        page.reload()
        tap("review-now")
        assert page.inner_text("#card-prompt") == "John 15:4"
        grade(answer)
        card = state()["cards"][0]
        if answer == "almost":
            assert card["n"] == 2 and card["retry"] and "due" not in card
            assert state()["mastered"] == ["John 15:4"]
            tap("daily")
            assert "John 15:4" in page.inner_text("[data-do=daily-practice]")
            tap("daily-practice")
            assert page.inner_text("#card-prompt") == "John 15:4"
            page.reload()
            assert page.inner_text("#card-prompt") == "John 15:4"
            assert "Recite again" in page.inner_text(".lesson .top")
            grade("right")
            card = state()["cards"][0]
            assert card["n"] == 3 and not card.get("retry")
            assert state()["mastered"] == ["John 15:4"]
        if due:
            assert card["due"] == f"2026-07-{due:02d}"
        else:
            assert card["stage"] == 2
            assert "John 15:4" in page.inner_text(".session-card")
            page.locator('.session-card [data-do="page:0"]').tap()
            assert page.inner_text("#card-prompt h2") == "John 15:4"
            assert page.locator(".word-gap").count()
        assert sum(state()["fruit"].get("reviews", {}).values()) == (0 if day == 2 else 2)
    # Move every remaining card to Review using normal guest actions.
    for card in state()["cards"]:
        select = "select:" + str(card["id"])
        tap(select)
        if not card.get("stage"):
            tap("skip")
        else:
            grade("right")
            tap(select)
        grade("right")
        tap(select)
        grade("right")
    assert all(c["n"] == 3 for c in state()["cards"])
    assert "Review early" in page.inner_text(".session-card")
    page.clock.set_fixed_time("2026-07-07T12:00:00Z")
    page.reload()
    assert "3 reviews ready" in page.inner_text(".session-card")
    assert page.locator('[data-do="review-now"]').count() == 1
    tap("later")
    assert not page.locator('[data-do="review-now"]').count()
    page.locator('.session-card [data-do="page:1"]').tap()
    assert "Review" in page.inner_text(".lesson .top")
    assert not errors, errors
    browser.close()
    print("Independent recall, hints, delayed review, recovery and fruit passed")
