# Abide delivery checklist

Work in order. An open item can contain implemented pieces awaiting verification. See PROGRESS.md for test scope and blockers. Preserve all existing REQUIREMENTS.md checks.

## 1 · Accounts and progress
- [x] Inspect Google settings, callbacks, account separation, session expiry, guest migration and sign-out. Test with isolated identities.
- [x] Keep signed-in changes through connectivity loss, retry automatically, guard against stale revisions and explain how to recover.
- [x] Check practice dates around midnight, time zones, daylight saving, leap years and multiple years of weekly rest.
- [x] Strengthen backup and restore. Test legacy and malformed data, duplicates, updates and preservation of earned rewards.

## 2 · Android village widget
- [x] Inspect square, wide and intermediate aspect ratios. Check detail, sizing, resizing, and opening the village.
- [x] Check account switching and delayed jobs, offline cache, web-to-widget updates, refresh frequency and redundant background work.
- [x] Evaluate emulator support, installed upgrades and free distribution. Record actual launcher tests separately.

## 3 · Village
- [x] Inspect each stage at phone size. Check sightlines, architecture, crops, fruit, trees, shadows and contrast.
- [x] Improve building variety, villagers, clothing, movement, activities, ambient animation and companion personality. Respect reduced motion.
- [x] Check unlock celebrations, gradual expansion, planting visibility, 100-day grove progression and rendering costs on small phones.

## 4 · Memorization
- [x] Prioritize due reviews with increasing intervals. Keep voluntary early review and demotion on a miss.
- [x] Prioritize missed cards without starving others. Balance recall directions, completion feedback, queue transitions and empty states.
- [x] Verify custom rewards, guided learning and independent recall in both directions, long passages, streak and mastery milestones, optional five-card reminder and mixed due reviews and personal recommendations.

## 5 · Scripture and discovery
- [x] Recheck 1,000 explanations, attribution, historical support, reading links and topic fit across all 52 topics. Correct findings and flag uncertainties.
- [x] Improve partial references, spelling tolerance, remembered phrases, scrolling and recommendation diversity.
- [x] Research NIV licensing and summarize next steps. No rights agreements or outbound requests.

## 6 · Engagement
- [x] Optional Android reminders with time choice, gentle wording, suppression after practice, permission handling, cancellation and reboot handling.
- [x] Evaluate free web push. Explain the rest day, celebrate milestones, show the next unlock and highlight the latest visible planting.

## 7 · Mobile and release quality
- [x] Check navigation, onboarding, touch targets, type, screen reader labels, settings, animations, narrow and large screens.
- [x] Check loading, offline cache, package size and responsiveness. Improve share previews and installation guidance on Android and iPhone.
- [x] Check web updates and signed Android upgrades, one-link sharing, automated regressions and documentation.

## 8 · Independent audit
- [x] Exercise each phase in a clean production build and with legacy progress. Return findings for correction and retest.

## 9 · Release
- [x] Match web and APK, verify signing identity, tests, GitHub Actions, live app, shared URL, update metadata and downloaded bytes. Document remaining external checks.

Deferred by owner preference or pending a new decision — partners, shared streaks, visiting other villages, audio, native iPhone widget and mascot naming. No forced limits or app blocking.


## External acceptance still open

Checked items above refer to development and isolated verification. The following are separate release conditions.
- [ ] A2, A3, W3. Google provider and real browser-to-phone authentication, sync and calendar tests.
- [ ] W2, W3, D2. Physical install over 2.2, real launcher behavior, notification permission and delivery, actual background and battery behavior.
- [ ] L6. Written rights for the NIV collection and distribution modes. See [external checks](docs/Release-notes.md).
- [ ] Human editorial verification if required. The factual audit is a combination of automated checks and selective source comparisons.
