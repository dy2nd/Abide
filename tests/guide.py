"""Check the vineyard introduction with a disposable guest."""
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
        if page.locator("aside .unlock-dismiss").count() and not page.locator("dialog[open]").count():
            page.locator("aside .unlock-dismiss").tap()
        if action == "begin":
            page.locator(".lesson.intro .understand").tap()
            page.locator(".context-sheet [data-do=begin]").wait_for()
        page.locator(f'[data-do="{action}"]:visible').first.tap()
        if action in ("begin", "miss", "almost", "right") and page.locator("[data-repeat-next]").is_visible():
            page.locator("[data-repeat-next]").tap()


    def dismiss(which="next"):
        page.locator(f'[data-guide="{which}"]').tap()
        page.wait_for_selector("dialog.guide", state="detached")

    def check_tip(title):
        page.wait_for_selector("dialog.guide[open]")
        page.wait_for_selector("#pip-title",state="visible")
        assert page.inner_text("#pip-title") == title
        assert page.locator(".pip-scene").count() == 1
        assert page.evaluate("document.querySelector('dialog.guide').scrollWidth <= innerWidth")

    live = "--live" in argv
    if not live:
        page.route("**/*", serve)
    page.set_viewport_size(dict(width=320, height=568))
    page.goto("https://dy2nd.github.io/Abide/" if live else "https://localhost/Abide/")
    page.wait_for_selector("dialog.pip-greeting")
    assert not page.locator("#pip-title").is_visible()
    assert page.locator(".pip-wave animateTransform").count()
    assert page.locator(".pip-hop").evaluate("e=>getComputedStyle(e).animationName") == "pip-bound"
    page.wait_for_function("document.querySelector('.pip-scene').getCurrentTime() >= 1.15")
    assert not page.locator("#pip-title").is_visible()
    check_tip("Welcome to Abide")
    assert "Let’s get growing!" in page.inner_text("[data-guide=next]")
    assert not page.locator(".pip-steps,[data-guide=back]").count()
    line = page.inner_text("#pip-line")
    assert all(word in line for word in ["Pip", "Jesus", "John 15", "vine", "branches", "abide", "fruit", "life and nourishment", "think, speak, and live", "memorize Scripture", "your own vineyard"])
    assert page.locator(".pip-hop animateTransform").count()
    page.wait_for_timeout(460)
    page.locator(".pip-scene").tap()
    page.wait_for_selector("dialog.guide", state="detached")
    page.wait_for_selector(".understand")
    page.reload()
    page.wait_for_selector(".understand")
    assert not page.locator("dialog.guide").count()
    for action,title,terms in [
        ("daily","A few minutes today",["Extra round", "one for Easy", "two for Medium", "all three for Hard", "hints"]),
        ("page:1","Why come back tomorrow?",["three days", "reveal"]),
        ("page:2","Keep a verse close",["Bookmarked", "Verse context", "Remove"]),
        ("page:3","See what’s growing",["vines", "trees", "land", "once a day"]),
        ("farm","Where should fruit go?",["Harvest cart", "12 fruit", "2 fruit", "Homes"]),
        ("more","What do you need today?",["peace", "Verse context", "starter verses"])]:
        tap(action)
        check_tip(title)
        assert all(term in page.inner_text("#pip-line") for term in terms)
        dismiss()
        if action in ["daily","farm","more"]:
            tap("close")
    tap("page:0")
    tap("page:3")
    assert not page.locator("dialog.guide").count()
    page.emulate_media(reduced_motion="reduce")
    tap("settings")
    tap("guide")
    check_tip("Welcome to Abide")
    assert not page.locator(".pip-hop animateTransform").count()
    assert not page.evaluate("document.querySelector('dialog.guide').getAnimations({subtree:true}).length")
    dismiss("skip")
    page.reload()
    tap("page:1")
    assert not page.locator("dialog.guide").count()
    assert not page.evaluate("localStorage.getItem('abide-pages-v1:/Abide/')")
    page.emulate_media(reduced_motion="no-preference")
    # Returning guests who saw the old welcome get the new greeting once.
    # Other revised areas also appear once. Skip all remains respected.
    page.evaluate("""localStorage.setItem('abide-guide-v1:/Abide/:guest',
                                           JSON.stringify(['welcome-v2', 'review']))""")
    page.reload()
    page.locator("dialog.pip-greeting .pip-scene").tap()
    check_tip("Welcome to Abide")
    dismiss()
    tap("page:1")
    check_tip("Why come back tomorrow?")
    dismiss()
    tap("page:0")
    tap("page:1")
    assert not page.locator("dialog.guide").count()
    page.reload()
    page.wait_for_selector(".understand")
    assert not page.locator("dialog.guide").count()
    # A first read and partial progress never trigger the celebration.
    def choose_card(card_id):
        # Stay on Practice so we don't trigger the My verses first-visit tip.
        for _ in range(3):
            if page.locator(f'.controls [data-do="delete:{card_id}"]').count():
                return
            tap("prev")
        raise AssertionError(f"Missing practice card {card_id}")

    for card_id in (1001,1002):
        choose_card(card_id)
        tap("begin")
        for turn in range(4):
            assert not page.locator("dialog.guide").count()
            choose_card(card_id)
            tap("flip")
            tap("right")
        if card_id == 1001:
            check_tip("You memorized your first verse!")
            assert "John 15:4" in page.inner_text("#pip-line")
            assert "10 fruit" in page.inner_text("#pip-line")
            dismiss()
            page.reload()
            page.wait_for_selector(".lesson")
        assert not page.locator("dialog.guide").count()
    # Replay with a mature library. No starter-specific instructions and
    # no change to the user's saved card or reward state.
    saved = dict(cards=[dict(id=501, ref="Psalm 23:1", words="Sample", n=3,
                            stage=5, due="2026-01-01", level=0)], reverse=False, days=[])
    page.evaluate("s=>localStorage.setItem('abide-pages-v1:/Abide/',JSON.stringify(s))", saved)
    page.reload()
    tap("settings")
    tap("guide")
    assert "John 15:4" not in page.inner_text("#pip-line")
    dismiss()
    for action,terms in [("daily",["early review"]), ("page:1",["Almost","Not yet"]),
                         ("more",["2 fruit","recommendations and re-adds are free"])]:
        tap(action)
        assert all(term in page.inner_text("#pip-line") for term in terms)
        dismiss()
        if action != "page:1":
            tap("close")
    assert page.evaluate("JSON.parse(localStorage.getItem('abide-pages-v1:/Abide/'))") == saved
    # A direct replay works even after skipping, without resetting progress.
    page.evaluate("localStorage.setItem('abide-guide-v1:/Abide/:guest','[\"*\"]')")
    home = page.url
    page.goto(home + "?replay=pip")
    page.wait_for_selector("dialog.pip-greeting")
    assert page.url == home
    check_tip("Welcome to Abide")
    dismiss()
    page.reload()
    tap("page:2")
    assert not page.locator("dialog.guide").count()
    assert page.evaluate("JSON.parse(localStorage.getItem('abide-pages-v1:/Abide/'))") == saved
    print("Replay link works once and preserves skipped tips and saved cards")
    assert not errors, errors
    browser.close()
    print("First visits, scene tap, persistence, replay, reduced motion and skip passed")
