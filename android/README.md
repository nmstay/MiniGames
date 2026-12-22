# MiniGames for Android

The APK packages the hub and all ten games in a single Android WebView. The activity serves only packaged HTML under an internal HTTPS origin. No internet permission, external links, JavaScript bridge, device file access, or remote game assets are needed. App data and browser scores are separate. The APK includes the daily mix, practice, mute, theme and personal records. Updates require a new APK.

## Share

Send [MiniGames 1.1.0](https://github.com/nmstay/MiniGames/releases/download/v1.1.0/MiniGames-1.1.0.apk) or its [QR code](https://github.com/nmstay/MiniGames/releases/download/v1.1.0/MiniGames-1.1.0-APK-QR.png). Open the APK on a phone running Android 8.0 or later with an up-to-date system WebView. To keep existing records, update the previous installation in place. Device policies can restrict direct installations. You can also [play in a browser](https://nmstay.github.io/MiniGames/).

## Rebuild

Use PowerShell 7, Node, JDK 17, the Android 36 platform and Android 36 build tools. This build uses aapt2, javac, D8, zipalign and apksigner directly. Use `-JavaHome`, `-BuildTools` and `-Platform` to override the compiler, tools directory and android.jar path. Defaults point at the portable build tools under `%LOCALAPPDATA%\MiniGamesBuild` on the original build machine.

1. Edit game sources, then run `node build.js` in the repository root.
2. For an update, increment both Android manifest version fields. The output filename uses the version name.
3. Run `.\android\build.ps1` in PowerShell 7 under the Windows account that created the key. The script checks the game logic, builds the APK and verifies its signature, contents and alignment.
4. Install on a test device and check that saved scores remain available after an update.

The original signing files are outside the repository under `%LOCALAPPDATA%\MiniGamesSigning`. The key store uses a random password protected by Windows DPAPI for the current Windows user. Keep a secure, private backup of the key store and its password before changing PCs or reinstalling Windows. A copy of the DPAPI file alone is not a portable password backup. Never include either signing file with the APK. Android updates require the original signing identity. `-InitializeKey` is intended only for the very first build of a separate app.

## Release 1.1.0 verification

- Version code 2, same app ID and signing certificate as 1.0.0. APK signatures v2 and v3 and alignment verified.
- SHA-256 `00077B5F2DC2B738B82014E4032D5AE4EE307DB8691C694F1A4A1E7D5BF54079`.
- The updated play screens use static counters. Pair Match has twelve fruit illustrations, and Spot the Shift keeps the grid in place across the transition. The library has no install button.

## Release 1.0.0 verification

- App ID `io.github.nmstay.minigames`, version code 1, minimum API 26, target API 36.
- Android signature schemes v2 and v3 verified, ZIP alignment passed. No permissions requested.
- Signed APK SHA-256 `F8A13872B897DD950E886DE0F05F2545B10C06C2C51AC7DF28C1448D25AD7DE8`.
- Signing certificate SHA-256 `F92E5C5E56A83CF735BB4AC26A41BDF145F0F07FDC9CA5B53B65E0BFFD4DF939`.
- Android 15 x86_64 emulator in airplane mode. Clean install, cold launch, play screens for all ten games, pause on app switch, and Android Back to hub passed.
- Extracted the eleven HTML pages from the signed APK and ran the Chrome test suite against those pages. All 30 game and difficulty combinations passed. The full playthroughs were browser tests. No physical device was attached.
