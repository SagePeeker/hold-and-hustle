# Hold & Hustle

**Don't Rush • Stay Rich** — A portrait-locked 2D Android arcade game where you start as a broke student dodging Market Saturation, Inflation, Patent Trolls, Landlords, and Cosmic Dragons while upgrading your lifestyle from a cardboard box to an orbital mansion.

## Download (v4.0.0)

**[Download `HoldAndHustle.apk`](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle.apk)** (`3.1 MB`, offline Android 7.0+ / `minSdk 24`, `targetSdk 34`, `versionCode 7`) — or browse the [v4.0.0 Release](../../releases/tag/v4.0.0).

## Features

- **32 Campaign Levels across 8 Story Chapters + True Ending** — climb from *Dorm Debt* (`L1`) to *Cosmic Inflation* (`L32`).
- **Endless Mode ("Infinite Grind")** — procedural waves rotating through 19 arena themes and all 20 enemy types, with Dragon boss waves every 5th floor, healing milestones, high-score tracking, and 3 Endless trophies.
- **6 Playable Avatars** — `Leo`, `Maya`, `Chai` (Zen Panda), `Raja`, `Nova`, and `Rex`, each with distinct art, evolution cosmetics, and passive perks.
- **Live Life Hub** — 14 lifestyle upgrades × 7 tiers (84 upgrade levels), 8 treats, evolving home diorama, and 17 Hustle Trophies.
- **119 Studio Neural Voice Clips** — uncompressed offline MP3 voice acting covering upgrades, treats, story chapters, avatars, Endless Mode milestones, gameplay quips, and 24 win / 24 loss titles (featuring *"More money to date hot mama's in area"* and *"At this point just wear cardboard"*).
- **Movable & Floating Thumb Controls** — dynamic floating joystick (pops right under your thumb) or fixed mode, full drag-to-move editor, size presets (`85%` / `100%` / `115%`), left/right swap, and persistent saved layouts.
- **Strictly Offline** — zero `INTERNET` permission; only `VIBRATE` for haptics.

## Build Offline APK

Requires Android SDK build-tools `35.0.0`, `platforms/android-35`, JDK 11+, and Python 3 (for zip packaging):

```bash
./build_apk.sh
```

This syncs `web/` into `android/app/src/main/assets/game/`, stores all `.mp3` clips uncompressed (`-0 mp3`), dexes the lightweight offline WebView shell (`MainActivity.java`), aligns, and signs `HoldAndHustle.apk` (creates a local `android/debug.keystore` on first run).

## Project Structure

- `web/` — HTML5 Canvas 2D game, UI, audio/voice engine, procedural Endless generator, and 119 MP3 clips (`voice/`).
- `android/` — Zero-dependency Java `MainActivity` offline WebView wrapper, manifest, icons, and styles.
- `build_apk.sh` — Fast offline APK build script (`aapt2` → `javac` → `d8` → `zipalign` → `apksigner`).
