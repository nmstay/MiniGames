# Requires PowerShell 7, Node, JDK 17 and Google Android 36 build tools.
[CmdletBinding()]
param(
    [string]$Tools = "$env:LOCALAPPDATA\MiniGamesBuild",
    [string]$JavaHome = "$Tools\jdk-17.0.21.1+2",
    [string]$BuildTools = "$Tools\android-16",
    [string]$Platform = "$Tools\android-36\android.jar",
    [string]$SigningDir = "$env:LOCALAPPDATA\MiniGamesSigning",
    [switch]$InitializeKey
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $PSScriptRoot ('out\' + [guid]::NewGuid().ToString('N'))
[xml]$manifest = Get-Content -Raw -LiteralPath "$PSScriptRoot\AndroidManifest.xml"
$apk = Join-Path $root ("MiniGames-" + $manifest.manifest.versionName + ".apk")
$store = Join-Path $SigningDir 'release.p12'
$password = Join-Path $SigningDir 'password.dpapi'
$env:JAVA_HOME = $JavaHome
New-Item -ItemType Directory -Force -Path $out,"$out\classes","$out\dex" | Out-Null
Push-Location $root
try {
    node tests/logic.js
    node android/pack.js "$out\assets"
    & "$BuildTools\aapt2.exe" compile --dir android/res -o "$out\resources.zip"
    & "$BuildTools\aapt2.exe" link -o "$out\app.apk" -I $Platform --manifest android/AndroidManifest.xml "$out\resources.zip"
    & "$JavaHome\bin\javac.exe" --release 8 -classpath $Platform -encoding UTF-8 -d "$out\classes" android/MainActivity.java
    $classes = @(Get-ChildItem -LiteralPath "$out\classes" -Recurse -File -Filter '*.class' | ForEach-Object FullName)
    & "$JavaHome\bin\java.exe" -cp "$BuildTools\lib\d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib $Platform --output "$out\dex" @classes
    # jar normalizes Windows path separators for Android's AssetManager.
    & "$JavaHome\bin\jar.exe" uf "$out\app.apk" -C "$out\dex" classes.dex -C $out assets
    $files = & "$JavaHome\bin\jar.exe" tf "$out\app.apk"
    if (@($files -match '^assets/web/([a-z0-9-]+/)?index\.html$').Count -ne 11) { throw 'APK asset paths failed inspection' }
    & "$BuildTools\zipalign.exe" -f -P 16 4 "$out\app.apk" "$out\aligned.apk"
    if ($InitializeKey) {
        if ((Test-Path -LiteralPath $store) -or (Test-Path -LiteralPath $password)) {
            throw 'Existing signing material found. Omit -InitializeKey to reuse it.'
        }
        New-Item -ItemType Directory -Force -Path $SigningDir | Out-Null
        $secret = [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(36))
        ConvertTo-SecureString $secret -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -Encoding ascii -LiteralPath $password
        $env:MINIGAMES_STORE_PASS = $secret
        & "$JavaHome\bin\keytool.exe" -genkeypair -keystore $store -storetype PKCS12 -storepass:env MINIGAMES_STORE_PASS -alias minigames -keyalg RSA -keysize 3072 -validity 12000 -dname 'CN=MiniGames, O=nmstay' -noprompt
    } else {
        $protected = Get-Content -LiteralPath $password | ConvertTo-SecureString
        $env:MINIGAMES_STORE_PASS = [Net.NetworkCredential]::new('', $protected).Password
    }
    & "$JavaHome\bin\java.exe" -jar "$BuildTools\lib\apksigner.jar" sign --ks $store --ks-key-alias minigames --ks-pass env:MINIGAMES_STORE_PASS --v4-signing-enabled false --out "$out\signed.apk" "$out\aligned.apk"
    $env:MINIGAMES_STORE_PASS = $null
    & "$JavaHome\bin\java.exe" -jar "$BuildTools\lib\apksigner.jar" verify --verbose --print-certs "$out\signed.apk"
    & "$BuildTools\zipalign.exe" -c -P 16 4 "$out\signed.apk"
    & "$BuildTools\aapt2.exe" dump badging "$out\signed.apk" | Select-String 'package:|sdkVersion|launchable-activity|application-label:|uses-permission'
    Copy-Item -LiteralPath "$out\signed.apk" -Destination $apk
    Get-FileHash -LiteralPath $apk | Format-List
} finally {
    $env:MINIGAMES_STORE_PASS = $null
    $secret = $null
    Pop-Location
}
