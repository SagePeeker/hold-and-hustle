<#
.SYNOPSIS
Build a locally signed Android test APK using JDK 11+ and Android SDK 35.
.EXAMPLE
.\build_apk.ps1 -Preview
.NOTES
Set JAVA_HOME and ANDROID_HOME or supply -JavaHome, -BuildTools and -AndroidJar.
Preview uses its own app ID and launcher name so it can coexist with the release.
Keep the generated test keystore in WorkDir to update the same test installation.
Neither variant is signed for store distribution.
#>
[CmdletBinding()]
param(
    [switch]$Preview,
    [string]$JavaHome = $env:JAVA_HOME,
    [string]$BuildTools = "$env:ANDROID_HOME\build-tools\35.0.0",
    [string]$AndroidJar = "$env:ANDROID_HOME\platforms\android-35\android.jar",
    [string]$WorkDir = "$PSScriptRoot\build_apk",
    [string]$Output
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

function Invoke-HustleTool([string]$Executable, [string[]]$ToolArguments) {
    & $Executable @ToolArguments
    if ($LASTEXITCODE -ne 0) { throw "$Executable failed with exit code $LASTEXITCODE." }
}

if (!$JavaHome) { $JavaHome = Split-Path -Parent (Split-Path -Parent (Get-Command javac.exe).Source) }
$Java = (Resolve-Path -LiteralPath "$JavaHome\bin\java.exe").Path
$BuildTools = (Resolve-Path -LiteralPath $BuildTools).Path
$AndroidJar = (Resolve-Path -LiteralPath $AndroidJar).Path
$Aapt = "$BuildTools\aapt2.exe"
$Signer = "$BuildTools\lib\apksigner.jar"
$Main = "$PSScriptRoot\android\app\src\main"
$Namespace = 'com.holdandhustle.game'
$AppId = if ($Preview) { "$Namespace.preview" } else { $Namespace }
if (!$Output) {
    $Name = if ($Preview) { 'HoldAndHustlePreview' } else { 'HoldAndHustle' }
    $Output = "$PSScriptRoot\$Name.apk"
}
$Output = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Output)
if ([IO.Path]::GetExtension($Output) -ne '.apk') { throw 'Output must end in .apk' }
$WorkDir = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($WorkDir)
$KeyStore = "$WorkDir\hustle-test.keystore"
# Fresh staging prevents deleted files from lingering in later builds. Never edit
# the repository's manifest, Android resources or web files in place.
$Stage = Join-Path $WorkDir ('stage-' + [guid]::NewGuid().ToString('N').Substring(0, 10))
New-Item -ItemType Directory -Path $Stage | Out-Null
foreach ($Dir in 'gen', 'classes', 'dex') {
    New-Item -ItemType Directory -Path "$Stage\$Dir" | Out-Null
}
Copy-Item -LiteralPath "$Main\res" -Destination "$Stage\res" -Recurse

Write-Host "Linking $AppId (10.0.0, version code 13)..."
$LinkOptions = @()
if ($Preview) {
    $LinkOptions = @('--rename-manifest-package', $AppId, '--custom-package', $Namespace)
    $Labels = "$Stage\res\values\strings.xml"
    [xml]$Strings = Get-Content -Raw -LiteralPath $Labels
    $Strings.SelectSingleNode('/resources/string[@name="app_name"]').InnerText = 'Hold & Hustle Preview'
    $Strings.Save($Labels)
}
Invoke-HustleTool $Aapt @('compile', '--dir', "$Stage\res", '-o', "$Stage\res.zip")
Invoke-HustleTool $Aapt (@(
    'link', '--manifest', "$Main\AndroidManifest.xml", '-I', $AndroidJar,
    '--java', "$Stage\gen",
    '--min-sdk-version', '24', '--target-sdk-version', '34',
    '--version-code', '13', '--version-name', '10.0.0', '-o', "$Stage\unsigned.apk"
) + $LinkOptions + @("$Stage\res.zip"))

