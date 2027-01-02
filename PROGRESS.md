# Abide verification log

Public app at [dy2nd.github.io/Abide](https://dy2nd.github.io/Abide/). This review covers the GitHub Pages app, starting from 56130e6. The earlier private prototype is separate.

## Review and corrections

The implementation worker and independent reviewer used separate builds. The reviewer reproduced search crashes, missing flashcard artwork, loss of practice days on restore, invalid references and duplicate imports. The worker corrected those defects. The reviewer retested the mobile build. Manager checks included inspecting changes, running the tests and build, exercising the mobile production bundle and checking rendered links by book and totals by topic.

## Evidence by requirement

- [x] P1–P3. Mobile Chromium exercised the illustrated cards, both recall directions, self-grading, three consecutive successes, Review and demotion on a miss. Romans 8:38–39 remains one card.
- [x] P4. Checked custom references, ranges, validation, duplicates, bookmarks and persistence.
- [x] L1 and L3. The first 495 cards retain their IDs. Added 245 Old Testament and 260 New Testament picks for 1,000 cards covering 1,001 distinct verse numbers, 66 books and 52 topics. Checked chapter limits, overlaps, filter counts, topic and Bible order, search, and exclusion of saved cards.
- [x] L2 external reading. Checked the formatted NIV destination and pick target on all 1,000 cards, including the Romans range. Sampled external pages, including both Romans verses. Daily recommendations also have reading links. Full wording opens on Bible Gateway. Readers paste the NIV wording once for practice. Pasted text is not independently authenticated against the NIV. No licensed source for embedding the entire NIV selection has been configured.
- [x] A1. Isolated guest profiles, local persistence and sharing without progress were exercised. Users of one browser profile share its guest library.
- [ ] A2. Local PostgreSQL tests verify access controls, conflicts and deletion. Simulated Google sessions exercised cancellation, guest transfer, second-device sync, sign-out and separate users. The live provider settings report Google disabled. Enable Google privately in Supabase as described in README.md, then test with two real accounts and devices.
- [x] A3 guest and simulated tests. Calendar and restore checks cover repeated ratings, midnight, gaps, leap dates, daylight saving changes and duplicate backups. Live multi-device verification depends on A2.
- [x] D1. Checked phone layouts down to 320 × 568, long passages, onboarding and account screens with Chromium mobile emulation.
- [ ] D2. Verified the manifest, install guidance, sharing and offline guest reload in a browser. Physical installation on Android Chrome and iPhone Safari remains unverified. Each platform requires a user action.
- [x] D3. Project instructions, requirements and review log are in the repository. GitHub Actions runs npm test and the Pages build on each push to main.

## Release check

[Release 96836e7](https://github.com/dy2nd/Abide/actions/runs/50856898646) passed GitHub Actions and deployed. A mobile Chromium profile created before deployment kept its card, bookmark and correct rating on the new version. After an online refresh, offline launch displayed 999 remaining recommendations. The first launch must be online to cache an update.

On the public site, a fresh profile showed all 1,000 linked cards. All 66 book filters and 52 topic counts matched the catalog. Romans 8:38–39 moved to Review after three correct ratings and returned to Practice on a miss. Two separate browser profiles retained different text for the same reference, with no guest uploads. The share payload contained only the app title, invitation and public URL.

The reviewer also retested shuffle, direct card selection, removal and two-tab updates after a second correction pass. The next live checks are Google sign-in once configured and installation on physical phones.

## Village release

- [x] V1. The 13 landmarks unlock at 1, 3, 5, 8, 12, 16, 21, 28, 35, 45, 60, 75 and 100 unique mastered verse numbers across all books. Recommended and personal cards count equally. A missed review, deletion or overlapping range cannot erase or double-credit a learned verse. Legacy libraries receive credit for cards already in Review. Earlier deleted cards and earlier mastery lost before this release cannot be reconstructed.
- [x] V2. An unnamed lamb accompanies the village. Actual distinct practice dates earn trees. After 140 the grove represents the full tally. Monday–Sunday weeks allow one missed day to protect a live streak. The reviewer found rest could be spent on an already broken streak. The worker fixed it and the reviewer checked 28,672 practice patterns.
- [x] V3. Verified the 10th, 11th and 12th active card cases, Review exclusions, editing and adding anyway. Up and down swipes navigate the selected Practice queue on fully visible cards. Long passages keep normal scrolling. No catalog feed.
- [x] V4. Reviewed the changes and exercised the production build in temporary mobile Chromium profiles. Checked the illustration from zero to a populated village, narrow layouts, legacy backfill, overlapping custom ranges, retained mastery, backup, offline reload and the catalog. Simulated accounts retained separate village totals. Live Google sign-in and physical device checks remain pending.

Next priority is a native home-screen village widget. [Android](https://developer.android.com/develop/ui/views/appwidgets) requires an installed widget provider. [Apple](https://developer.apple.com/documentation/widgetkit/creating-a-widget-extension) requires a WidgetKit extension. Retain the free shared web link. Investigate an optional Android installation separately before development. Opt-in [web push](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) can use a scheduled sender such as a Supabase Edge Function. No notification subscription, new service or charge has been created.

## Vineyard expansion

The [plan, gallery and widget handoff](VILLAGE.md) describe the new valley and its limits. Baseline fcd9c87.

- [x] V5. Checked the valley at 0, 1, 5, 21, 100 and 1,000 learned verses. Verified all 25 unlock thresholds, 13 preserved rewards and distinct illustrations. Reworked road ends, vineyard placement and the river crossing after the first visual review.
- [x] V6. Eight walking residents join gradually. The independent reviewer reproduced misplaced walkers on initial reduced-motion load. The worker corrected the initial frame and the reviewer retested pause and resume, gestures, zoom, keyboard, links to all 25 sites and scrolling outside the map. Used mobile Chromium emulation, including widths of 320 and 390 pixels.
- [x] V7. Verified unique placements through 2,182 dates and the tally beyond the visible limit, existing guest card progress, mocked Google account isolation and a service worker upgrade followed by offline use.
- [x] V8. Rendered self-contained square and wide stills in Chromium and librsvg. Expanded the camera at later milestones after checking the farm and vineyards. Native installation and physical device testing are outstanding. No change to live Google provider configuration.
- Existing catalog, practice, Review, progress and database isolation tests passed. Gallery examples contain synthetic totals only. The app build excludes gallery files.

## Growing from one vineyard

Baseline 09545a5. The original map allowed a new user to see all the land immediately. The redesigned map has 26 nested views, starting with one vineyard and ending on the coast. The final area is 2.92 times the old full map area.

- V9. Shared bounds control gestures, Full map, district shortcuts, animated reveals and widget crops. An independent reviewer flagged a scroll trap on a short phone. The worker fixed it and the reviewer retested. Normal and reduced-motion views, access to earned properties, and an offline upgrade preserving the guest library passed in Chromium mobile emulation.
- V10. Replaced the street grid with curved roads, shifted properties around a lake, river and coast, and redistributed trees into groves. Redrew the citrus, grapevines, lamb, residents and architecture. The team checked property silhouettes and orange and grape detail at close range. After geometry checks, moved trees clear of water, roads and architecture.
- V11. Automated tests cover the 25 growth steps, widget focus, distinct tree positions, catalog, progress and account isolation. Mobile tests also covered actual card ratings, missed review behavior, guest migration and account switching with simulated authentication. Physical phones, live Google authentication and installed native widgets remain unverified.

## Discover and personal NIV previews

- L4. At 360 × 740 in a disposable Chromium profile the production build opened the file picker, populated all 495 passages from an existing private collection across scroll batches and matched every displayed string to its source. Adding the final passage retained scroll position. Daily plus also worked. Adding John 3:16 and Romans 8:38–39, reloading and removing previews preserved both cards. No physical phone test.
- L5 remains open. The public app contains 1,000 references and no embedded verse text. Preview files stay in browser storage. Only individually saved cards enter normal progress and backups. The personal file covers 495 references. Obtain approved NIV access for the remaining 505 and verify the wording before distributing content. No generated substitute.
- Independent review covered 1,000 unique links and a separate synthetic 1,000-preview file, 52 topics, 66 books, offline saves, offline upgrade and account isolation with simulated auth. Fixed a preview file left behind after successful account deletion and verified the fix. All five Node test files passed.

## L5 personal catalog completion

Matched the remaining 505 supplied references against the catalog and combined them with the original 495 outside this repository. Compared letters and digits, ignoring case, against Bible Gateway NIV for all passages, including both verse numbers in Romans 8:38–39. Corrected wording in Psalm 51:17, Isaiah 58:6, Luke 12:25 and Jeremiah 31:25 in private files. This check does not establish punctuation or redistribution rights. The public build still contains references only.

The production build displayed all 1,000 corrected previews exactly in mobile Chromium emulation. Direct addition at the end of the list retained position. An independent review also tested loading disjoint sets, offline reload and preserving Practice cards across replacement. All five Node test files passed. Next check is on a physical phone with a personal import.

## Built-in recommendations

The owner requested the complete catalog in the public repository and Pages build, superseding personal imports. L5 now loads all 1,000 passages automatically. The updated build separates the catalog into its own cached asset. Personal progress remains separate. L6 remains unresolved. Publication does not establish redistribution rights.

All five Node test files passed. Compared every displayed passage with the combined file in mobile Chromium, then checked two one-tap saves, reload, storage reset and search. Independent review covered a stale partial import, an offline reset with the service worker retained and an upgrade preserving existing wording, progress, bookmarks and village state. Physical phone testing remains outstanding.

## Personalized daily recommendations

L7 uses saved topic and book frequencies with triple weight for bookmarks. The third slot favors less familiar topics. The browser records catalog IDs and calendar dates separately for each profile. This history stays on the device. Existing picks stay stable until the next day unless a saved card needs replacing. If fresh passages run out, the oldest suggestions are eligible first.

All six Node test files passed, including a 95-day rotation and an exact day-30 eligibility check. In a disposable 360 × 740 Chromium guest profile, five Faith bookmarks produced two Faith picks and a different topic. Saving one preserved both other suggestions across reload. Independent tests covered 90 unique suggestions over 30 simulated dates in each of two mobile profiles, offline guest use, and isolation and deletion with simulated accounts. Physical devices and live signed-in behavior remain unverified. Signed-in startup still requires network access.

## Android widget 1.0

Android APK selected. SDK 35 build for Android 8+ signed and verified with Android apksigner v2 and v3. Seven test files passed. Independent mobile Chromium tests ran against the extracted APK assets under the packaged content security policy, with simulated Android calls. Both PNG sizes, early and late progress, a review miss, import, offline reload, cold and warm launches and pinning fallback passed. The APK has no Internet permission. It uses separate local storage and requires a one-time transfer from the web app for existing progress.

W2 is open. This workspace lacks hardware acceleration for the Android emulator. No on-device launcher, native callback or OS install test has run. Next check is the device checklist in android/README.md. The signing material lives outside Git and must be retained privately for Android updates. No store enrollment.

## Android 2.0 and web account synchronization

A2 and W3 remain pending live setup. Google was disabled in the project's Auth settings during testing. The owner must enable the Google provider with the web client credentials and allow both redirects in README.md. Checked live database metadata for owner-only row policies and authenticated RPC access. No user records or schema changes were required.

The v2 APK and original share a package ID and signing certificate. The system browser handles Google and returns a PKCE code. Visible clients check for newer revisions each minute while idle and on return. Android requests connected background updates on a 15-minute schedule while a widget is installed. Android controls timing. Local guest libraries remain separate.

Seven Node test files passed. Simulated web and Android accounts using the extracted signed APK assets exchanged cards in both directions. Mastering two cards in the browser yielded two mastered verses and one practice day in the simulated background job. Independent review covered clock expiry, sign-out, wrong account, backend failure, guest isolation and subsequent recovery. Real Google OAuth, device intents and launcher scheduling require live settings and an Android device. Next test is to install over v1, sign into the same account on both clients, confirm guest import and verify a widget change with the Android app closed.

## One-link release, Android 2.1

The original Pages URL is the single share destination. Android browsers get a direct signed APK download, while ordinary web use does not trigger the download. The Android app uses the native share sheet and checks a fixed version endpoint on launch. Android still requires user approval to install or upgrade. Earlier APKs need a visit to the original URL to get this release.

The source and APK checksum guard rejected stale source, a changed APK and a missing version increment in isolated tests. Tested Android and iOS browser behavior in Chromium and Android bridge calls with simulated callbacks. The previous signing certificate matches the 2.1 installer. All 23 Node tests passed. Verify the deployed package bytes and version on each release. Native installer prompts and launcher behavior require physical Android testing. W3 and L6 remain open.

## Verse context, Android 2.2 and web

- [x] L8. Six writing batches received a separate AI editorial pass, followed by corrections and spot checks. Each of 1,000 references has its own plain-language explanation and scene. The notes link to the surrounding passage and to background reading in each of 66 books. Writer and audience information is shared at book level. Unknown and disputed attributions are qualified. Personal references outside the catalog receive book background only. No NIV text changed.
- [x] L9. Mobile Chromium and simulated account checks covered the Romans starter, deliberate removal, an existing personal card with a colliding ID, and unchanged progress on reading. Checked Practice, Review, My verses, daily picks and Discover including preserved scroll position.
- Matched all 1,000 rendered passages, explanations, scenes, writer and audience fields against the data on mobile web and in the extracted APK web assets. Node checks enforce exact catalog coverage, distinct notes and valid reading ranges. The notes ship offline with the app. Bible Gateway links require internet access.
- Next release checks are live Pages, share link, version 4 metadata and signed package bytes. Physical Android and human biblical scholarship review are unverified. W3 and L6 remain open.

## Android 2.3 and paired web release

The prior 2.2 release deployed successfully. Version 4 download bytes and 1,000 live notes were checked. Phase numbers below correspond to ROADMAP.md.

1. Supabase public settings still reported Google disabled. PGlite isolation and simulated signed-in profiles checked account boundaries, interruption, reload, retry and stale revisions. Pending changes are keyed by account and app path. Cold signed-in startup needs an online identity check. A changed revision requires user reconciliation to avoid silent overwrites. Merge and replace tested on mobile. Calendar checks included 522 weeks with rotating rest days, daylight saving and year boundaries.
2. Widget jobs respect pending saves, skip unchanged cached artwork and retry failed renders. Checked duplicate detection, sign-out, ownership changes and active widget launch in simulated Android. Checked Android compilation. Emulator and real launcher unavailable.
3. Inspected 26 growth stages, focused landmarks, motion preferences and the newest visible planting. New details include a moon sign, stained glass, clothing, fruit shading and a butterfly near the lamb. Distant groves are skipped on constrained maps. Tested 2,182 distinct tree positions and continued totals beyond the visible limit.
4. Added spaced reviews, earlier retry for misses, optional early practice and priority on demotion. Tested mastery, dates, early review, fair rotation and retention of earned rewards. The starter passage still earns two distinct verses.
5. Checked all 1,000 reference mappings and exact searches, enclosing ranges, scene and explanation uniqueness. Reviewed all topic groups and lexical outliers, compared book notes with 63 introductions and spot-checked 32 details in surrounding Scripture. Corrected classifications and four reading ranges. Source comparisons are selective. See docs/Study-sources.md and docs/Release-notes.md.
6. Optional inexact local Android alerts. Tested Java logic for invalid input, delayed alarms, DST, same-day suppression and duplicates. Simulated the permission prompt outcome, save and cancellation. Web push options researched only.
7. Fixed small-screen celebration interception and keyboard focus after review. Improved share metadata, installation guidance, recommendation variety and font payload. Android APK decreased from 1,895,740 to 1,743,001 bytes. All 14 Node test files passed, as did the 320×568, 390×844 and 768×1024 build smoke tests. Python mobile smoke tests run separately from GitHub CI.
8. Independent release audit checked all 17 extracted web assets from the signed APK against the installer, then exercised them with the paired web bundle. Mocked web practice produced two learned verses and one day in the Android background job. No blocking failures after corrections. The manager also verified 1,000 extracted study views, offline service-worker reload with a saved bookmark, signing certificate continuity and the local download.
9. Release candidate code 5. Post-push gates are Actions completion, public metadata, share link, all 1,000 published notes and signed download byte comparison. The external checks in ROADMAP.md remain open.

### 2.3 live verification

[GitHub Actions 51004619870](https://github.com/dy2nd/Abide/actions/runs/51004619870) published b5e7573 successfully. The original URL served the matching production bundle, version 5, identical preview image and byte-identical signed APK. Mobile Chromium verified the original shared URL, mastery, voluntary early review, demotion, reward retention and 1,000 of 1,000 published context panels against the catalog. No real user records were used. Accessibility checks covered names, focus, reduced motion and mobile layout. No real screen reader or device battery measurement was available.

Next external steps are provider configuration with the Google credentials, paired-device acceptance and written distribution rights. The Android installation and notification prompts remain under the phone owner's control.

## Village art and growth · Android 2.4

- Revised V2 and V7 per owner request. All 222 earned trees fit into 100 real practice dates. The first two grow singly. Later dates plant pairs or trios on open land, some beyond the current view. Older accounts retain their dates, streaks and verse milestones.
- Inspected all 26 stages and full woodland. A separate reviewer found an offscreen marker for tall trees. Corrected the scaled position and camera bounds, added a mobile assertion and passed nine independent narrow screen scenarios.
- All 46 tests passed on Node 24. Built the signed release and production website. Browser checks passed at 320, 390 and 768 pixels including the simulated Android bridge, share target and matching installer. Physical Android installation and launcher refresh remain unverified.
- Independent first-time viewer recognized a vineyard, then a farming village, then a coast. For discussion next, soften the first zoom, preserve the identity of the vines at the arbor upgrade, vary the crop silhouettes and draw attention to later unlocks and the central vineyard. The blind review used stage images and did not assess animation timing.

## Fruit economy · Android 2.5

F1–F4 implemented first per updated priorities. The implementation choices and prices are in VILLAGE.md. Production browser checks exercised adding a passage, buying a cart, harvesting directly from vines, reading the new balance and reloading at 320, 390 and 768 pixels. The signed package and original share link passed local download checks. All 55 Node checks passed, including wallet, upgrade rendering and database checks. A 50-day simulation covered both one and five new passages per day.

Independent review verified rollover, tier boundaries, queue cancellation, permanent re-adds, declined purchases, repeated imports, all three upgrades and 10 fruit per day. Corrected workshop styling and retested. Two simulated sessions shared owner A's upgraded cart, purchase and daily collection while owner B started separately. Live Google login and hardware widget refresh still need physical verification. Update older clients before using the same library across devices because older versions do not preserve fruit history. Next phase remains the connected map rebalance and property redesign.

## First fruits · Android 2.6

L9 now gives new libraries three free NIV starters, John 15:4, John 15:5 and Matthew 7:20. Added context for the two supplemental passages and retained the original thousand catalog IDs. Discover supports reading from the beginning. Adding and removing unlock permanently after the three have been learned. Existing libraries retain their previous access.

All 60 tests passed with Node 24. Tested phones at 320 and 390 pixels and a 768-pixel tablet, with a mock Android bridge, signed installer assets and the web bundle. Independent reviewer checked an interrupted starter sequence, a later miss, purchasing and empty and populated legacy libraries. Simulated accounts verified cross-session completion and separation. Added validation for incomplete starter backups. Physical Android and live Google sign-in remain unverified.

## Discoverability and fruit feedback · Android 2.7

- U1. Signed costs and receipts across the feed, manual form, upgrade shop and recommendations. Production checks covered the ten-card confirmation, cancel, paid addition, removal and free re-add.
- U2. Chose a visible countdown for the existing calendar harvest. Simulated a New York midnight with the shop open and verified one refill, upgrade cost and persistence. Tested 23-hour, 25-hour and skipped-midnight dates. The mobile suite checks an automatic refill and collection in UTC.
- U3. A first-time reviewer navigated a 360px phone independently and found that the locked feed did not explain the price. Added this and checked the corrected production UI. Map marker clipping and overlap were corrected and checked across all 26 stages at 320px. Added a practice counter, action labels and short help in Settings and Upgrades.
- Passed 64 Node checks, production web and signed APK builds, mobile Chromium at 320, 390 and 768 pixels, original sharing and matching download checks. Android was simulated. Live sign-in and physical device tests remain outstanding.

## 2.8 · Practice and village rewards

- Every new verse number earns 10 fruit, including previous mastery, with a further 5 every fifth. Harvest requires a correct self-rating today and pays 2–8 once. A 30-day simulation with one new verse daily produces 330 from mastery and at most 240 from harvesting. No idle harvest. Review-only practice still qualifies.
- Kept the 25 distinct property reveals on one map and brought the chapel to 250. Added two optional homes and locator buttons. Homes provide no passive income. Preserved old yields and upgrade IDs. Update older Android clients before using new purchases on multiple devices.
- 68 automated tests passed. Built signed Android code 10 and Pages, tested packaged web assets and sharing, and exercised 320, 390 and 768 px viewports. Simulated two-client login, synced harvest and home, and checked account isolation. Independent reviewer verified midnight, missed answers, daily limits, homes and the final threshold. Fixed and retested empty-library Discover navigation. Adjusted stage 18 framing after a clipping check.
- Release checks follow the push. Physical Android upgrade, widget refresh and real Google sign-in still require device verification.

## 2.9 · Personalizing earned land

- 2.8 follow-up confirmed Pages deployment, original URL, download bytes, live harvest and cottage flows.
- Added three optional decorations under Village → Upgrades → Decor. Land and harvests remain tied to Scripture. Preview, buy once, locate, hide and restore for free. Changed only the visible set passed to map and widget renderers. Retained ownership for backup and balance checks.
- 72 automated checks passed. Signed Android code 11 and Pages built. Checked packaged assets, sharing and mobile Chromium at 320, 390 and 768 px. Two simulated clients synced purchase, hide and restore, with an unrelated account isolated.
- Independent review verified real widget PNG changes through a simulated Android bridge, prior upgrades, costs and reserve. Corrected thumbnail height and rechecked 84 × 63 previews at 320px. All three sites framed at full expansion.
- Check the Pages deployment and APK bytes after pushing. Physical Android launcher refresh and real Google sessions remain unverified.

## 3.0 · Guided memorization

- Verified the prior 2.9 deployment, sharing and Android download. Replaced three consecutive ratings with an optional assisted path and two independent tests. Existing Practice scores 0, 1, 2 resume at reading, phrase practice and recitation respectively. Existing Review schedules and rewards remain intact. Earlier direction settings are superseded by the two required directions.
- P1–P7. Read first, optional context, Start learning or I already know this. Check gaps then phrases, recite, identify. Hints are progressive and a hinted success counts as Almost. No typing, microphone or additional navigation. Use the trash button after onboarding to remove a card without losing village history.
- Reviews prompt with the reference. Due success pays once per canonical reference and scheduled date. Due Almost returns tomorrow. Early Almost preserves the date to avoid accelerating the reward cycle. A miss returns to phrases. A simulated year of daily correct practice on one card paid 29 review fruit over eight due reviews. Credits survive merge, removal and reload tests.
- 85 Node tests passed, including the complete catalog, backups and calendar. Built Pages and signed code 12. Ran tests/mobile.py at 320, 360, 390, 412 and 768 pixels, tests/recall.py through simulated days, packaged Android assets, original sharing and download checks. Two simulated clients synchronized partial progress, mastery and the next-day reward, with a separate account isolated. The first fake login expired in the simulated day jump. Retested using a longer simulated session.
- Independent phone QA caught the shortcut below the fold, punctuation wrapping and repeated short exercises. Adjusted compact layout, blank rendering and two-word cues, then retested the release. Physical device installation, launcher refresh and real Google sign-in remain unverified. Update older clients before sharing progress with 3.0. Next verify Pages deployment, live guest learning and matching APK.

## 3.1 · Clearer verse context

- Confirmed 3.0 Pages deployment, guest learning through delayed review and Android download bytes. For 3.1, revised all 66 writer and audience profiles. Three editorial passes reviewed 296, 333 and 370 catalog entries. Reviewed John 15:5 and both additional starters separately. Changed scenes or explanations for 493 catalog passages plus both extra starters. No changes to Scripture or personal libraries.
- John’s profile distinguishes the apostle from John the Baptist and explains the traditional identification. Psalm headings and specific collections within Proverbs now inform the writer note. Independent review caught attribution on custom ranges and retested the fix. This was an editorial and automated review, not a scholarly certification.
- 87 tests passed including full coverage, links, unique explanations and attribution. Verified the three starter panels at 320 and 390 px, the matching signed APK (code 13), bundled web assets, sharing and the guest recall flow in Chromium. Next check Pages and download after push. A physical Android test remains open.

## 3.2 · Distinguishing people with similar names

- Verified the prior Pages release, download and starter notes. Reviewed 66 profiles, changed 26 writer paragraphs and clarified eight local scenes. The John notes distinguish tradition from what the books say. The Revelation note names John of Patmos without claiming he was the apostle. Scripture and saved data are unchanged.
- Independent review covered all 1,002 distinct references. Clarified Mark and James and retested both. All 89 tests passed. Checked starter, Revelation, James and John panels at 320 and 390 pixels, signed Android code 14, bundled assets, sharing and installer bytes. Physical Android testing remains open. Next check the published notes and APK.

## 3.3 · Daily checklist and village activities

- Confirmed the previous Pages release and Android download. Added optional tasks with a once-daily 15 fruit reward. Kept the recommendation free to read, existing fruit reserve and original map expansion milestones.
- Independent review found that choosing Practice first in a Review-only library advanced Review. Corrected the selection and tested both orders. Tested free reading, hinted answers, single-card libraries, simulated account isolation and partial progress merging. Both cottage sites and all three shortcuts were exercised. Map controls were checked across 26 stages at 320 pixels.
- 97 tests passed. Signed Android code 15, checked the bundled app in Chromium and verified the original sharing link and installer bytes. Production guest test covered completion, reload, buying from the map and next-day review. Real Google sign-in, physical Android installation and widget behavior remain unverified for this release.
- Production mobile regression and recall checks passed at five viewport sizes (320–768 px for the mobile suite). Next verify the Pages deployment, installer and new guest flow on the live site.

## 3.4 · Visible checklist and village navigation

- Verified the previous deployment on Pages. The first correct answer left the checklist at 0/3 beside the starter count. Replaced the summary with remaining tasks, moved starter progress to the queue on study tabs and fitted the first card and controls at 320 × 568. Closing the panel leaves the summary in place on Practice and Review.
- Moved zoom controls and property actions closer to the map. Kept its aspect ratio stable through zoom, restored markers at full scale and allowed pinches and drags starting on a marker. Checked pin placement at 26 stages. Independent review exercised starter, practice-only, review-only and mixed libraries and maps at 0, 1, 18 and 250 verses at 320 and 390 pixels.
- 97 tests passed. Added Chromium checks for closing, incremental credit, Review, completion, pinch without harvesting and zoom reset before a cottage purchase. Checked signed Android code 16, its bundled assets, original download path and recall. Physical device gestures, Google sign-in and real first-time user impressions remain untested. A brief sync message can overlap lower controls until it fades.
- Mobile production checks passed from 320 through 768 px. Next verify the deployed guest flow and Android installer on the original URL.
- Pages 20440b2 and its Android installer verified. The first live zoom comparison sampled the opening animation. Waiting for the map’s overview flag before capturing the starting bounds fixed the test. Both production and live guest runs passed with this wait, including full zoom reset, purchase, reload and next-day review.

## 3.5 · Almost in Review

- The owner chose one unaided recitation in Practice after Almost in Review. This supersedes the previous next-day-only rule. Early, due, overdue and unscheduled reviews use the same path. The retry is selected when returning to Practice. Another Almost or a hinted success keeps it there. A miss restores phrase practice. Success schedules the next review one calendar day later and restarts the intervals.
- Stored as an ordinary recitation plus a retry flag so older readers can open the library. Earlier Almost answers cannot be distinguished reliably from ordinary schedules, so existing schedules are unchanged. No mastery reward is duplicated.
- All 98 tests passed. Independent mobile review exercised five branches including reload, early and due reviews, hints and misses at 320 and 390 px. Checked the Android code 17 signature and bundled web app, guest recall and download metadata. Physical Android and real Google account sync remain untested.
- Production guest tests passed on five viewport sizes, including the separate daily checklist and map flow. Next verify Pages, the downloadable APK and live guest recovery.

## 3.6 · Short practice sessions

- Verified the previous release on Pages. Reproduced three confusing states at 320 px. The checklist could skip an Almost retry. Missing the last review could show first-time instructions. With every card in Review, the screen declared Practice complete while also suggesting a due review.
- Daily Practice offers an eligible retry first and names the passage. Ordinary practice order, fruit, review intervals and the saved format are unchanged. A missed last review now links back to its phrase exercise. With all cards in Review, Practice shows the next review action and keeps Later available when due.
- 100 automated tests passed. Independent mobile Chromium checks covered eight cases including multiple due reviews, deferral, future reviews and reload. Physical phone and real account sync checks remain open.
- Verified signed Android code 18, bundled app and installer bytes, all three starters through the next day and Later, checklist, map and mobile regression at five viewport sizes. Next verify Pages and the live guest flow.

## 3.7 · Pip’s first visits

- Confirmed the previous Pages release and guest walkthrough. Adapted the existing vineyard lamb with a greeting, head tilt, blinking, moving ears, hoof, bell and tail. Both static and animated village artwork outside the tutorial stayed identical. The illustrated card reverses from the current pose on tap, including during arrival.
- Added seven first-visit explanations, a skip option and Settings replay. Tip history is local to the browser or Android installation and separated by account. No changes to learning progress or fruit. Existing installations also get the greeting on first open after updating.
- All 100 unit tests passed. Independent mobile Chromium checks covered 320 and 390 px, landscape, larger text, six exit timings, all tips, skip, replay, reduced motion, Escape, simulated accounts and Android widget launch. Verified signed Android code 19 and its bundled app. Real-device animation timing and Google sign-in remain unverified.
- Production first visits and guest regression passed, including a five-width mobile suite, recall, checklist, map and download checks. Next verify GitHub Pages and the deployed guide.

## 3.8 · Spaced practice and Pip’s welcome

- Confirmed the previous Pages release. The new welcome explains abiding in Jesus and connects memorizing Scripture to fruit and the village. The updated tip appears once, respects Skip all tips and can be replayed in Settings.
- Got it after reading rotates the queue without credit. Later turns test gaps, the reference, then recitation. Missed gaps show more clues. A miss on independent recall restores support. Almost and hints keep the challenge. Only one active verse can repeat immediately in automatic rotation. Shuffle clears spacing and keeps learning progress.
- Saved turn order survives reloads and the daily checklist resumes the next eligible challenge. Revealing a passage highlights only the remaining blanks. Older saves, direct testing, Review retries, due dates and fruit rules are preserved.
- All 109 unit tests passed. The four-card Genesis 1:1 browser regression covers first reads, both directions, spacing after a miss, hints and tomorrow’s review. A service worker test confirmed continued guest practice through two offline reloads and reconnection. Independent Chromium review covered 19 scenarios including a simulated account on two clients, separate guests, a single active card and a 12-card queue.
- Signed Android code 20 and checked the bundled app, canonical link, download bytes and production guest walkthrough. Physical phone behavior and live Google account sync remain unverified. Next verify GitHub Pages, published guest practice and the live installer.

## 3.9 · Five active verses and mixed reviews

- Verified the preceding release on Pages. Pip now recommends five active passages, excludes Review, and allows adding anyway. Existing queues stay intact.
- Practice schedules up to two oldest due reviews per round. Five learning turns place reviews after turns two and four. Six active passages leave space for one, and seven or more stay learning-only. Later defers mixed reviews for this session today. The Review tab stays available.
- Fixed a saved-position issue found in independent review. Verified Later and Review now both resume the correct next card across reloads. Mixed successes earn Review credit and preserve mastery. Almost and misses go back into Practice.
- Passed 113 automated tests and 12 independent Chromium checks. Verified five mobile layouts, the warning and override, daily credit, reloads, future due dates, offline guest practice, signed Android code 21 and bundled sharing. Physical phones and live account sync remain unverified. Next check Pages, live practice and the installer.
- GitHub Pages run 51507399305 passed. Live guest checks verified Pip’s fifth/sixth boundary, override, cancellation, both mixed review slots, reward and daily credit, Later after reload, the share link and identical signed APK bytes. Isolated the previous test’s Later choice before starting the mixed fixture and passed the complete recall suite against the extracted Android files.

## 3.10 · Visible verse removal

- Added a labeled Remove action under the current Practice or Review card and on each My verses entry. Confirmation defaults to Cancel. During a reference quiz the confirmation hides the reference until reveal.
- Confirming removal of an unfinished starter ends the introductory restriction so the user can still choose passages. Removing a card clears its practice history and any pending review slot, preserving earned mastery, fruit, village progress, streaks and free catalog re-adds. Personal verse text must be entered again.
- Passed 113 automated tests. Independent mobile Chromium checks covered cancelling, starter and custom removal, bookmarks, Review, mixed review, empty library, free re-add and hidden answers. Verified the controls at seven widths and the removal flow in production assets and extracted signed Android code 22. Physical phones and signed-in sync remain untested. Next check live Pages, guest removal and the installer.

## 3.11 · Pip’s vineyard walkthrough

- Verified the prior Pages release, live removal and signed download. Replaced the generic welcome with two short screens. Pip explains John 15, gives a daily example of love as fruit and shows how to read, practice, recall and earn fruit. Back revisits the first screen without replaying the entrance.
- Rewrote Review, My verses, Discover, Village, Upgrades and the daily checklist. Adapted advice to the starter lock, first card, available reviews, empty library, farm upgrades and today's harvest. The five-verse reminder now explains how queue length affects repetition.
- Revised tips appear once per local profile. Existing Skip all tips choices remain in force. Settings replay restarts the tips. Added compact portrait and landscape layouts and checked 64 layout combinations. Independent Chromium review covered navigation, keyboard dismissal, reduced motion, returning profiles, skip, replay and contextual messages.
- Passed 113 automated tests and both web and extracted Android tutorial checks. Verified signed installer code 23, share link and local download. Physical phones and signed-in sync remain untested. Next check Pages, live tutorial and download.

## 3.12 · Pip’s animated greeting

- Verified the 3.11 live walkthrough and download. Changed only the welcome animation and layout, keeping existing copy while the proposed tutorial script awaits approval.
- Pip bounds in from the right, settles onto the ground, lifts a foreleg and waves twice with a head tilt and ear movement. The caption opens after the hoof returns at 1.98 seconds. An early tap reveals the first page without advancing it. Reduced motion shows the text immediately.
- Compared sampled poses and measured playback on simulated phone viewports. Fixed a temporary landscape text reflow during the transition. Independent review confirmed the revised transition at three landscape widths, motion timing, early tap, replay, Back, Escape and Skip. Other lamb illustrations retained their previous poses. Passed 113 automated tests and verified signed Android code 24. Physical phone frame rates remain unverified. Next check live Pages and download.

## 3.13 · Replay link
- Verified the preceding live release. Opening ?replay=pip shows Pip’s entrance once even after Skip all. The app removes the replay parameter and leaves learning progress intact.
- Passed 113 automated tests, web guest walkthrough, independent reduced and normal motion checks with identical saved progress, and Android code 25 bundle and sharing checks. Next verify the deployed URL and installer.

## 3.14 · Daily pick to Practice
- Verified the preceding live replay release. Added a visible optional Add to Practice button to the daily reading, including during starter practice. Preserved the separate free reading action, cost, ownership, active-queue warning and saved status.
- Kept the same daily pick in the local profile’s recommendation history after adding or marking it read. Completed reading tasks reopen for the rest of the day without another reward.
- Passed 113 automated tests, six independent mobile scenarios, the corrected web and extracted Android checklist walkthroughs, signed code 26, installer and sharing checks. No physical-device or live sign-in tests. Next verify Pages, the live walkthrough and installer.

## 3.15 · Gospel authors and speakers
- Verified the previous live daily reading and download. Reviewed the shared authorship notes across 66 books. Revised 34 book profiles and selected Psalm and Proverbs notes. The Gospel heading now identifies what the question refers to. Luke 15:10 distinguishes Jesus telling the story, the attribution to Luke and the reason for writing to Theophilus. Clarified John 1:16. NIV text is unchanged.
- All 114 tests passed, including coverage of 1,002 passages and a new Luke regression. Independent Chromium checks covered 12 passages at two mobile widths. Verified the signed Android code 27 bundle, Luke 15:10, share link and download locally. Physical phones and independent human theological review remain unverified. Next check live Pages and installer.

## 3.16 · Daily mastery
- Verified 3.15 on Pages and the live installer. The 15-fruit checklist now requires first-time mastery of one new verse. The other two tasks remain. Partial answers, re-learning old verses and Almost retries cannot fill the mastery slot. Preserve previously paid days and direct players with no eligible verse to Discover. Older clients may lose unfinished mastery credit if they save mid-day, so update Android before switching clients.
- All 20 Node test files passed. Independent narrow Chromium checks covered four simulated days. Corrected the completed extra-round label. Production Pages and extracted signed Android code 29 walkthroughs passed including payout, reload, spending, next-day review, sharing and matching download. Physical phones and real cross-device sync untested. Next verify the deployment and live installer.

## 3.17 · Rooted in Scripture
- Verified the previous daily bonus and download live. Applied the approved Option 1 to the first welcome screen and kept Pip’s second screen, animation and replay behavior.
- Passed 114 tests and both production web and extracted Android code 30 guide walkthroughs. Independent simulated Chromium review covered nine sizes. Short screens require vertical scrolling for some buttons. Verified local sharing and download. Physical devices untested. Next verify Pages and replay link.

## 3.18 · Pip at first visits and first mastery
- Verified 3.17 live. Replaced the second welcome screen with a direct start, added in-card cues and six distinct area introductions. First mastery celebrates the passage, actual mastery reward and any simultaneous checklist bonus. Kept existing welcome dismissal, Skip all and saved progress.
- Passed 114 Node tests, production and extracted Android code 31 guide walkthroughs, daily checklist, sharing and download. Independent mobile Chromium tests confirmed six first visits, one celebration across two masteries, reload and Skip all. No physical device or live account tests. Next verify Pages and live download.

## 3.19 · Starting fruit
- Verified 3.18 live. New libraries receive 10 fruit. Existing saves retain their original grant. Merges keep one grant. Older clients still assume 20, so update Android before switching clients.
- Passed 116 tests, 412 px production web and 320 px simulated Android code 32 purchase walkthroughs, daily checklist, sharing and installer checks. Independent guest and mock account tests verified new and legacy balances, spending, reload and merges. Physical phones and live sign-in untested. Next verify live balance and download.

## 3.20 · Original starting balance
- Confirmed 3.19 live before this correction. Restored the original 20-fruit starting amount, including for 3.19 saves, with no duplicate grants. Existing purchases and rewards still count.
- Passed 116 tests, web and extracted Android code 33 purchase and reload checks, sharing and installer verification. Independent Chromium tests on guest and simulated account profiles covered fresh, original and 3.19 saves. No fresh zero reproduced. No physical phone or real account test. Next check Pages and download.

## 3.21 · Rebuilding recall after misses
- Verified 3.20 live. Reproduced four misses followed by a jump from More clues to Name the verse. Restored the regular gaps step between them. Updated feedback and added regression coverage for repeated setbacks and saved turns.
- Passed 116 automated tests, independent 360px mobile walkthrough with reloads, 412px production web and 320px simulated Android code 34 walkthroughs with purchases and spacing. Verified local share link and installer. No physical device or live account test. Next verify live guest recovery and download.

## 3.22 · Settings sharing
- Verified 3.21 live. Added Share Abide below the account section using the existing public link. Kept clipboard and manual copy available in Settings over Village.
- Passed 116 tests and 412px web and 320px simulated Android code 35 walkthroughs. Independent mobile checks covered cancellation, share content and both fallbacks. No physical phone test. Next verify live Settings and download.

## 3.23 · Optional typing
- Verified 3.22 live. Added a per-profile device preference in Settings, off by default. Type missing words, complete references and full verses, check locally, then self-rate. Reworded the negative rating to Not yet. Hints and grading still use the existing schedule.
- Passed 121 tests covering the catalog, punctuation, typo tolerance, exact numbers and other features. Independent 320px Chromium review covered typing, hints, privacy and toggling. Production web and extracted Android code 36 walkthroughs passed, including ratings, review, sharing and installer. Pip replay checks passed. Physical phone keyboards and real account switching untested. Next check live typing and download.

## 3.24 · Fresh-install restore
- Verified 3.23 live. Reproduced a one-card backup returning four cards. Fresh installs now resume the imported queue. Backup and guest-account merges distinguish untouched introduction cards from practiced, custom or bookmarked passages. Guest activity still prompts for import. No retroactive deletion from ambiguous older saves.
- 124 tests passed. Independent Chromium checks exercised fresh guest, simulated account, deleted cards and transfers. Web and extracted Android code 37 walkthroughs passed cancel, restore, repeat merge, replacement, reload and sharing checks. No physical phone or real account test. Next verify live restore and installer.

## 3.25 · Early reference recall
- Verified 3.24 live. New learning cards return with their verse number blank before the regular gap, full reference and recitation turns. Almost and Not yet repeat the number prompt. Prior saves, explicit skip and scheduled reviews retain their existing flow.
- 125 tests passed, signed code 38 and built Pages. Chromium checks covered retries, typed ranges, reload, hidden answers, checklist, removal, guide and a 320×568 mock Android walkthrough. Checked typing and sharing with extracted APK assets and simulated bridge. Physical phones and live Google account tests remain unverified. Next verify Pages, live recall and download.

## 3.26 · Compare typed answers
- Verified 3.25 live. Rebuild typed blanks in context and open the full comparison for differences. Red underlines on both copies show substitutions, spelling slips and misplaced words. Missing words have a blank opposite. Self-rating and matching rules remain unchanged.
- 128 tests passed. Independent 320px Chromium walkthrough verified both colors, placement, escaping, hints and storage. Checked web and extracted signed Android code 39 assets with simulated bridge for typing and sharing. No physical device test. Next verify live typing and installer.

## 3.27 · Three verses at a time
- Verified 3.26 live. Keep the full queue available while automatically rotating three learning passages. Prioritize started cards, replace one slot on manual choice, refill on completion or removal and retry difficult cards sooner. Allow up to two due reviews even with ten learners.
- 132 tests passed. Independent 320px phone simulation with ten learners and a repeat using extracted code 40 APK assets covered mastery, manual swaps, removal, retries, reviews and reloads. Checked checklist, sharing, 360px recall and 320px simulated Android. The removal test initially failed on the price check. Confirmed free re-add in a repeat and verified the test after waiting for the visible search result. No physical device test. Next verify live recall and download.

### Vineyard 1. Create the new village map
New map and 22 destinations. The independent review captured 312 renders each before and after across 26 camera levels. Repositioned the nursery and flower bed after collision review, verified again. All 22 list actions reached on 320px Chromium, tested panning at 320/390. 134 tests passed. Recheck the stonemason at Step 21. Live site remains 3.27.

### Vineyard 2. Audit compatibility and protect existing players
Confirmed origin/main c257b2b, Pages code 40 and isolated branch APK code 41. Clean original build and 132 tests passed. Seven new compatibility fixtures passed and all 23 selections mapped. Reviewer verified six mobile stages, paid first mastery, mixed rotation, imports, cancellation, replacement and reload. Real OAuth and hardware not tested.

### Vineyard 3. Set prices and protect progress
17 purchases total 1,875 fruit. Seven legacy thresholds keep earned sites free. 146 tests passed after updating the exact save fixture, plus ten independent wallet checks. With one new verse per active day and two spent, nursery then press take 3/30 days without bonuses or 1/15 with 20 extra per day. A 100-verse player with no earlier expenses can afford both. Check device conflicts again at Step 23.

### Vineyard 4. Build and animate properties
Previewed staged shop using an isolated all-sites fixture. Verified price, shortage, cancel, purchase, reload, reduced motion and construction reveal at 320px. Paid sites announce plot availability. Real purchases enabled in their respective steps. Background widget fallback tested.

### Vineyard 5. Make the vineyard the center
Trellis and arbor rendered on both formats. Independent 320px purchases reduced 295 to 75. Yield unchanged. Clock, next-day checklist and farm tests passed with synthetic profiles.

### Vineyard 6. Give the cottage a working sign
All six task orders, eight sign combinations, 15-fruit once-only payment and day rollover verified. Reviewer tapped the sign and checked the 320px label and next day reset at 250.

### Vineyard 7. Open the Scholar’s House
148 tests + estate_study on isolated bundle. Gap and reference drafts survived study. Independent 320px review checked 2/3 unlock, 1002 bundled references incl starters and John, Luke, Revelation, Romans. Installed offline check pending 23.

### Vineyard 8. Give Pip a home
148 tests and estate_pip passed. Independent 320px test checked hut at 5, 25 per scarf once, switching, clean guest, merge, motion and reduced motion. Updated preview uses the same lamb.

### Vineyard 9. Create Pip’s scrapbook
152 tests, estate_book and fresh restore passed. Reviewer checked 100 streak histories, 833-byte sample, swipe and 8 veteran photos at 320px. Reserved caption space after an intermittent fast tap in simulation. Physical touch unverified.

### Vineyard 10. Tune recommendations in the Library
156 tests plus estate_shop, estate_library passed. Independent 320px check of 53 filters, search and saved passages, all hidden, pinned reading credit, Reset and duplicate correction.

### Vineyard 11. Refresh at the Stone Well
156 tests, estate_well and independent 320px checks passed including zero, 1, 3 due, rollover and retries. Early recall keeps schedule and pays no review fruit. Graded success retains existing checklist eligibility.

### Vineyard 12. Strengthen hard verses at the forge
158 tests and estate_forge passed. Independent 16384 sequences and narrow browser checks for mixed reviews, ties, removal, reload and exit. Stores scores only, never typed answers.

### Vineyard 13. Personalize the Schoolhouse
160 tests and estate_school passed. Ten learners graduated at every size. Reviewer retained selected card through 3 to 2 to 4, saw 4 vs 11 gaps, preserved typing and highlighted both answers. Hints can uncover a filled gap.

### Vineyard 14. Save future verses in the Nursery
162 tests and estate_nursery passed. Independent 320px exercise covered insufficient funds, duplicate saves, free re-add, warning and daily reading. Simulated failed write kept all five cards and the saved passage, retry succeeded.

### Vineyard 15. Combine passages at the Grape Press
165 tests and estate_press passed. Reviewer tested 256 missing-text combinations, ranges, hidden themes, 2-fruit neighbor addition, Romans 8:38–39 preview and unchanged profile after rehearsal.

### Vineyard 16. Read progress from the Watchtower
167 tests plus estate_tower passed. Independent three-zone fixture verified 15 unique verses, 8 practice dates, best 8, busiest weekday tie, custom and removed passages. 320px chart and reference links passed.

### Vineyard 17. Organize the Scriptorium
169 tests plus estate_script, direct sign taps and separate 320px filter tests passed. Fixed reproduced second click on mobile recenter. Verified range contexts, upcoming, missing, overdue, returning, history, 99 to 100 and legacy grants.

### Vineyard 18. Open Market Square and the Treasury
173 tests, estate_market and separate 320px reconciliation passed. Identical listings and exact reserve-adjusted savings, purchases signed, rejected orders and merges checked. Latest 100 entries retained, older sums folded into opening balance.

### Vineyard 19. Plant trees early
173 tests, 12 plantings, all 36 previews and 78 map/widget combinations checked. Corrected framing. All owned trees render in scene. Early wide widget crops at 1, 3, 5 and 8 can trim peripheral trees to preserve unlocked boundaries. Final crops fit all.

Step 19 follow-up. The zoomed audit found late buildings covering three planting pockets. Moved them, repeated all 75 nonempty crops and added tests/crops.test.js. All centers now fit both widget shapes at every expansion. Plot 11 shares foliage with the nursery.

### Vineyard 20. Bring animals and fishing to the valley
174 tests and estate_animals passed. Checked six habitat views, anchored feet and shore, reduced motion and static exports. Independent test confirmed reading Matthew 4:19 preserved state and voluntary addition charged 2 once. Moved the hut sign clear of its flower pot.

### Vineyard 21. Improve the roads and ring the bell
174 tests, estate_mason, estate_bell, Java reminder clock/DST/deduplication, 320px permissions mock, gate locks and manual wall/bridge crops passed. First stone bridge enters at 30 and is fully visible at 40. Physical OS permission and delivery unverified.

### Vineyard 22. Celebrate and share a vineyard
177 tests and estate_visit passed. Reviewer verified isolated and same-tab visitor transitions, no external calls or writes, invalid fragments rejected, stored names sanitized and static images rendered at 320px. Only public visual buckets and artwork IDs travel with name.

### Vineyard 23. Verify accounts, widgets and performance
3.29 (42) signed. 180 tests, offline rotation through three masteries and Scholar access, merge/replace, independent widget cache, crop and owner checks passed. Mock OAuth on production web and extracted APK assets tested two accounts, guest sign-out, offline replay, stale purchase rejection and widget publication. Physical hardware and private OAuth untested.
Five serial Chromium runs per build at 320/390px × six levels vs c257b2b. Pooled medians ms startup 218→230.5, pan 91.5→96.5, zoom 378.5→407, frame 120→121.5, village visible 560.5→561. Shared CPU exaggerated first results. Reviewed increased SVG nodes (5–6% midgame) and first camera culling. Synchronous open 28→31. Level 3 visible 378→500 despite only 0.5ms extra synchronous work, 50 zoom 372→428.5 and 250 visible 1374→1267. Width-dependent variance remains. Recheck on hardware.

### Vineyard 24 release candidate

Compared estates.js against all guide prices and levels. All 22 locations and the scrapbook passed review. 17 price tags total 1,875 fruit. Independent first launch, first harvest and 250-mastered village tests reconciled the balance and found tiny illustrations, an unstyled Scholar filter and an offscreen Vineyard Find. Fixed all three and rechecked the phone views. Exhausted catalog passed with 1,001 individual verse numbers (ranges use separate mastery entries). No NIV file changes.

21 village browser suites, offline, recall, guide, restore, removal, checklist, typing and five mobile sizes passed during release testing. Signed 3.31 build 44, 180 Node tests and production build passed. Repeated the five affected suites, native asset and Share mocks, offline Scholar and simulated account tests on 44. Physical install, OS widgets, notifications and private OAuth remain unverified. Rollback source and signed pair at c257b2b archived and checked. Use a forward-compatible higher Android build for recovery and retain new-format saves. Awaiting Pages verification.

### Vineyard 24. Audit and release the complete village
Released [c1c25a3](https://github.com/dy2nd/Abide/commit/c1c25a3) via [successful workflow 52217560012](https://github.com/dy2nd/Abide/actions/runs/52217560012). Live https://dy2nd.github.io/Abide/ checked in temporary Chromium profiles. Quick and Settings Share returned the exact canonical URL, metadata 44, browser APK bytes identical to signed 3.31 (SHA-256 1f8e57f843d0619cd83b5278df6f875d7799bc27886ffcca14b9df3cab1bd6ea). Live rotation, saved turns, daily credit, adaptive hints, mixed reviews, recovery, 20 starting fruit, 250 mastery, 22 places, Vineyard Find and Scholar filter sizing passed. No player records used. Physical install, widget refresh, OS notification delivery and real Google login remain device checks. Rollback point c257b2b.

### Abide 3.32 • Vineyard reward paths

Added 13 permanent upgrades, milestone plaques, artwork in all village views and a Practice shortcut. Capacity starts at 2, then 3, 4 and unlimited for 20, 35 and 50 fruit. The two Scripture paths reach 20 each. Upgrades apply to future rewards. Count each new verse number once and retain separate fifth milestones. Existing yields are a floor. The reserve remains 2 fruit. The 100-fruit ceiling applies to these new tiers.

Build 45 passed 192 Node tests. The five mobile layouts passed, and isolated final browser checks covered all tiers and a 643-fruit final balance, offline study, checklist, Village Gate, sharing, restore and mock web-to-Android capacity sync. Independent review exercised 72 prior profiles, confirmed the fix for mixed legacy and capped credit, and rejected future-dated imports without a write. At 320px the reviewer verified 10/10/0, upgrade, reload, then 10/0 on the same day. Real OAuth and physical Android widget refresh remain device checks.

Only Galatians 5:22 of the ten upgrade passages is in the supplied collection. For the other nine, players can use their own existing verses or follow the direct NIV link and paste the text into a prefilled free personal card. No new source text published. Production rollback reference 206fe80. Keep new saves and use a higher compatible Android version for any recovery.

## 3.33 · Three daily quests

Easy takes an unhinted correct answer and the daily reading. Medium retains the previous checklist. Hard takes two new verse numbers, two successful review rounds and the same reading. Early Review counts. Without cards in Review, correct unhinted Practice rounds count. The three automatic payouts are 5, 15 and 25 fruit. The panel opens on the next unfinished goal. The Practice and Review summaries and the cottage sign count finished quests.

Build 46 passed 197 Node tests and the production quests, checklist, recall and offline browser suites. The 320 px guest test earned 45 bonus fruit, retained an 85 balance after reload and reset to zero quests the next day. Independent review exercised 60 action orders, 16 older save combinations, hints, repeated review and reading last. Older saves keep their payouts. Missing historical review counts cannot be reconstructed.

Local verification included matching APK bytes, the shared URL, rendering extracted Android assets, simulated account switching and stale write protection. Physical Android installation and private sign-in remain untested. Check the Pages workflow, public version, APK bytes, sharing, daily rewards and recall after publication.

Publication verified for 6d23779 in GitHub Actions run 52221414583. Public version 46, shared URL and exact signed APK bytes passed. Disposable live guests passed stacked quests, cottage sign, balance after reload and rollover, purchases, adaptive recall and mixed reviews.

## 3.34 · Private testing village

A single verified Google identity was enrolled privately. The read-only owner policy uses auth.uid(). A database role test confirmed the owner could fetch the 250-verse sample, a different authenticated ID saw zero rows and anonymous reads and authenticated writes were not granted. The public repository contains the schema and client, with no enrollment or unlocked sample. Account deletion cascades to enrollment. A new account would require private enrollment again.

The owner enters from Settings after syncing. The app stops the account writer and runs the sample in memory. The banner and Settings both provide an exit through normal startup. Testing uses 100 days, 250 memorized verse numbers, max upgrades and all plots, with 3,459 fruit and open daily quests. A future change to the unlock list may require refreshing the private fixture.

199 Node tests passed. Separate simulated mobile review covered guest, other account, mismatched and revoked authorization, web and Android behavior, ratings, reading, reconnect, widget refresh and exit without account writes or local preference changes. Removed a dead widget button and fixed the temporary custom-verse explanation. Manager verification covered the full map, date rebasing, temporary grading and typing, zero account saves and exit. Physical Android install and personal Google login remain untested. Verify the published bundle, sharing, signed bytes and guest flow after release.

Verified publication of 0126d62 via workflow 52239475402. Guest Settings at the public URL showed no test control and made no sample request. Version 47, exact Android bytes, sharing, recall and recovery passed. The final independent review repeated the isolation checks after the widget and copy fixes.

## 3.35 · Help where you tap

Map details explain what the destination does. Pip introduces it once and can be recalled with the same sheep control in the app bar, menus and map. Skip all still applies. Owner testing tracks introductions in memory separately. The village index separates buildings from scenic landmarks, and 27 shop entries are divided into four collapsible groups. On a crowded overview the large pins no longer cover nearby roofs. The wallet above the map still offers a direct harvest.

The independent simulated owner sweep exercised 38 destinations (22 properties, two homes and 14 scenic stops), checking first visits, repeat suppression, manual help and storage isolation. Direct taps retested the overlapping Sheepfold marker after correction. Nested form drafts and search survived help. The Discover heading was shortened to fit and retested from 320 through 390 px. 201 Node tests passed, including the help catalog and control semantics. Narrow phone tests checked the new button after skipping tips, repeat visits after reload and opening the preview without spending. Physical device behavior and a real private login are outside these simulated checks.

Production build 48 passed all five 320–768 px mobile layouts including the explicit Harvest action, offline recovery, onboarding, 22 phone destinations, masonry, gate preview, shared link and local APK bytes. Three initial browser timeouts passed on repeat with less simultaneous browser load. Verify public Pages, help interactions and download after publication.

Verified 8c0958c deployed by GitHub Actions 52243322516. Live guest passed first and repeat introductions, manual replay after Skip all, preview and search preservation, recall, recovery, hints and daily credit. Both Share paths, public version 48 and exact Android download bytes passed.

## 3.36 · Village framing

Removed the row of fixed Vineyard, Orchards and Market camera targets. Full map, direct building taps, Find a building, keyboard navigation, pan and zoom remain. The vineyard view fits the entire original clearing and adds room above the canopy where land allows. Reward tier purchases no longer trigger a vineyard close-up. Physical upgrades can still show their actual location.

The opening view, full-map return and Home key passed at 0, 3, 15, 45, 100 and 250 verses. A reviewer checked the 320, 393 and 768 px layouts, the fully upgraded map, direct Market navigation, and the camera after purchases. On the final 320 px shot the arbor clears the top by 16 px and Pip clears the bottom by 30 px. All 201 Node tests, animation culling and navigation to the 22 buildings passed. Tests used isolated browser profiles and synthetic progress.

Build 49 passed the six camera checks using extracted APK assets, daily checklist and cottage purchases, thirteen reward upgrades, final balance and reload. Verify the public map, sharing and APK bytes after publication. Physical installation is untested.

Verified 9766eb7 deployed in run 52244271362. The original public site passed all six village stages, zoom and reset, recall and recovery. Public version 49, sharing and signed download bytes matched.

## 3.37 · Village movement

Acceptance checks cover a fully grown village at phone width, pinch and drag through the zoom range, touch cancellation, sharp and aligned layers on release, manual pause, reduced motion, visibility, building taps and unchanged guest data. No save format or economy changes.

The input worker batched pointer moves, cached gesture geometry and deferred marker measurements. The interactive map now separates walkers from the background, moves buffered layers during gestures and suspends tiny distant movements. The still widget keeps a single SVG. Manager inspected the changes and compared 30 frame intervals per case on a synthetic 250-verse, 100-day village in 390 px headless Chromium with motion enabled. Mean frame interval in ms went from 764 to 118 during a two-pointer pinch, 147 to 66 at rest and 112 to 62 after zooming. These are individual lab runs affected by host load, not device frame rates.

Independent mobile Chromium review passed repeated touch zoom to 20× and back, crossing buffer edges, panning, cancellation, alignment, buttons, manual pause and automatic resume, reduced motion, marker drag, tower taps and unchanged guest saves. Temporary softness during motion clears on release. Added touch regression coverage to tests/estate_motion.py. All 201 Node tests passed. Physical Samsung smoothness remains unmeasured.

Signed build 50 passed six camera stages on extracted app assets. Production motion regression, all 22 destinations at 320 px, checklist, one-time rewards, map purchase, next-day review, offline reload, sharing and APK byte checks passed. Next verify Actions and the original public link.

Verified 09e0f48 deployed by Actions run 52245506698. Public build 50 passed the mobile touch and animation regression, guest checklist, purchase, next-day review, recall, recovery and sharing checks. The public APK matched the signed build byte for byte. Next compare real-device frame pacing on a Samsung when available.

## 3.38 · Shared village artwork

Acceptance requires faster gesture rendering on the same simulated fully grown village, sharp original artwork at rest, visible motion, unchanged tap targets and progress, and working offline assets. The input worker grouped the gesture surface and avoided redundant viewBox updates. Timing that change alone was flat. Profiling isolated the repeated foliage. The interactive map now shares self-contained vector artwork for each tree species, field crop and flower cluster. The browser can reuse each image at the current scale. Markers, buildings and residents stay interactive. Standalone artwork and widgets retain inline paths. No changes to player data.

Independent review caught missing red poppies in the flower image. Reproduced the missing dependency with a new test, embedded the poppy and verified all 12 vector images offline. At 3× the corrected flower and field comparison averaged under 0.002/255 absolute RGB difference, and the tree sheet averaged 0.015/255. Adjusted all eight crown bounds to preserve latest-tree marker placement. Manager inspected the diffs, tree sheet, vineyard and full map. All 202 Node tests passed.

Mean frame intervals, 30 frames each in headless Chromium at 390 px with 250 verses and 100 days, 3.37 vs production 3.38, measured in this session. Pinch 112 to 50 ms, animated overview 72 to 40 ms, zoomed animation 60 to 27 ms. This does not guarantee 30 fps or predict physical Samsung timings. Independent screenshots averaged 0.434/255 difference at full view and at most 0.020/255 after zoom. Touch checks passed to 20×, including cancellation, building hits, pause, and unchanged guest saves.

Signed Android 51 passed six map stages using the extracted package. Production checks passed motion, 22 destinations, sharing and download bytes, rewards, purchase, next-day recall and offline reload. Next check Actions, live gestures and public Android download.

Verified 562faa7 deployed by Actions 52248042381. Live guest checks passed decoding all 12 vector images, pinch, pause and resume, recall, saved turns, rewards, purchase, next-day review and sharing. Version 51 download bytes matched the signed installer. Physical Samsung timing is the remaining device check.

## 3.39 · First movement and release

The input worker removed the restart timer, paused movement on confirmed drag and stopped pausing the clocks for single-step zoom buttons. The manager compared an additional bitmap preview against using the existing vector layers. The bitmap cost extra memory and did not consistently help. The shipped choice prepares the bounded scene with will-change and reuses the full surface for the first 4×. Touch scrolling stays stable on the artwork. A separate zoomed-in pan surface routes taps to the underlying shapes. Gesture frames take priority over the interruptible final detail pass. Release resumes motion synchronously when allowed, with the user's pause, reduced motion and visibility settings intact.

Acceptance includes checking release inside the pointer event itself, aligned layers after settling, interrupted gestures and unchanged progress. The 390 px Chromium timing harness uses synthetic input on a 250-verse, 100-day map. Time from first pinch movement through the frame callback after the transform is a scheduling proxy, not touch-to-display latency. The previous three runs were 294–400 ms. Across ten consecutive zoom reversals with this candidate, nine took 46–63 ms, one 199 ms, and the animation clocks resumed within about 1 ms. The next callback after returning to full map took 2–16 ms. Occasional slow frames remain and no physical phone timing is implied.

Independent tests passed eight rapid reversals, cancellation, lost pointer capture, both motion preferences, zoom to 20×, vertical page scrolling, vertical panning and a cottage tap through the touch surface. Saves stayed unchanged. After release the mean absolute RGB difference was at most 0.299/255 versus 3.38, without visible shifting. The production continuous pinch test averaged 34 ms (median 32, p90 39) vs previous 50 ms, near the 33 ms target. A separate candidate run with competing browsers averaged 43 ms. All 202 Node tests passed, plus build 52 extracted assets at six stages, release-event motion, 22 destinations, offline, checklist, rewards, purchases and share link/installer checks. Next verify the original site and Android version on Pages.

Verified public f75a33e via Actions 52250395068. GitHub connector published the exact tested tree (local 4e03f8d) when CLI authentication expired. Live version 52 passed release-event motion, share and signed download bytes, checklist, purchase, review, recall and saved-turn checks. Next measure on a physical Samsung. Refresh local Git credentials and reconcile identical trees before the next CLI push.

## 3.40 • Upgrade passages and map clarity

The original plaque test allowed manual entry. An independent audit found nine of ten required passages missing, including Isaiah 5:2. Added those nine with context, keeping previous IDs and starter IDs intact. The catalog test now checks every tier against the built-in text and notes. The phone test requires a direct add from Pruning tools and the verse reward path, checks the saved words, opens context and exercises all 13 purchases.

A separate worker revised building purposes. Reviewed the resulting Find list, Vineyard, Library, Farm and Isaiah screens. The reviewer verified all ten direct adds and reloads at 320×568, saved single verses and longer passages, starter and balance gates, cancellation and all 22 property prompts. Production build and 202 Node checks passed. Extracted Android assets passed viewport framing at 0, 3, 15, 45, 100 and 250 verses. Physical Samsung testing and NIV redistribution licensing remain open. Existing estate prices unchanged.

Both the production web bundle and the signed Android asset bundle passed tests/reward_paths.py, including saved return, 13 purchases and balance persistence. Next verify the published link and signed download.

Published a71c116 via Actions 52251827921. Live version 53 passed Isaiah and Psalm direct learning, upgrades, reload, recall, mixed reviews, six vineyard views and Share. The live download matched the signed APK byte for byte. An obsolete external motion test compared layers during the temporary zoom transform. The current repository test verified animation immediately on release and matching layers after redraw on Pages. Local production checks also passed Pip, all 22 places, daily checklist and offline reload. Next device check is a physical Android upgrade with existing progress.

## 3.41 • Personal scrapbook and direct visits

Reproduced identical widget framing and generic first-verse text, along with a second tap to enter buildings. The map worker separated entering a building from finding it. The manager checked routing, purchases and event handling and implemented separate photo framing, saved references, personal milestones and the Great Hall reference. New photos capture canonical verse numbers only. Historic references use saved order and are labeled as on record. Old saves without reliable chronology cannot establish an exact original order. Sharing still uses only the public scene.

Independent mobile review verified 11 distinct images, two home variants, nine direct menu visits, unchanged saved data, and correct earlier dated references on merge. Fixed clipped controls and retested three long book names at 320×568. Node suite passed 204 checks and the production build succeeded. Pending deployment and live download checks. Physical Android testing remains separate.

Signed package assets and production Pages bundle passed direct tap and eleven-photo tests. A first web run missed a coordinate after a drag. The test now centers instantly before measuring the target. Rechecked direct purchases, unchanged camera and fruit, owned homes, visiting, gestures and zoom.

Published 6069168 via Actions 52253122294. Confirmed live version 54, Share and byte-identical APK, recall, daily rewards, 11 distinct scrapbook images, gestures and direct building menus. Repeating the raw drag followed by an immediate touchscreen Full map command occasionally produced no browser click, sending the next simulated tap to x=504 on a 320px viewport. The regression test now clicks Full map and waits for overview before calculating touch coordinates. Two live passes succeeded. Ordinary touch Full map passed separate mobile checks. Physical Android confirmation after rapid drags remains open. Offline reload, visit privacy, Pip help, map access and checklist passed locally.

## Village feedback awaiting recovery

The owner reported roughly eight queued requests. Five screens are identifiable. The count of screens does not establish the number of requests. The descriptions below record what was visible in 3.41. Keep the requested changes open until their substance is known. Do not treat proposed features as approved.

- [x] Honey farm — replaced with the free Basket workshop on the same plot.
- [x] Hilltop chapel — read a verse and pray through it inside the chapel.
- [x] Lakeside inn — Pip mentions the balcony and the free unlock at 30 verses.
- [x] Lower vineyard — Pip explains the shared harvest and the hint-free practice requirement.
- [x] Pip’s Hut — red, sage and blue scarf controls, selected blue scarf, scrapbook and tip replay.
- [ ] Other queued feedback — original text and remaining subjects unavailable.

Preserve the existing one-tap menu requirement. The older plan deferred new functions for the inn, chapel and honey farm. Check for updated directions before changing those mechanics.

## Pip’s Hut assignment recovered

The owner confirmed the scrapbook should come first and stay free. Give clothing a separate area, expand the selection and charge fruit for every garment. Remove combined tip replay from the hut. Verify on small phones, check pricing, saved ownership, restore and the paired web and Android builds. Other requests, including those without screenshots, remain open.

## Lower vineyard assignment recovered

Remove the practice requirement from the shared daily harvest and its instructions. Verify first-day collection, duplicate protection, upgrade yield and next-day availability.

## 3.42 • Pip’s Hut and free collection

Kept property prices and yield upgrades unchanged. No practice, fruit or verse is required to collect the daily crop. All vineyard plots share the same claim. Legacy qualification flags remain readable, and a free harvest never counts as a correct answer. Clothing uses the village wallet and its 2-fruit reserve. The scrapbook is first and free, followed by a separate wardrobe with preview, confirmation, permanent ownership and free rewear. Pip starts in natural fleece. The red scarf was previously a default, never a paid purchase. Existing blue and sage purchases remain owned.

Independent review covered small screens, restored purchases, insufficient funds, all six garments and free collection on fresh and restored profiles. Fixed a squashed Polaroid, wrong help on clothing previews and a widget export that included a stylesheet. Static outfits now use SVG attributes. All 206 Node tests and production build passed. Physical Android install and launcher testing remain open.

Verified free starter and lower-vineyard claims, shared timer after reload, no false quest credit, free scrapbook, six paid outfits and saved selection on the web build and extracted signed Android assets. Next check Pages and APK parity.

Published 6dd10cd via Actions 52339070479. Live 3.42 (56) passed first-day and Lower vineyard harvest, reload, no quest credit, free album, six outfits, rewear, recall and Share. Public APK matched signed bytes. Separate production checks passed the checklist, all 22 locations, direct taps, navigation, Pip help, scrapbook, visit privacy, motion and offline use. Next device check is a physical Android update and widget.

## Lakeside inn feedback recovered

Remove prompts to zoom, find or spot scenery across all property introductions and help. Verify the inn at 30 verses, both text styles and legitimate map controls.

## 3.43 • Scenic landmarks

The copy worker replaced visual search tasks with descriptions and milestone text at nine free landmarks. The manager checked all property tips, removed similar prompts from the crowded map and final scrapbook memory, and preserved map controls, harvest and purchases. No new property functions or player data changes. Independent 320×568 review verified all nine scenic messages and no clipping. The inn is locked at 29, opens at 30, and displays the same description and bold green sentence on first visit and manual help. Signed Android assets passed the inn test. Production build and all 207 Node checks passed. Next verify the live inn and download. Physical Android remains untested.

Published 762b8c2 via Actions 52339788887. Corrected the phone test to expand Scenic landmarks instead of Find a building. Final checks passed on the production bundle, extracted Android assets and live app at 29 and 30 verses. Verified live Share, APK byte parity, recall and reviews. Mobile property access, motion, checklist and offline checks also passed.

## Hilltop chapel feedback recovered

Replace the tip-only experience with a working verse and prayer screen. Keep it simple. Verify at 249 and 250 verses, with saved favorites and without any saved cards.

3.44 (58). The routing worker connected the roof and building list. I added the reading and prayer screens and inspected the routing changes. Bookmarks come first, with eight themed readings and a search of saved verses. A short prayer starter leads to a personal response. Amen closes the chapel. No prayer is stored.

Independent review verified the 249 and 250 threshold, first visit and repeat help, no results, a custom bookmark, and a themed prayer on simulated 320 × 568 Chromium. My checks covered a long saved passage, both entry routes and unchanged guest data in the production bundle and extracted signed Android assets. All 207 unit tests passed. Short screens may require scrolling. Physical Android testing remains open. Next verify Pages, sharing and the live package.

Published 536c154 via Actions 52341041037. Live mobile simulation passed the chapel threshold, roof tap, selection, prayer, long bookmark and guest data checks. Verified version 58, canonical sharing and matching download bytes. Live recall and mixed reviews passed. Local map gestures, motion, Pip help, property access, checklist and offline checks passed. Physical phone testing remains open.

## Orchard landmark replacement

Replace the Honey Farm in place. Design choice: adapt the deferred weaving idea into a basket workshop for the orange harvest, distinct from the cloth weaver. Check 59 and 60 verses, illustration, focus and contextual help.

3.45 (59). Art worker replaced hives with a blue-roof workshop, willow bundles and baskets of oranges. Independent reviewer reproduced the original and verified the replacement by roof tap and through the index at 360 × 740. I inspected the art, code and 320 × 568 layout. Tests cover the free 60-verse threshold, locked at 59, first and manual Pip help, unchanged guest progress and map navigation on production web and extracted signed Android assets. All 207 unit checks passed. Next verify the live release. Physical Android testing remains open.

Published 4a2a45f via Actions 52341895438. Live guest tests passed for both scenic landmarks, Pip, progress and navigation. Verified version 59 and matching APK bytes, canonical sharing, live recall and reviews. Local map motion, property access, checklist and offline tests passed. No physical phone test.

## Completed purchases

Check the Chicken Coop, Sheepfold, fishing, stonework, shop and farm across partial and full ownership. Show the base habitat and its upgrade separately. Verify narrow screens, fully unlocked testing data and paid ownership without repeat charges.

3.46 (60). Worker added checked habitat and Stonemason rows. I inspected those changes, marked owned shop items and built homes, and exposed individual installed farm tools and tiers. The next upgrade remains first. I verified narrow layouts, purchases, all 13 tiers, balance after reload and scripture links. Independent reviewer reproduced the single caption and checked synthetic fully unlocked sampleProgress and partial purchases at 320 and 340px. Reopening did not charge fruit. All 207 unit tests and the extracted signed Android habitat test passed. Next verify live Pages and package. No private account or physical device test.

Published a45fa15 via Actions 52361019765. Live tests passed for habitat purchases, all farm paths, installed plaques, final balance, reload, recall and reviews. Verified share URL and signed Android download bytes for code 60. Production map gestures, Pip help, stonework, daily checklist and offline tests passed.

## Immediate recall

Show a short, ungraded recall card for the verse just seen, including the introductory Got it. Continue without revealing, or check the full answer. Respect typing mode and skip when the card finishes in Review. Check one saved rating, no extra rewards and uninterrupted next turns.

3.47 (61). UI worker built One more time, test worker adapted existing journeys, and I connected the card after the saved turn and added tests/repeat.py. I verified reveal, hide, Continue, typed feedback, unchanged saves, rotation and bypass after mastery on web and extracted Android assets. Tightened the short-screen layout to fit the practice feedback at 320 × 568. Independent review reproduced the old immediate switch and verified missed reviews, long passages and no hidden answers in the new card. All 207 unit tests passed. Next verify live release and regression tests. No physical device used.

Published b33c74b via Actions 53248732645. Live mobile simulation passed first read, all three grades, ungraded oral and typed recall, mastery bypass, saved rotation, mixed reviews and rewards. Canonical sharing and APK bytes matched version 61. Local guide, typing, removal, daily quests, checklist, Forge, Well and offline tests passed. Physical phone testing remains open.

## Daily context reading

Keep the other quest tasks and payouts. Count opening the context itself across entry points. Verify one, two, three distinct picks, no credit on plain reading, stable after adding, accessible links, migration, merge and midnight.

3.48 (62). Wallet worker implemented distinct reference counts, backup validation, merge and protection for old earnings. Journey worker covered daily flows. I updated context, checklist, Pip and recommendation handling, inspected changes and tested the short phone layout. Independent reviewer reproduced the old single tap paying 45 and verified all three thresholds, duplicate and unrelated passage exclusion, Practice links, optional add, midnight and migrated earnings. Fixed return scroll and the label for legacy credit, then verified both again. All 209 unit tests and the extracted signed Android quest test passed. Next verify live release. Physical Android and private account testing remain open.

Published 97a417c via Actions 53249537582. Live mobile checks passed for all three thresholds, once-only bonuses, Practice links, reload, midnight and mixed reviews. Updated the map test which expected the removed single-pick dialog. Both mill and cottage now verified with three context links locally and live. Verified signed download bytes, version 62 and sharing. Local hidden themes, checklist, Pip and offline checks passed.

## Find app updates

Only a positive startup check previously exposed Update Abide, and an already open Settings sheet missed late notifications. Verify the permanent check and live status, retry, package and the web download.

3.49 (63). Native worker added foreground checks sharing the fixed startup request. I added version and status in normal and testing Settings plus browser refresh, reviewed the bridge changes and inspected the 320 × 568 layout. Independent review reproduced the missed late notice, then verified current, failed, retry and available signals without duplicate buttons. Packaged assets with a simulated native bridge passed, including download failure and unchanged guest storage. All 209 unit tests passed. Testing mode covered by inspection. Next verify live release. Physical Android installation remains untested.

Published ef2a5a0 via Actions 53250106849. Live web settings identified 3.49 as current with unchanged local storage. Verified code 63, exact signed download bytes, canonical sharing, recall and reviews. Local offline and guide checks also passed.

## Building unlock time

Check paid and milestone buildings after the old 2.3 second cutoff. Keep the final picture and name until dismissal. Test normal and reduced motion, click, keyboard, and unrelated messages.

3.50 (64). Worker replaced the timed illustration with a persistent, accessible panel and static fallback. I connected dismissal and queued reveals, held Practice announcements on building unlocks, and reviewed the narrow-screen output. Independent reviewer reproduced the old disappearance and verified motion, paused, reduced motion, Pip, click, zoom and Escape. Updated learning journeys to acknowledge the notice before continuing after a checklist test tried to tap underneath it. Tests waited beyond both former cutoffs, advanced two unlocks and verified unchanged spending in preview and extracted Android assets. All 209 unit tests passed. Next verify Pages and download. Physical Android testing remains open.

Published 81930b7 via Actions 53250730722. Verified live timed waits, paid and earned reveals, Next, Got it, Escape, unchanged spending, recall and mixed reviews. Version 64 download bytes and canonical sharing matched. Local map, village purchases, Pip, daily quests, checklist and offline tests passed.

## First read through context

Check the two choices, bottom action and existing One more time flow on phones. Protect custom cards without notes, quest credit and saved turns.

3.51 (65) ready for publication. introstyle handled the two mobile controls and introtests adapted browser journeys. I moved advancement into first-read context, inspected the diff and phone captures, and verified on production web and extracted signed APK assets. Independent introreview reproduced the old behavior then passed 320×568 dismissal, repeat, skip, library and daily credit. My tests/first_read.py also covers Psalm 1:3 and the reflection fallback for imported labels. All 209 unit tests, build, signing, share, repeat and typing passed. Next verify live delivery and remaining browser journeys. No physical handset tested.

Published 02a20a4 via Actions 53251390857. Verified live version 65, canonical share, matching APK bytes, isolated first reads including Psalm 1:3 and an imported label, dismiss, repeat, skip, library, adaptive recall and mixed review. Local checklist, guide, removal, quests and offline passed. Physical Android installation remains untested. Next check the reading flow on a handset after update.

## Building names and Olive mill recommendations

The mill used the quest checklist and daily adds used normal catalog pricing. Verify distinct headers, three free daily picks, ordinary paid verses, context credit and saved cards. names handles titles, dailyreview checks independently.

3.52 (67). names checked 38 map entries and 26 menu headings at 320px. I inspected title routing, phone screenshots and the release diff. dailyreview independently verified seven real roof taps and reproduced an overnight price change. Fixed stale free buttons in Discover and personal entry, protected upgrade quotes and retested both overnight cases independently. tests/mill.py passed on mobile production and extracted signed APK assets, including quest credit, day rollover, reload, the three free picks and a 2-fruit non-pick. All 209 unit tests, production build, signing and share checks passed. The first checklist run overlapped a rebuild and lost its CSS file. Rerunning on final assets. Next verify public delivery. No physical Android device tested.

Published fb27818 via Actions 53252242926. Live guest tests passed mill, quest credit, pricing, persisted ownership, day rollover, stale quotes and recall. Verified share, version 67 and signed APK bytes. Final checklist, roof taps, Pip help, first read, quests, removal and offline passed. One parallel local run failed when checking the first search result after rollover. The live run and APK passed. Tightened the regression to target the exact verse and verified the production bundle again. Physical Android testing remains open.

## Shorter purchase messages

Building previews and Pip repeated the two-fruit reserve. Remove the reminder and check prices and spending limits independently. copy handles wording and copyreview verifies.

3.53 (68). Inspected copy’s eight UI files and verified no changes to prices, balance checks or ownership. copyreview independently checked removed text, shortfalls, accessible explanations and the 60-fruit Library debit on a 320px simulated phone. Manager verified all 209 unit tests, build and signed APK asset purchase, cancellation and reload. Listed properties total 1,875 plus 120 for the two cottages. Next check delivery and remaining journeys. No physical Android test.

Published 6025505 via Actions 53252736994. Verified live Library pricing, disabled explanation, cancellation and reload, recall, review, download bytes and canonical share. Shop, Market Square, Treasury, Pip, wardrobe, rewards, map taps and Olive mill passed in isolated browsers. Physical Android installation remains untested.

## Recommendations directly below Practice

The five-card screen inserted a list and rotation instructions before the recommendations. practiceui handles the view, practicetests updates interactions and practicereview checks independently. Verify all five passages remain accessible, recommendations follow the card and Review still shows its list.

3.54 (69). I inspected the rendering and journey changes, phone captures and new regression test. Independent review reproduced the original interruption and verified 4 / 5 with the recommendation section immediately after the fruit counter, all three picks, shuffle and Review. tests/practice_layout.py passed on the production browser and extracted signed APK assets at 320, 390 and 1280px, with all seven saved cards retained. 209 unit checks passed. Next verify deployment, recall and remaining journeys. No physical Android device tested.

Published ae8c40d via Actions 53253189594. Verified live five-card layout, Review, focus rotation, saved turns, mixed reviews, sharing and Android bytes. Typing, repeat, checklist and mill passed. Updated an outdated Discover sentence assertion in the Pip test and confirmed the full guide run passed. Physical Android installation remains untested.
