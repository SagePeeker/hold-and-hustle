# Hold & Hustle

**Don't Rush • Stay Rich** — A portrait-friendly 2D arcade game where you start as a broke student dodging Market Saturation, Inflation, Patent Trolls, Landlords, and Cosmic Dragons while upgrading your lifestyle from a cardboard box to an orbital mansion.

## Play & Download (v4.0.0 — All Platforms)

| Platform | Link / File | Notes |
| --- | --- | --- |
| **Web (Instant Play)** | **[Play in Browser](https://sagepeeker.github.io/hold-and-hustle/)** | Works on phones, tablets & PCs |
| **iOS (iPhone / iPad)** | Open the Web link in **Safari** → **Share** → **Add to Home Screen** | Fullscreen offline PWA (\$0, no App Store needed) |
| **Android** | **[HoldAndHustle.apk](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle.apk)** | `3.1 MB`, offline, Android 7.0+ (`minSdk 24`, `targetSdk 34`, `versionCode 7`) |
| **Windows (x64)** | **[HoldAndHustle-v4.0.0-windows-x64.exe](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle-v4.0.0-windows-x64.exe)** | Self-contained offline launcher *(unsigned — SmartScreen: More info → Run anyway)* |
| **macOS (Apple Silicon)** | **[HoldAndHustle-v4.0.0-macos-arm64.tar.gz](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle-v4.0.0-macos-arm64.tar.gz)** | `Hold & Hustle.app` *(unsigned — Right-click → Open once)* |
| **macOS (Intel x64)** | **[HoldAndHustle-v4.0.0-macos-x64.tar.gz](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle-v4.0.0-macos-x64.tar.gz)** | `Hold & Hustle.app` *(unsigned — Right-click → Open once)* |
| **Linux (x64)** | **[HoldAndHustle-v4.0.0-linux-x64.tar.gz](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle-v4.0.0-linux-x64.tar.gz)** | Extract & run `./HoldAndHustle` |
| **itch.io HTML5 Zip** | **[HoldAndHustle-v4.0.0-web-itchio.zip](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle-v4.0.0-web-itchio.zip)** | Ready to upload on itch.io as an HTML5 browser game |

See **[LAUNCH_KIT.md](LAUNCH_KIT.md)** for the full \$0 launch, itch.io, and viral Reels/Shorts guide.

## Features

- **32 Campaign Levels across 8 Story Chapters + True Ending** — climb from *Dorm Debt* (`L1`) to *Cosmic Inflation* (`L32`).
- **Endless Mode ("Infinite Grind")** — procedural waves rotating through 19 arena themes and all 20 enemy types, with Dragon boss waves every 5th floor, healing milestones, high-score tracking, and 3 Endless trophies.
- **6 Playable Avatars** — `Leo`, `Maya`, `Chai` (Zen Panda), `Raja`, `Nova`, and `Rex`, each with distinct art, evolution cosmetics, and passive perks.
- **Live Life Hub** — 14 lifestyle upgrades × 7 tiers (84 upgrade levels), 8 treats, evolving home diorama, and 17 Hustle Trophies.
- **119 Studio Neural Voice Clips** — uncompressed offline MP3 voice acting covering upgrades, treats, story chapters, avatars, Endless Mode milestones, gameplay quips, and 24 win / 24 loss titles (featuring *"More money to date hot mama's in area"* and *"At this point just wear cardboard"*).
- **Movable & Floating Thumb Controls** — dynamic floating joystick or fixed mode, full drag-to-move editor, size presets (`85%` / `100%` / `115%`), left/right swap, and persistent layouts. Keyboard controls on desktop: `WASD`/Arrows, `Shift` (Hold), `Space`/`E` (Flex), `F`/`K` (Dash), `P`/`Esc` (Pause).
- **Strictly Offline** — Android APK requests only `VIBRATE` (zero `INTERNET`).

## Building from Source

```bash
# Android APK (offline via aapt2 / javac / d8 / zipalign / apksigner)
./build_apk.sh

# Windows, Linux, macOS (arm64 + x64) + itch.io HTML5 zip (requires Go 1.24+ & zip)
./desktop/build_desktop.sh
```

> **Note on native iOS `.ipa`:** Compiling a signed native `.ipa` requires macOS + Xcode + an Apple Developer account (\$99/year). Until then, the full offline **iOS Safari PWA** installs straight to the Home Screen for free.

## Project Structure

- `index.html` — GitHub Pages entry redirect to `./web/`.
- `web/` — HTML5 Canvas 2D game, PWA manifest & Service Worker (`sw.js`), icons, audio/voice engine, Endless generator, and 119 MP3 clips (`voice/`).
- `desktop/` — Zero-dependency Go `//go:embed` offline launcher and cross-compile build script for Windows, Linux, and macOS.
- `android/` — Zero-dependency Java `MainActivity` offline WebView wrapper, manifest, icons, and styles.
- `releases/` — Prebuilt v4.0.0 downloads for Android, Windows, macOS, Linux, and itch.io.
