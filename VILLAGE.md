# The vineyard valley

## Design and build order

John 15:1–8 inspires the valley. A living vine anchors the view from the very first visit. Practice sustains growth. A missed day never takes a tree or property away.

1. Compose a sunlit Mediterranean valley with distant hills, vineyards, golden paths, a river, flowered grass, dry stone walls and the original lamb. Natural ground should continue underneath future additions. Avoid construction pads, locked silhouettes or road stubs.
2. Expand at 1, 3, 5, 8, 12, 15, 18, 21, 25, 30, 35, 40, 45, 50, 60, 70, 80, 85, 100, 115, 130, 150, 175, 200 and 250 memorized verses. Give each property architecture, gardens or tools that explain what happens there. Link a property list to the map so any earned site can be found. Keep the established counting rules for custom verses and ranges.
3. Earn all plantings over 100 practice dates. Keep the Monday–Sunday rest rule. Tree positions stay stable as the village grows.
4. Add walkers as properties open. Follow actual paths with a natural stride. Keep the view usable with movement paused, including system reduced motion. No change to ratings, dates or the streak algorithm.
5. Provide a Vineyard home view, full map, panning, zoom controls, district shortcuts and accessible landmark details. Preserve normal scrolling outside the map. Check 320px-wide phones as well as larger screens.
6. Use a deterministic scene with a versioned input containing only aggregate totals. Export static, self-contained square and wide SVG and test rasterization for a future widget. The Android provider handles storage and refresh. Do not export personal wording, account IDs, dates or credentials.
7. Inspect at 0, 1, 5, 21, 100 and 1,000 learned verses, including dense tree growth. Verify gestures, navigation, motion settings, privacy, offline reload, original practice behavior and tests. Have a separate reviewer exercise the integrated build. Correct issues and verify GitHub Pages.

## Map layout

The first visit frames a single 350 × 350 vineyard. A new property expands the land you can reach, even if you zoom out manually. The camera eases from the previous view to the larger estate on your next visit to Village. With reduced motion or animations paused, it goes straight to the new view. A fresh session can replay the most recent expansion. Original art IDs are stable. Saved totals automatically unlock any newly earned properties.

The final region measures 4,200 × 3,000 units. Winding paths connect the cottage, mill, terraces, lakeside inn, market and coastal workshops. The lighthouse sits beyond the southern shore. Find an unlocked building from the landmark list or use the district shortcuts as they appear. Full map always fits the land earned so far.

## Gallery

These are historical renders from the earlier progression schedule, separate from your saved village. They are documentation only. They do not ship with the phone app.

| First visit | First cottage | 21 verses and 30 practice days |
| --- | --- | --- |
| ![Starting vineyard](docs/first-visit.png) | ![First cottage](docs/cottage.png) | ![Established vineyard](docs/vineyard.png) |

![Full valley with 25 landmarks and 222 earned trees after 100 practice days](docs/valley.png)

## Widget handoff

The browser and Android app share the same scene renderer in village.js. Two nonnegative integer totals describe the base scene. Pass owned upgrade IDs for homes and farm improvements. Both are cumulative for the current library. Rest days are excluded. The snapshot contains no account identifier, practice dates, references or personal wording.

```js
import { villageSnapshot, widgetSVG } from './village.js'
const snapshot = villageSnapshot(21, 30)
// { version: 1, verses: 21, trees: 30 }
const square = widgetSVG(snapshot.verses, snapshot.trees, 'square')
const wide = widgetSVG(snapshot.verses, snapshot.trees, 'wide')
```

The 600 × 600 and 1200 × 600 SVG outputs have no animation, web fonts, external assets, or JavaScript. Each is a standalone document. Use an SVG renderer with support for patterns and local references to produce a bitmap for the native widget. The camera widens as new neighborhoods unlock. For the interactive map use mapSVG instead.

![Wide layout at 21 memorized verses](docs/wide.png)

