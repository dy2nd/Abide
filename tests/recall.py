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
    tap("page:2")
    tap("open:1001")
    grade("right")
    tap("page:2")
    tap("open:1001")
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
            tap("quest:medium")
            # An Almost retry can never count as first-time mastery.
            assert "John 15:4" not in page.inner_text("[data-do=daily-practice]")
            tap("close")
            tap("page:0")
            tap("page:2")
            tap("open:1001")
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
        practice = "open:" + str(card["id"])
        tap("page:2")
        tap(practice)
        if not card.get("stage"):
            tap("skip")
        else:
            grade("right")
            tap("page:2")
            tap(practice)
        grade("right")
        tap("page:2")
        tap(practice)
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
    # Only three learning cards rotate, with the fourth still selectable.
    refs = ["Genesis 1:1", "John 3:16", "Philippians 4:13", "Psalm 23:1"]
    words = json.loads(Path("niv-catalog.json").read_text())["verses"]
    seed = dict(cards=[dict(id=i+5001, ref=r, words=words[r], n=0)
                       for i, r in enumerate(refs)], days=[], reverse=False)

    group = refs[:3]

    def start_queue():
        page.evaluate("s=>localStorage.setItem('abide-pages-v1:/Abide/', JSON.stringify(s))", seed)
        page.reload()
        page.wait_for_selector(".lesson")
        assert page.inner_text(".controls .position") == "1 / 4"
        assert not page.locator(".queue").count()
        for ref in group:
            assert page.inner_text("#card-prompt h2") == ref
            tap("begin")
            assert not state()["days"] and not state()["mastered"]
        page.reload()

    start_queue()
    for turn in ("number", "clues", "identify", "recite"):
        for ref in group:
            prompt = page.inner_text("#card-prompt").strip()
            if turn == "number":
                assert words[ref] in prompt and ref.split(":")[0] in prompt
                assert ref not in page.inner_text("main")
            elif turn == "clues":
                assert prompt.startswith(ref) and page.locator(".word-gap").count()
                assert words[ref] not in page.inner_text("main")
            elif turn == "identify":
                assert prompt == words[ref] and ref not in page.inner_text("body")
            else:
                assert prompt == ref and words[ref] not in page.inner_text("main")
            grade("right")
            if turn != "recite":
                assert not state()["mastered"]
            if ref == refs[0]:
                page.reload()
    assert set(state()["mastered"]) == set(group)
    assert page.inner_text("#card-prompt h2") == refs[3]
    tap("begin")
    for _ in range(4):
        grade("right")
    assert set(state()["mastered"]) == set(refs)
    assert all(c["due"] == "2026-07-08" for c in state()["cards"])

    start_queue()
    for ref in group:
        assert words[ref] in page.inner_text("#card-prompt")
        grade("right")
    initial = page.locator(".word-gap").count()
    assert "God" in page.inner_text("#card-prompt")
    grade("miss")
    page.reload()
    assert page.inner_text("#card-prompt h2") == refs[1]
    grade("right")
    assert page.inner_text("#card-prompt h2") == refs[0]
    supported = page.locator(".word-gap").count()
    assert 0 < supported < initial
    tap("hint")
    remaining = page.locator(".word-gap").count()
    assert remaining < supported
    tap("flip")
    assert page.locator("#card-prompt mark").count() == remaining
    assert words[refs[0]] in page.inner_text("#card-prompt")
    tap("right")
    assert state()["cards"][0]["stage"] == 1
    print("Three-card focus in a longer queue, saved turns, both directions and adaptive clues passed")
    # Practice mixes only the two oldest due reviews into a five-card round.
    # Earlier checks tapped Later on this date. Begin a fresh guest session.
    page.evaluate("sessionStorage.clear()")
    all_refs = refs + [r for r in words if r not in refs and "–" not in r and "-" not in r][:5]
    cards = [dict(id=i+6001, ref=r, words=words[r], n=0) for i, r in enumerate(all_refs)]
    for card, day in zip(cards[5:], [6, 2, 5, 10]):
        card.update(n=3, due=f"2026-07-{day:02d}", level=0)
    page.evaluate("s=>localStorage.setItem('abide-pages-v1:/Abide/', JSON.stringify(s))",
                  dict(cards=cards, days=[], reverse=False))
    page.reload()
    assert "2 reviews mixed in" in page.inner_text(".due-note")
    assert page.inner_text(".controls .position").endswith(" / 7")
    for index in [0, 1, 6, 2, 0, 7]:
        if index == 0 and state()["cards"][0].get("turn") == "number":
            assert words[refs[0]] in page.inner_text("#card-prompt")
            grade("right")
            continue
        assert page.inner_text("#card-prompt h2") == all_refs[index]
        if index < 5:
            tap("begin")
        elif index == 6:
            page.reload()
            assert page.inner_text("#card-prompt h2") == all_refs[index]
            grade("right")
            assert state()["cards"][index]["due"] == "2026-07-10"
            assert state()["fruit"]["daily"]["2026-07-07"]["review"]
            assert sum(state()["fruit"]["reviews"].values()) == 2
            assert len(state()["mastered"]) == 4
        else:
            tap("later")
            page.reload()
            assert words[refs[1]] in page.inner_text("#card-prompt")
            assert all(not card.get("stage") for card in state()["cards"][3:5])
            assert page.inner_text(".controls .position").endswith(" / 5")
            assert state()["cards"][index]["due"] == "2026-07-05"
    print("Two mixed reviews, daily credit, reward and Later resume passed")
    assert not errors, errors
    browser.close()
    print("Independent recall, hints, delayed review, recovery and fruit passed")
