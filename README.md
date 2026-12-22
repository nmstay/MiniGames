# MiniGames

[Play all ten games](https://nmstay.github.io/MiniGames/) · [Test coverage](TESTS.md)

A short-session memory arcade for phones and desktops. Play a daily selection of three games or choose any game and difficulty. No sign-in, ads, tracking scripts, external assets or in-app purchases.

## Install on Android

1. Open [MiniGames](https://nmstay.github.io/MiniGames/) in Chrome while connected.
2. Wait for **Ready offline** below the library. This includes games you have never opened.
3. Tap **Install** or open the Chrome menu and choose **Add to Home screen** or **Install app**.
4. Open MiniGames from the home screen. To check offline access, turn on airplane mode and try another game. Turn airplane mode off afterward.

The link is enough to play. No APK is needed. Open the hub online occasionally to download updates. After downloading an update, close all MiniGames tabs and reopen. Clearing site data removes downloaded games and scores. Open online again if the browser has reclaimed its offline storage.

## Games

| Play | Goal | Easy → Medium → Hard |
|---|---|---|
| [Grid Pulse](https://nmstay.github.io/MiniGames/grid-pulse/) | Recall lit squares, optionally rotated clockwise. | 4×4 → 5×5 → 6×6 |
| [Dual-Signal Sequence](https://nmstay.github.io/MiniGames/dual-signal-sequence/) | Repeat the beats forward or backward. | 4 → 6 → 9 pads |
| [Geo-Flip Pairs](https://nmstay.github.io/MiniGames/geo-flip-pairs/) | Match hidden symbols. A ring distinguishes a different card. | 6 → 8 → 12 pairs |
| [Pathfinder Recall](https://nmstay.github.io/MiniGames/pathfinder-recall/) | Tap or drag along the missing route. | 4 → 6 → 9 steps |
| [Spot the Shift](https://nmstay.github.io/MiniGames/spot-the-shift/) | Find changed shapes. | 1 → 2 → 3 changes |
| [Orbit Tracker](https://nmstay.github.io/MiniGames/orbit-tracker/) | Follow the starred discs through moving crowds. | 1 of 4 → 2 of 6 → 3 of 8 |
| [Echo Match](https://nmstay.github.io/MiniGames/echo-match/) | Compare a symbol with an earlier turn. | 1 → 2 → 3 turns back |
| [Brick Fit Blueprint](https://nmstay.github.io/MiniGames/brick-fit/) | Rebuild the silhouette. Tap a block and then its top-left position, or drag. | 2 → 3 → 4 blocks |
| [Circuit Recall](https://nmstay.github.io/MiniGames/circuit-recall/) | Turn wires to light exactly the remembered sockets. | 1 → 2 → 3 targets |
| [Key Vault](https://nmstay.github.io/MiniGames/key-vault/) | Choose keys for locks after a diversion. | 2 → 3 → 4 pairs |

## Scores and controls

- Select a difficulty, then **Play**. A first-play guide introduces each game. **Practice** lets you try one unscored board. The results screen offers a retry of the most recent missed round.
- Most runs last five rounds with three lives. Pairs uses one board and Echo uses ten comparisons. Completing a round without mistakes earns one star and 50 points. Correct answers earn 10 points plus a streak bonus capped at 10. Several games raise the challenge after two perfect rounds.
- Achievements, best scores, perfect-run times and preferences stay in the current browser profile. Scores are separated by game, difficulty and optional variant. The library shows the highest score and its difficulty. A plus sign means a variant was used.
- Switch themes or mute sound at the top. P or Escape pauses and resumes. Use Tab and Enter or Space to activate controls and arrow keys to move within a focused grid.
- These are games for practising specific tasks. A score measures performance within that game.

## Build and host

The generated site is committed. To edit, change the sources in `src/`, then run `node build.js` and `node tests/logic.js`. Use a current Node release. No build dependencies are needed. See [browser testing](TESTS.md) for optional Playwright setup.

Open `index.html` directly for a quick preview. For offline caching and shared scores, serve over HTTPS or localhost. A simple local preview is `python -m http.server 8000 --bind 127.0.0.1` from a clean checkout. Open [the local hub](http://127.0.0.1:8000/). The service worker caches only the listed site files. Its version changes with the content.

Publish the root of `main` on GitHub Pages. Include the ten game folders, index, manifest, icons, service worker and `.nojekyll`. All navigation and cache paths are relative. Each game has inline scripts and styles. For an Android WebView integration, bundle the site under assets and serve it with WebViewAssetLoader on a local HTTPS origin. Enable JavaScript and DOM storage for the bundled content and keep navigation inside the trusted game origin. The web release does not require a native wrapper.

## Source layout

- `src/logic.js` contains seeded generators, collision detection and puzzle solvers.
- `src/common.js` and `src/style.css` define shared controls, art, sound and storage.
- `src/hub.js` runs the library. `src/play.js` runs the session and results screens.
- `src/games.js` contains the ten game controllers in library order. `build.js` inlines one controller per page.
- `src/worker.js` is the offline cache template. Install failure leaves the last active worker in place.

To roll back, revert the release commit on the deployment branch and keep the corresponding generated files together. Recheck the hub and offline routes after Pages rebuilds.