A native client still needs to obtain the current user's two totals, refresh the rendered image when the totals change, and clear its cache on sign-out or account changes. A separately installed app cannot assume access to the browser's guest storage. Keep permission and account selection explicit. The website alone cannot install an Android widget.

## Growth limits

Two individual trees grow near the original vineyard on the first two practice dates. Each of the next 98 dates earns two or three trees in open ground. Near and distant groups alternate so that even small regions keep changing. Trees beyond the current boundary appear when that land opens. The full valley holds 222 earned trees plus permanent woods. The snapshot field `trees` continues to carry cumulative practice days for compatibility. Streak and practice totals continue beyond 100 without adding more trees.

## Fruit economy

Fruit is a personal practice reward. There is no real money, trade, or timed crop loss. New players start with 10 fruit. Existing saves keep their original starting balance. Tap the vines or Harvest once per account calendar day. First get one Practice or Review card right that day. Rest days and missed answers do not qualify. The first farm produces 2 fruit. Each threshold at 12, 25 and 40 learned adds 1 per day. A harvest is recorded at collection time. No automatic catch-up or streak changes.

Discover opens every preview and context note for free. A new catalog passage costs 2 once, including through the custom form. Other personal passages are free. Each newly learned verse number earns 10 (including prior mastery) and every fifth earns an additional 5. Overlapping ranges and repeat mastery cannot double count.

| Property | Available at | Permanent addition | Fruit cost | Daily gain |
| --- | ---: | --- | ---: | ---: |
| Vineyard | 0 | Harvest cart | 12 | 1 |
| Well | 3 | Irrigation trough | 20 | 1 |
| Mill | 5 | Harvest awning | 30 | 1 |
| Hillside cottage | 1 | Grower’s cottage | 30 | 0 |
| Bakery | 18 | Baker’s cottage | 90 | 0 |

Upgrades leave 2 fruit available for a verse. All upgrades together with 40 learned yield 8 per day. Balances are derived from unique purchases, harvests and existing mastery history. A merge of independent libraries retains both sets of purchases, counting a shared day once and forgiving only a shortfall. The local clock and editable backups are trusted for personal play.

Homes decorate earned land. Only new verse mastery expands it. Old daily payouts remain credited.

## Finding the harvest

Before qualification the vineyard marker takes you to practice or a due review. The vineyard marker collects the daily yield when it is ready. It opens Upgrades once collected. A second marker points to an unlocked landmark when space permits. Other buildings remain tappable and the Landmarks list provides an alternative way to visit them. The map is still one continuous valley.

The harvest countdown follows the same midnight as the practice calendar. No fruit or rewards are changed by the timer itself. An uncollected day does not increase storage. The wallet, upgrade panel and shortage message all use the same remaining time.

## Optional decorations

Use Village → Upgrades → Decor. The preview uses the same artwork as the map. Buying an item puts it on display and centers the camera on its location. View on map returns to it later. Hide and Show are free.

| Decoration | Location | Verses memorized | Fruit |
| --- | --- | ---: | ---: |
| Vineyard blooms | Starting vineyard | 1 | 12 |
| Well garden | Stone well | 3 | 22 |
| Festival lights | Shepherd’s hut | 8 | 35 |

Each choice is independent. All three can appear together. The same 2-fruit reserve applies. Decorations never increase production or open land. Use visibleUpgrades(fruit) when rendering the map or widget. Ownership remains in fruit.upgrades while hidden. A per-item change count preserves later visibility decisions when merging backups.

## Cottage purchases and daily activities

The grower’s cottage site appears after one memorized passage and costs 30 fruit. The baker’s appears at 18 and costs 90. Tap the building or price to see the cost and confirm. Gray means buying would leave less than the two fruit reserved for a verse. The purchase panel shows the shortfall. Later stages group prices below the map to keep paths visible.

Visit the hillside cottage for the daily checklist, the stone well for Review or extra practice, and the olive mill for the daily reading. These shortcuts share progress with Practice. The vineyard keeps its existing harvest rules. Opening a property alone earns no fruit.
