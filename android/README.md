# MiniGames for Android

The APK packages the hub and all ten games in a single Android WebView. The activity serves only packaged HTML under an internal HTTPS origin. No internet permission, external links, JavaScript bridge, device file access, or remote game assets are needed. App data and browser scores are separate. The APK includes the daily mix, practice, mute, theme and personal records. Updates require a new APK.

## Share

Send only `MiniGames-1.0.0.apk`. Open the file on an Android phone with an up-to-date system WebView and follow the installation prompts. The minimum OS is Android 8.0 (API 26). Device or administrator policies can restrict direct installations. If direct installation is unavailable, [play in a browser](https://nmstay.github.io/MiniGames/).

## Rebuild

Use PowerShell 7, Node, JDK 17, the Android 36 platform and Android 36 build tools. This build uses aapt2, javac, D8, zipalign and apksigner directly. Use `-JavaHome`, `-BuildTools` and `-Platform` to override the compiler, tools directory and android.jar path. Defaults point at the portable build tools under `%LOCALAPPDATA%\MiniGamesBuild` on the original build machine.

1. Edit game sources, then run `node build.js` in the repository root.
2. For an update, increment both Android manifest version fields and adjust the output filename in `android/build.ps1`.
3. Run `.\android\build.ps1` in PowerShell 7 under the Windows account that created the key. The script checks the game logic, builds the APK and verifies its signature, contents and alignment.
4. Install on a test device and check that saved scores remain available after an update.

The original signing files are outside the repository under `%LOCALAPPDATA%\MiniGamesSigning`. The key store uses a random password protected by Windows DPAPI for the current Windows user. Keep a secure, private backup of the key store and its password before changing PCs or reinstalling Windows. A copy of the DPAPI file alone is not a portable password backup. Never include either signing file with the APK. Android updates require the original signing identity. `-InitializeKey` is intended only for the very first build of a separate app.

## Release 1.0.0 verification

- App ID `io.github.nmstay.minigames`, version code 1, minimum API 26, target API 36.
- Android signature schemes v2 and v3 verified, ZIP alignment passed. No permissions requested.
- Signed APK SHA-256 `F8A13872B897DD950E886DE0F05F2545B10C06C2C51AC7DF28C1448D25AD7DE8`.
- Signing certificate SHA-256 `F92E5C5E56A83CF735BB4AC26A41BDF145F0F07FDC9CA5B53B65E0BFFD4DF939`.
- Android 15 x86_64 emulator in airplane mode. Clean install, cold launch, play screens for all ten games, pause on app switch, and Android Back to hub passed.
- Extracted the eleven HTML pages from the signed APK and ran the Chrome test suite against those pages. All 30 game and difficulty combinations passed. The full playthroughs were browser tests. No physical device was attached.
