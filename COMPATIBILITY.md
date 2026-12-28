# Vineyard compatibility baseline

This is the starting inventory at c257b2b (3.27, Android code 40) plus the Step 1 map. See [VINEYARD.md](VINEYARD.md) for living verification status. Map symbols alone do not complete the interactions.

| Idea | Place | Existing behavior → remaining work | Step |
|---|---|---|---|
| 6 | Vineyard | Harvest and three yield upgrades → shop, decorative improvements | 5 |
| 1 | Hillside Cottage | Opens checklist → bind sign to earned tasks | 6 |
| 22 | Scholar’s House | Individual verse context → searchable central study | 7 |
| 2 | Pip’s Hut | Shepherd art and replay in Settings → tips and scarf selector | 8 |
| 56 | Scrapbook | Lifetime totals only → dated private milestone scenes | 9 |
| 3 | Village Library | Automatic picks → theme preferences and preview | 10 |
| 4 | Stone Well | Review shortcut → due and tomorrow summary | 11 |
| 19 | Blacksmith | Adaptive retries → recent difficulty ranking | 12 |
| 20 | Schoolhouse | Typing preference and three cards → adjustable group and clues | 13 |
| 23 | Verse Nursery | Saved-card stars → separate future reading list | 14 |
| 26 | Grape Press | Existing landmark → consecutive passage rehearsal | 15 |
| 9 | Watchtower | Streak and totals → weekday, topic and book views | 16 |
| 8 | Scriptorium | My verses and Review → searchable learned history | 17 |
| 11 | Market Square | Existing landmark → shared shop listings | 18 |
| 33 | Treasury | Calculated balance → history and optional goal | 18 |
| 35 | Tree Nursery | Earned groves → separate paid plots | 19 |
| 36 | Chicken Coop | Map plot → chicks and run | 20 |
| 38 | Sheepfold | Pasture → lambs and shelter | 20 |
| 40 | Fisherman’s Cottage | Shoreline → fishing visit and dock | 20 |
| 41 | Stonemason | Roads and gate → masonry choices | 21 |
| 7 | Bell Tower | Android reminder settings → supported-device shortcut | 21 |
| 10 | Great Hall | Existing landmark → achievements and album link | 22 |
| 12 | Village Gate | App sharing → separate view-only named snapshot | 22 |

## Boundaries to preserve

- **Accounts.** Guest storage follows the deployment path. Account reads verify the authenticated owner. Writes pass a cleaned snapshot, expected ID and revision through the owner’s outbox. Keep a pending guest claim separate until acknowledged. Do not mix profiles on sign-out, stale writes or import.
- **Transfer.** Import through cleanProgress. Merge preserves existing cards by normalized reference and remaps ID conflicts. Fresh installs use the imported queue without pristine starters. Replace takes incoming cards and preserves lifetime days, mastery and merged rewards. New fields need explicit round-trip tests.
- **Wallet.** Start with 20. Count each newly mastered verse number once at 10 plus 5 per fifth. Add eligible harvests, scheduled reviews, daily credit and import adjustments. Deduct paid verses and upgrades. Historic free grants and previous prices must survive later price changes.
- **Learning.** Focus IDs persist independently of the full queue. Keep current turn, wait, review mix and resume IDs. Local calendar day determines due dates and daily tasks. One new mastery, one review or eligible extra answer, and reading earn 15 once.
- **Rendering.** Camera bounds use earned milestones. Artwork and eligibility are separate. Android converts square and wide static SVG to PNG only in the packaged origin. Clear stale renders when the owner changes. Exclude text, account data and rewards from shared artwork.
- **Release.** Pair the signed APK and version metadata with matching bundled assets. Preserve the original Pages route. Use isolated profiles for browser tests. Physical hardware and real OAuth validation require separate evidence.

## Reproduction

Run `node --test tests/valley-compatibility.test.js` under Node 24. Synthetic fixtures cover 0, 3, 15, 50, 100 and 250 learned verses. The ten-learner test interleaves a due review, earns a first new mastery, completes the daily checklist and restores the backup twice. It tests local domain behavior only. See PROGRESS.md for environment and deployment evidence.
