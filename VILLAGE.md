# The vineyard valley

## Design and build order

John 15:1–8 inspires the valley. A living vine anchors the view from the very first visit. Practice sustains growth. A missed day never takes a tree or property away.

1. Compose a sunlit Mediterranean valley with distant hills, vineyards, golden paths, a river, flowered grass, dry stone walls and the original lamb. Natural ground should continue underneath future additions. Avoid construction pads, locked silhouettes or road stubs.
2. Keep all 13 thresholds through 100 verses. Enlarge the world with another 12 milestones through 1,000, across various districts. Give each property architecture, gardens or tools that explain what happens there. Link a property list to the map so any earned site can be found. Keep the established counting rules for custom verses and ranges.
3. Reserve orchard space for at least 1,000 practice days. Every date adds a tree, including after the old 140 limit. Use compact groves for very long histories and always show the precise total. Keep the existing Monday–Sunday rest rule. Tree positions stay stable as the village grows.
4. Add walkers as properties open. Follow actual paths with a natural stride. Keep the view usable with movement paused, including system reduced motion. No change to ratings, dates or the streak algorithm.
5. Provide a Vineyard home view, full map, panning, zoom controls, district shortcuts and accessible landmark details. Preserve normal scrolling outside the map. Check 320px-wide phones as well as larger screens.
6. Use a deterministic scene with a versioned input containing only aggregate totals. Export static, self-contained square and wide SVG and test rasterization for a future widget. A native widget still needs a provider, device storage and refresh integration. Do not export personal wording, account IDs, dates or credentials.
7. Inspect at 0, 1, 5, 21, 100 and 1,000 learned verses, including dense tree growth. Verify gestures, navigation, motion settings, privacy, offline reload, original practice behavior and tests. Have a separate reviewer exercise the integrated build. Correct issues and verify GitHub Pages.

## Map layout

The first visit frames a single 350 × 350 vineyard. A new property expands the land you can reach, even if you zoom out manually. The camera eases from the previous view to the larger estate on your next visit to Village. With reduced motion or animations paused, it goes straight to the new view. A fresh session can replay the most recent expansion. The original 25 unlock goals and saved totals still apply.

The final region measures 4,200 × 3,000 units. Winding paths connect the cottage, mill, terraces, lakeside inn, market and coastal workshops. The lighthouse sits beyond the southern shore. Find an unlocked building from the landmark list or use the district shortcuts as they appear. Full map always fits the land earned so far.

## Gallery

These are renders from example totals, separate from your saved village. They are documentation only. They do not ship with the phone app.

| First visit | First cottage | 21 verses and 30 trees |
| --- | --- | --- |
| ![Starting vineyard](docs/first-visit.png) | ![First cottage](docs/cottage.png) | ![Established vineyard](docs/vineyard.png) |

![Full valley with 25 landmarks and 2,182 practice trees](docs/valley.png)

## Widget handoff

The browser and future native app can share the same scene renderer in village.js. Only two nonnegative integer totals are needed. Both are cumulative for the current library. Rest days are excluded. The snapshot contains no account identifier, practice dates, references or personal wording.

```js
import { villageSnapshot, widgetSVG } from './village.js'
const snapshot = villageSnapshot(21, 30)
// { version: 1, verses: 21, trees: 30 }
const square = widgetSVG(snapshot.verses, snapshot.trees, 'square')
const wide = widgetSVG(snapshot.verses, snapshot.trees, 'wide')
```

The 600 × 600 and 1200 × 600 SVG outputs have no animation, web fonts, external assets, or JavaScript. Each is a standalone document. Use an SVG renderer with support for patterns and local references to produce a bitmap for the native widget. The camera widens as new neighborhoods unlock. For the interactive map use mapSVG instead.

![Wide layout at 21 memorized verses](docs/wide.png)

A native client still needs to obtain the current user's two totals, refresh the rendered image when the totals change, and clear its cache on sign-out or account changes. A separately installed app cannot assume access to the browser's guest storage. Keep permission and account selection explicit. No native component or scheduled job is installed by this release.

## Growth limits

The first 24 practice dates plant detailed trees along the lanes, beginning with citrus near the lamb. Another 2,158 take root in irregular groves around the lake, hills and coast. Some trees are beyond the current boundary until enough verses are learned. Each spot is permanent within this layout. After day 2,182, the exact count continues and the forest represents all earned trees. This keeps the drawing workload bounded.
