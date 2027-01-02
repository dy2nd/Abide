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
        if page.locator("aside .unlock-dismiss").count() and not page.locator("dialog[open]").count():
            page.locator("aside .unlock-dismiss").tap()
        if action == "begin":
            page.locator(".lesson.intro .understand").tap()
            page.locator(".context-sheet [data-do=begin]").wait_for()
        page.locator(f'[data-do="{action}"]:visible').first.tap()
        if action in ("begin", "miss", "almost", "right") and page.locator("[data-repeat-next]").is_visible():
            page.locator("[data-repeat-next]").tap()

    def state():
        return json.loads(page.evaluate("localStorage.getItem('abide-pages-v1:/Abide/')"))

    def read_pick(index):
        page.locator(".today-panel .quest-pick").nth(index).tap()
        assert page.inner_text(".context-sheet blockquote")
        return page.inner_text(".context-sheet #study-ref")

    def close_pick():
        page.locator('[aria-label="Close verse context"]').tap()
        page.wait_for_selector(".context-sheet", state="detached")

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
    tap("daily")
    tap("close")
    assert "Get one right" in page.inner_text(".today-link")
    tap("daily")
    tap("daily-review")
    for ref in ("John 15:4","John 15:5","Matthew 7:20"):
        assert page.inner_text("#card-prompt h2") == ref
        tap("begin")
        assert "Get one right" in page.inner_text(".today-link")
        assert "0/3" in page.inner_text(".today-link")
    grade("right")
    assert "Extra" not in page.inner_text(".today-link")
    for index in range(2):
        tap("daily")
        tap("quest:medium")
        tap("daily-practice")
        # Reopening the checklist must keep the next verse in the rotation.
        expected = ["John 15:5", "Matthew 7:20"][index]
        assert expected not in page.inner_text("main")
        assert expected.split(":")[0] in page.inner_text("#card-prompt")
        assert state()["cards"][index+1]["words"] in page.inner_text("#card-prompt")
        grade("right")
    assert "Context 0/1" in page.inner_text(".today-link")
    tap("daily")
    first_pick = read_pick(0)
    assert "Add to Practice" in page.inner_text(".today-reading .fruit-price")
    assert len(state()["cards"]) == 3
    close_pick()
    assert "+5 fruit earned" in page.inner_text(".today-prize")
    assert page.locator(".quest-levels .won").count() == 1
    assert page.locator(".today-task.done").count() == 1
    assert page.locator(".context-goal.done").count() == 1
    tap("quest:medium")
    assert not page.locator(".context-goal.done").count()
    assert read_pick(1) != first_pick
    close_pick()
    assert page.locator(".context-goal.done").count() == 1
    tap("close")
    # Neither the number check, supported practice nor identifying a verse is full mastery.
    tap("page:2")
    tap("open:1001")
    assert page.locator(".word-gap").count()
    grade("right")
    for direction in ["identify", "recite"]:
        assert state()["cards"][0]["turn"] == direction
        assert "Memorize 1" in page.inner_text(".today-link")
        tap("page:2")
        tap("open:1001")
        grade("right")
    tap("daily")
    assert "50 fruit" in page.inner_text(".today-prize")
    tap("quest:medium")
    assert page.locator(".today-task.done").count() == 2
    assert page.locator(".context-goal.done").count() == 1
    tap("close")
    assert "2/3" in page.inner_text(".today-link")
    page.reload()
    tap("daily")
    assert "50 fruit" in page.inner_text(".today-prize")
    assert read_pick(0) == first_pick
    close_pick()
    assert "50 fruit" in page.inner_text(".today-prize")
    tap("close")
    tap("page:3")
    assert "50 fruit" in page.inner_text(".farm strong")
    # A pinch that begins on Harvest must zoom without collecting fruit.
    page.locator(".v-map").evaluate("m => m.scrollIntoView({block:'start'})")
    svg = page.locator(".valley")
    # Let the first expansion finish before comparing the full-map bounds.
    page.wait_for_selector(".v-map[data-overview]")
    overview = svg.get_attribute("viewBox")
    pin = page.locator(".v-pick").bounding_box()
    x, y = pin["x"] + pin["width"]/2, pin["y"] + pin["height"]/2
    session = page.context.new_cdp_session(page)

    def touch(event, points):
        session.send("Input.dispatchTouchEvent", {
            "type": "touch" + event,
            "touchPoints": [dict(x=a, y=b) for a, b in points]
        })

    touch("Start", [(x, y), (x+35, y+35)])
    for offset in (12, 24, 36, 48):
        touch("Move", [(x-offset, y), (x+35+offset, y+35)])
    touch("End", [])
    # The compositor can move the scene before the vector viewBox settles.
    page.wait_for_function("!document.querySelector('.v-scene').style.transform")
    assert svg.get_attribute("viewBox") != overview
    assert "50 fruit" in page.inner_text(".farm strong")
    page.locator('[data-place="3"]').tap()
    page.locator(".v-visit").tap()
    assert page.locator(".today-panel").is_visible()
    tap("close")
    assert page.locator(".v-focus").is_hidden()
    assert svg.get_attribute("viewBox") == overview
    page.locator(".v-price[data-offer=growerHome]").tap()
    assert "−30 fruit" in page.inner_text(".home-offer")
    tap("upgrade:growerHome")
    page.reload()
    tap("page:3")
    assert "20 fruit" in page.inner_text(".farm strong")
    assert page.locator("[data-upgrade=growerHome]").count() == 1
    page.clock.set_fixed_time("2026-07-02T12:00:00Z")
    page.reload()
    tap("daily")
    assert not page.locator(".today-task.done").count()
    tap("daily-review")
    assert "Review" in page.inner_text(".today-link")
    grade("right")
    assert "Review" not in page.inner_text(".today-link")
    tap("page:3")
    assert "22 fruit" in page.inner_text(".farm strong")
    # Adding a daily pick is optional, even with the starter introduction active.
    tap("page:0")
    tap("daily")
    assert not state()["fruit"]["daily"]["2026-07-02"]["read"]
    ref = read_pick(0)
    assert state()["fruit"]["daily"]["2026-07-02"]["read"]
    add = page.locator(".today-reading .fruit-price")
    assert "Free" in add.inner_text()
    add.tap()
    assert add.is_disabled() and "Added to Practice" in add.inner_text()
    assert [c["n"] for c in state()["cards"] if c["ref"] == ref] == [0]
    close_pick()
    assert "27 fruit" in page.inner_text(".today-prize")
    page.reload()
    tap("daily")
    assert read_pick(0) == ref
    assert add.is_disabled()
    assert sum(c["ref"] == ref for c in state()["cards"]) == 1
    assert not errors, errors
    browser.close()
    print("Checklist, once-only bonus, map purchase and next-day review passed")
