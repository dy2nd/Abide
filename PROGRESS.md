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
