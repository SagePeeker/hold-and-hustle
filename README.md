# Hold & Hustle

**Don't Rush • Stay Rich** — A portrait 2D arcade game where you start as a broke student dodging Market Saturation, Inflation, Patent Trolls, Landlords, and Cosmic Dragons while upgrading your lifestyle from a cardboard box to an orbital mansion.

## Play & Download (v5.0.0)

| Platform | Link / File | Notes |
| --- | --- | --- |
| **Android** | **[Download `HoldAndHustle.apk`](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle.apk)** | `4.0 MB`, offline, Android 7.0+ (`minSdk 24`, `targetSdk 34`, `versionCode 8`) |
| **iPhone / iPad (iOS)** | **[Open in Safari](https://sagepeeker.github.io/hold-and-hustle/)** → **Share** → **Add to Home Screen** | Fullscreen offline PWA (free, no App Store install needed) |

## Features

- **Hand-Drawn Editorial Ink & Watercolor Aesthetic (v5.0)** — warm parchment/stone/brick palettes, procedural fibrous paper grain, weathered terracotta brick walls, outline-free distant foliage, serif editorial typography, rubber-stamped crimson danger barriers, and expressive stepped micro-pose character art.
- **Deeper Combat, Zen Focus & Smarter Enemy AI (v5.0)** — snappy accel/decel, directional lean, squash/stretch, dash ink-smear afterimages, blinking & sweat drops, a **Zen Focus shield** with a **`0.48s` Perfect-HOLD Calm Parry** window, skill-driven Flex economy, **2-phase enraged Dragon bosses**, multi-pattern enemy behaviors (hop-pause-lunge slimes, lead-steering imps/FOMO, double-stomp landlords, reverse-spinning wheels, snorting bulls, feinting wardens, drifting audit lasers), and rotating Endless wave twists.
- **32 Campaign Levels across 8 Story Chapters + True Ending** — climb from *Dorm Debt* (`L1`) to *Cosmic Inflation* (`L32`).
- **Endless Mode ("Infinite Grind")** — procedural waves rotating through 19 arena themes and all 20 enemy types, with Dragon boss waves every 5th floor, healing milestones, high-score tracking, and 3 Endless trophies.
- **6 Playable Avatars** — `Leo`, `Maya`, `Chai` (Zen Panda), `Raja`, `Nova`, and `Rex`, each with distinct editorial art, stitched scarves/pockets, evolution cosmetics, and passive perks.
- **Live Life Hub** — 14 lifestyle upgrades × 7 tiers (84 upgrade levels), 8 treats, evolving home diorama, and 17 Hustle Trophies.
- **119 Studio Neural Voice Clips** — uncompressed offline MP3 voice acting covering upgrades, treats, story chapters, avatars, Endless Mode milestones, gameplay quips, and 24 win / 24 loss titles (featuring *"More money to date hot mama's in area"* and *"At this point just wear cardboard"*).
- **Movable & Floating Thumb Controls** — dynamic floating joystick or fixed mode, drag-to-move editor, size presets (`85%` / `100%` / `115%`), left/right swap, and persistent layouts.
- **Strictly Offline on Android** — requests only `VIBRATE` (zero `INTERNET`).

## Build Android APK from Source

Requires Android SDK build-tools `35.0.0`, `platforms/android-35`, JDK 11+, and Python 3:

```bash
./build_apk.sh
```

## Future Google Play Release Checklist

When ready to publish on Google Play:
- Upgrade to an `.aab` bundle with `targetSdkVersion 36` (Android 16) and a backed-up release keystore.
- Add AdMob rewarded ads (e.g. revive / 2× cash) and/or Google Play Billing (`Remove Ads` / starter pack), plus Privacy Policy URL & Data Safety form.
- Replace `edge-tts` voice clips with your own recordings or commercially licensed TTS before turning on monetization.
- Complete Google Play's closed testing requirement (12 opted-in testers for 14 days on new personal accounts).

## Project Structure

- `index.html` — GitHub Pages entry redirect to `./web/`.
- `web/` — HTML5 Canvas 2D game, iOS PWA manifest & Service Worker (`sw.js`), icons, audio/voice engine, Endless generator, and 119 MP3 clips (`voice/`).
- `android/` — Zero-dependency Java `MainActivity` offline WebView wrapper, manifest, icons, and styles.
- `releases/HoldAndHustle.apk` — Signed Android APK (v5.0.0).
