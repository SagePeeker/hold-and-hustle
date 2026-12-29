# Hold & Hustle — \$0 Launch & Monetization Kit

No budget? Start free first — get players, laughs, and feedback **before** spending \$25 on Google Play or \$99/yr on Apple.

## 1. Play / Download Links (All Platforms)
- **Web & iOS (iPhone/iPad) — Free Instant Play:** `https://sagepeeker.github.io/hold-and-hustle/`
  - On **iPhone / iPad**: Open in **Safari** → tap **Share** → **Add to Home Screen** (runs fullscreen & offline like a native app!).
  - On **Android**: Open in Chrome → **Install app** (or install the APK below).
  - On **Windows / macOS / Linux**: Open in Chrome/Edge → **Install app**, OR download a standalone offline binary from `releases/`:
    - Android: `HoldAndHustle.apk`
    - Windows (x64): `HoldAndHustle-v4.0.0-windows-x64.exe` *(unsigned — SmartScreen: More info → Run anyway)*
    - Linux (x64): `HoldAndHustle-v4.0.0-linux-x64.tar.gz` *(extract & run `./HoldAndHustle`)*
    - macOS Apple Silicon (M1–M4): `HoldAndHustle-v4.0.0-macos-arm64.tar.gz` *(unsigned — Right-click → Open once)*
    - macOS Intel (x64): `HoldAndHustle-v4.0.0-macos-x64.tar.gz` *(unsigned — Right-click → Open once)*
- **itch.io Upload Package:** `releases/HoldAndHustle-v4.0.0-web-itchio.zip`

## 2. Upload to itch.io in 2 Minutes (\$0 Fee, Pay-What-You-Want Tips)
1. Create a free account at **https://itch.io**.
2. Click **Upload new project**:
   - **Title:** `Hold & Hustle — Don't Rush, Stay Rich`
   - **Kind of project:** `HTML`
   - **Pricing:** `\$0 or donate` (turn on **Pay What You Want**!)
   - **Upload:** `releases/HoldAndHustle-v4.0.0-web-itchio.zip` and check **"This file will be played in the browser"**
   - **Embed options:** Width `430`, Height `840`, check **Mobile friendly** + **Fullscreen button**
   - *(Optional)* Also attach `HoldAndHustle.apk`, the Windows `.exe`, macOS `.tar.gz`, and Linux `.tar.gz` as downloadable files!
   - **Genre:** `Action` / `Arcade` · **Tags:** `2d`, `arcade`, `comedy`, `offline`, `mobile`, `money`, `boss-fight`
3. Paste this short description:
   > You're a broke student dodging **Market Saturation**, **Inflation**, **Patent Trolls**, **Landlords**, and **Cosmic Dragons**. Rush too fast and panic destroys your budget — walk calm, buy the DIP, flex on bosses, and upgrade from a **Cardboard Box** to an **Orbital Mansion**!
   >
   > **Features:** 32 levels (8 story chapters + ending), **Endless Mode**, 6 avatars (including Zen Panda!), 14 upgrades × 7 tiers, 17 trophies, movable/floating thumb controls, and **119 voice lines**.

## 3. 5 Free Reels / YouTube Shorts Hooks
Post 10–20s vertical gameplay clips linking your free GitHub Pages or itch.io URL:
1. *"I made a game where losing says: 'At this point just wear cardboard' 💀"*
2. *"Pov: Market Saturation vs. a broke student with ₹12 in checking"*
3. *"The faster you play this game, the faster you go broke."*
4. *"Can I beat the Wave 5 Dragon Boss without panicking once?"*
5. *"From Cardboard Box to Orbital Mansion — 32 levels + Endless Mode (free to play on phone & PC)"*

Suggested hashtags: `#indiegame #gamedev #mobilegame #arcade #funnygame #brokestudent #inflation #endlessmode`

## 4. Before Switching On Commercial Ads / Store Monetization
- **Voice licensing:** Current 119 MP3 clips were created with `edge-tts`. Before commercial monetization (Google Play AdMob, CrazyGames, Poki), replace them with your own/friends' voice recordings or a commercially licensed TTS service.
- **Native iOS App Store (.ipa):** Requires macOS + Xcode + Apple Developer Program (\$99/year). Wrap `web/` using Capacitor (`npx cap add ios`) if you expand there later.
- **Google Play Store:** Requires \$25 one-time fee, `targetSdkVersion 36` `.aab`, real release keystore, Privacy Policy URL, AdMob / Play Billing SDK, and 12 opted-in closed testers for 14 days (for new personal accounts).
