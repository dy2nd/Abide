# Vineyard rebuild

[Approved plan](https://docs.google.com/document/d/1KXSBNCLTL7GR92SdssCcXsFTMkPbya1j_VEqcl2oHSU/edit)

Work on vineyard-rebuild, starting at c257b2b. Check off only independently reviewed changes. Preserve original live app until release checks pass.

## 1. Create the new village map

- [x] Capture every expansion before and after construction. Compare empty, partially built and fully owned maps at 320 and 390 px plus square and wide widget crops. Check for overlapping roofs, disconnected paths, clipped shadows and blocked taps. Verify panning back to the original vines.

## 2. Audit compatibility and protect existing players

- [x] Demonstrate three rotating learners in a queue of ten, an interleaved review, a first mastery payment and recovery from a saved backup. Record pre-existing failures separately. Leave the live app unchanged.

## 3. Set prices and protect progress

- [x] Simulate insufficient funds, rapid double taps, offline reload, existing purchases, merge, replacement and two users on one phone. Verify no lost items, duplicated payouts, surprise charges or negative balances. Report time to first purchase and to the grape press under each scenario.

## 4. Build and animate properties

- [x] Verify purchase, cancel, insufficient fruit, reload mid-animation and first visit after a multi-verse unlock. A tap after dragging must never buy. Support keyboard focus, screen readers and 44 px touch targets or an equivalent list action. Keep all unfinished features hidden.

## 5. Make the vineyard the center

- [x] Verify one collection per local practice day including midnight, daylight saving changes and offline reload. Confirm each existing productive upgrade adds exactly one daily fruit. Check that decorative upgrades leave yield, verse cost and qualification untouched.

## 6. Give the cottage a working sign

- [x] Test every completion order, a day with no due reviews, a previously mastered verse, repeated visits and rollover. Verify a single 15-fruit bonus and immediate sign updates following sync. At distant zoom, use a simple completion badge.

## 7. Open the Scholar’s House

- [x] Check every catalog entry and the three starters for working lookups. Manually inspect John, Luke, Revelation and Romans 8:38–39. Verify readable long passages, offline access to bundled material and returning to the same card without losing a typed draft or revealing an answer.

## 8. Give Pip a home

- [x] Verify all three colors, one charge per new color, persistence across reload and backup, reduced motion and correct guest separation. Check that Pip’s wave finishes before new greeting text appears when motion is enabled.

## 9. Create Pip’s scrapbook

- [x] Verify a fresh player, multiple thresholds crossed together, a veteran import and tied streaks. Reopening, syncing or merging cannot duplicate a milestone. Changing the live vineyard must leave previous photos intact. Check storage growth and small-screen legibility.

## 10. Tune recommendations in the Library

- [x] Verify all current topics, all hidden, one eligible passage, duplicates, pinned recommendations, offline use and two profiles. Confirm hiding a topic never deletes saved cards or blocks ordinary search.

## 11. Refresh at the Stone Well

- [x] Test zero, one and many due reviews, early review, missed review, reload and day changes. Confirm no extra credit for an early look. The well and Review tab must agree on the next date and current count.

## 12. Strengthen hard verses at the forge

- [x] Test repeated misses, ties, a mixed review, removal and exit halfway through. Older profiles start with no fabricated failures. A short hammer-and-spark animation must never obstruct reading.

## 13. Personalize the Schoolhouse

- [x] Run a ten-card queue at every group size. Verify a miss returns sooner, no card starves, and every card can graduate. Test resizing mid-session, hints, punctuation tolerance, red differences on both answers and reload with old three-card saves.

## 14. Save future verses in the Nursery

- [x] Test duplicate saves, a canceled warning, insufficient fruit, a passage already owned, external additions, import and offline restart. Verify no queue change, mastery credit or purchase occurs at save time.

## 15. Combine passages at the Grape Press

- [x] Check Romans 8:38–39 when stored together and separately, overlapping ranges, missing text, chapter boundaries and a learner with no matches. Do not duplicate words, manufacture missing text, charge twice or inflate village growth.

## 16. Read progress from the Watchtower

- [x] Compare totals with a known fixture containing overlapping ranges, a removed verse, custom text and a week of mixed practice. Check empty history, ties, color-independent labels and reading the chart without swiping sideways.

## 17. Organize the Scriptorium

- [x] Verify today, tomorrow, later, overdue, missing dates and formerly learned passages. Tapping a row must show the correct context or review. Check a passage spanning two verse numbers and ensure opening a record never changes progress.

## 18. Open Market Square and the Treasury

- [x] Reconcile every total with the wallet, including imports, milestone rewards, a free re-add and a rejected purchase. The savings target is optional and never locks funds. Check all listings for cost, availability, ownership and exact shortage.

## 19. Plant trees early

- [x] Test no purchases, every plot occupied, the final free grove and a 250-verse map. Check sightlines to grapes, paths, signs and doors at every camera scale. Confirm owned trees appear offline and on both widget shapes.

## 20. Bring animals and fishing to the valley

- [x] Test each base property and improvement independently, then together. Inspect feet, shadows, fence crossings, boat placement and zoom. Verify that reading alone does not add a card, start a timer or generate fruit.

## 21. Improve the roads and ring the bell

- [x] Check each road at both ends, bridge clearance and gate alignment. Test enabled, denied, canceled and disabled reminders. Verify no duplicate schedules. Label phone-only checks unverified unless performed on hardware.

## 22. Celebrate and share a vineyard

- [x] Open a shared snapshot on another isolated phone. Verify the visitor’s progress is unchanged, malformed or oversized links fail safely and names cannot inject markup. Confirm edits after sharing do not change the snapshot and ordinary app sharing stays unchanged.

## 23. Verify accounts, widgets and performance

- [x] Check no profile data remains visible after switching. Verify older saves and widget snapshots load safely. Measure median startup and pan performance over five runs. Investigate regressions greater than 10 percent. Report real-device, simulated and blocked checks separately.

## 24. Audit and release the complete village

- [ ] When release checks pass, publish the reviewed source and matched signed Android package through the original GitHub Pages workflow. Watch deployment, test the live link, compare download bytes and version metadata, and verify both Share actions. Report the commit, release version, verified results, limitations and rollback point.
