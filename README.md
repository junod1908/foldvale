# FOLDVALE — fold the planet, walk across the crease: 12 regions, 96 landmarks, 288 tasks

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/junod1908/foldvale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/junod1908/foldvale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Open **game/index.html** directly in a modern browser. Everything runs locally with Canvas 2D and Web Audio. No build, network, libraries, or asset downloads are needed. Normal play autosaves to browser storage when available.

## First crossing

1. Choose **Begin Journey**. Press **E** at Dawn Sanctum and complete **Survey**.
2. Press **M**, select Bellwood and press **F**. The Fold Engine pulls Bellwood beside Sunvale, displacing its neighbor. Press **E** at the sanctum again for the Dawn Seal.
3. Follow the arrow east over the gold ridge. Bellwood needs a task at Finch Grove. Complete one, then visit Finch Sanctum for its seal. **Track** in the atlas points to the required site.
4. Recover all 12 seals and choose **Bind Seals** in the atlas before 30 minutes of active exploration expire. Menus pause the clock. Ferries spend eight seconds and resting advances to night. A day lasts three minutes.

| Input | Action |
| --- | --- |
| WASD or arrows | Move. On touch, hold a direction button. Click or tap terrain to steer toward a point. |
| E or Explore | Inspect a landmark, speak to a nearby resident, claim a seal or enter a cave |
| V or Ride | Cycle Foot, Crease Glider, Fold-Cart, Paper Ship and Storm Kite |
| M or Fold Engine | Open or close the atlas. Use arrows or select an island. |
| F / U in atlas | Fold the selection beside your current region / unfold |
| Escape or pause button | Back, pause, settings and restart |
| Q | Mute or restore generated audio |
| Tab and Enter | Focus and activate buttons |

## Reading the sheet

Solid bridges carry walkers and carts. Dotted crossings are ferries costing two gold. Carts accelerate on bridges. Gliders coast across gaps. Ships travel fastest on water. Storm kites catch wind, rain and storms. Foot and cart are skipped over open water.

One fold is active at a time. Replacing it restores the original layout before moving the next page. A fold cuts the incoming island’s old roads and changes the silk prices shown on the atlas. Buy silk at a market and sell it at another region’s market. Unfolding restores the normal road graph and local weather for the current time. Seals, tasks and cargo persist.

Fold Rimefell onto Saffron to make a river. Walk the ridge or take the Paper Ship down its southern channel. For Ashspire, look for a cave in the atlas preview. Explore the center of a cave fold to emerge on the other slope and collect a one-time cache for that pair.

## Crease journal

Press **J** for the crease journal. It logs every fold and unfold with the
regions involved, flags thaw pairings such as Rimefell beside Saffron, and
keeps running totals of folds, unfolds, thaws and planned crossings, so a
route across the sheet can be planned from what already worked. The journal
only reads the live world; it never changes game state.

## Endings

- **Gentle Continent** joins the page edges when you bind with a fold active.
- **Crease Empire** takes precedence if the final anchor has three distinct links recorded while collecting seals and you have sold three cargoes. Stand in that hub and fold another region to it before binding.
- **Wild Sheet** leaves the islands free when you unfold before binding.

The Storm Fold ends an unfinished journey when the clock runs out.

## Counted content and checks

The catalogue in `game/src/data.js` contains 12 regions, 8 named landmarks each, 3 tasks per landmark, 36 residents with six daily stops each, 5 travel modes and 12 seals. Survey, Supply, Resonate, Relay, Courier and Watch each have 48 tasks. The 120 potential undirected routes comprise 66 land links and 54 ferry links. Availability depends on the current layout.

Run `node tests/fold.cjs` from the repository root. Run `for file in game/src/*.js tests/fold.cjs; do node --check "$file" || exit 1; done` for syntax checks.

Append `?test=1` for a fresh playable session without autosave. The browser exposes `window.__FOLDVALE__` with `counts`, live `state`, `data`, `fold(anchorId, incomingId)` and `unfold()`. IDs are zero-based. Try `fold(0, 2)` for the thaw.

Use `?shot=cover`, `?shot=map`, `?shot=vehicle` or `?shot=fold` for reproducible views. Staging holds the simulation until input and leaves saved progress alone.

All visual elements are original procedural drawings in `art.js`, `cover.js` and `render.js`. The hero, machinery, terrain and landmarks share ink shadows, cream edges and folded facets. `audio.js` synthesizes wind, footsteps, interface notes and the fold motif on local audio buses.
