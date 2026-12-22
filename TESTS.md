# MiniGames 1.1 test report

The 1.1 update passed all 30 combinations in Chrome on the site build and on pages extracted from the signed APK. New checks cover the absence of the timer bar and install button, the stable tile grid in Spot the Shift, twelve unique fruit faces, and the reset of both images and accessible names after a mismatch. Physical Android devices and an in-place Android upgrade were not tested in this pass.

To run the browser checks on extracted APK content, set `APK_WEB` to the extracted `assets/web` directory. This mode skips service worker tests because the APK uses its own packaged files.

## Automated coverage

All ten games completed Easy, Medium and Hard in headless desktop Chrome with mobile viewport emulation and touch enabled. The 30 runs reached the results screen, checked scores, restarted and returned to the library. The tests accelerate the game's animation clock and use known answers. They measure functional correctness. Device performance and human difficulty require separate checks.

| Area | Checks passed locally |
|---|---|
| Game logic | 500 seeds per difficulty for paths, changed cells, echo history, lock associations, block placement and circuit solutions. Collision checks on 30 moving boards per difficulty. |
| Browser | First-play guides, pause, resume, restart, perfect play, records, practice, Grid Pulse wrong guesses and retries. Touch input for rotated squares and paths. Pointer drag for reversed paths and block placement. |
| Layout | All 30 runs at 360×640. Hard boards also checked at 390×844, 430×932 and 1280×800. |
| Offline | Fresh browser profile, first load of the hub only, new offline tab, all ten directory and ten explicit index routes. |
| Updates | A deliberately incomplete local update fails, the old site still opens offline, and a later valid update retains local storage. |
| Assets | 11 HTML documents parse, listed cache assets exist and inline scripts have no remote asset URLs or browser alert, confirm or text prompt calls. |

## Reproduce

1. Install Node and Chrome, then run `node build.js` and `node tests/logic.js`.
2. Install Playwright for development with `npm install --no-save --package-lock=false playwright` if it is unavailable.
3. Run `node tests/browser.js`. This starts a temporary loopback site under `/MiniGames/`, opens Chrome, and stores preview screenshots under `.qa/`. No screenshots or player records are uploaded.
4. To repeat against a deployed build, set the `LIVE` environment variable to the full hub URL ending in a slash and run the same browser script. Local update fault injection is skipped in that mode.

## Remaining field checks

- Install on a physical Android phone, check the home-screen icon, reopen with airplane mode on, and test actual touch accuracy, sound, rotation and app switching.
- Try the default timing with players in the intended age range. Tune the settings if early rounds are confusing or difficulty jumps too quickly.
- Check the installed app after a later production update. Browser storage policies can affect offline availability.