Write-Host 'Compiling Java and packaging classes.dex...'
$SourceDir = 'com\holdandhustle\game'
Invoke-HustleTool "$JavaHome\bin\javac.exe" @(
    '--release', '11', '-encoding', 'UTF-8', '-classpath', $AndroidJar, '-d', "$Stage\classes",
    "$Main\java\$SourceDir\MainActivity.java", "$Stage\gen\$SourceDir\R.java"
)
$Classes = Get-ChildItem -LiteralPath "$Stage\classes" -Recurse -Filter '*.class' -File
Invoke-HustleTool $Java (@(
    '-cp', "$BuildTools\lib\d8.jar", 'com.android.tools.r8.D8', '--lib', $AndroidJar,
    '--min-api', '24', '--output', "$Stage\dex"
) + $Classes.FullName)
Add-Type -AssemblyName System.IO.Compression.FileSystem
$Archive = [IO.Compression.ZipFile]::Open("$Stage\unsigned.apk", [IO.Compression.ZipArchiveMode]::Update)
try {
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($Archive, "$Stage\dex\classes.dex", 'classes.dex') | Out-Null
    # aapt2 on Windows can put literal backslashes in nested asset names.
    # Android's file:///android_asset/ loader always expects forward slashes.
    $Web = "$PSScriptRoot\web"
    foreach ($File in Get-ChildItem -LiteralPath $Web -File -Recurse) {
        $Entry = 'assets/game' + $File.FullName.Substring($Web.Length).Replace('\', '/')
        $Level = if ($File.Extension -in '.mp3', '.png', '.webp') {
            [IO.Compression.CompressionLevel]::NoCompression
        } else {
            [IO.Compression.CompressionLevel]::Optimal
        }
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($Archive, $File.FullName, $Entry, $Level) | Out-Null
    }
    if (!$Archive.GetEntry('assets/game/index.html') -or !$Archive.GetEntry('assets/game/voice/voice_test.mp3')) {
        throw 'Missing WebView entry point or voice assets'
    }
} finally {
    $Archive.Dispose()
}
Invoke-HustleTool "$BuildTools\zipalign.exe" @('-p', '4', "$Stage\unsigned.apk", "$Stage\aligned.apk")

Write-Host 'Signing with the local test key and checking the install package...'
if (!(Test-Path -LiteralPath $KeyStore)) {
    Invoke-HustleTool "$JavaHome\bin\keytool.exe" @(
        '-genkeypair', '-keystore', $KeyStore, '-storepass', 'android', '-keypass', 'android',
        '-alias', 'androiddebugkey', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000',
        '-dname', 'CN=Hold and Hustle Test,O=Local Test,C=US'
    )
}
$Apk = "$Stage\signed.apk"
Invoke-HustleTool $Java @(
    '-jar', $Signer, 'sign', '--ks', $KeyStore, '--ks-pass', 'pass:android', '--key-pass', 'pass:android',
    '--v1-signing-enabled', 'true', '--v2-signing-enabled', 'true', '--v3-signing-enabled', 'true',
    '--v4-signing-enabled', 'false', '--out', $Apk, "$Stage\aligned.apk"
)
Invoke-HustleTool $Java @('-jar', $Signer, 'verify', '--verbose', $Apk)
Invoke-HustleTool "$BuildTools\zipalign.exe" @('-c', '-p', '4', $Apk)
$Info = Invoke-HustleTool $Aapt @('dump', 'badging', $Apk)
if (!($Info -like "package: name='$AppId' *") -or
    !($Info -like "launchable-activity: name='$Namespace.MainActivity'*")) {
    throw 'Unexpected package name or launch activity'
}
if ($Info -match 'android.permission.INTERNET') { throw 'Network permission in offline build' }
$Info | Select-String '^(package|minSdkVersion|targetSdkVersion|uses-permission|application-label|launchable-activity):' |
    ForEach-Object { Write-Host $_.Line }
New-Item -ItemType Directory -Path (Split-Path -Parent $Output) -Force | Out-Null
Copy-Item -LiteralPath $Apk -Destination $Output -Force
Get-Item -LiteralPath $Output
