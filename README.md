# Hold & Hustle

**[Play in your browser](https://sagepeeker.github.io/hold-and-hustle/) · [Download the Android APK](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle.apk) · [Watch the 26-second trailer](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle-v10-Preview.mp4) · [Download the source ZIP](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle-v10-source.zip)**

Start with a cardboard box and work your way up to an orbital mansion. Dodge rent hikes, parry fire and outrun a mechanical goose across 56 levels. Time a HOLD just before impact to turn a hit into a counterattack.

[![The Golden Goose fires its Solar Array across the arena in level 48](https://raw.githubusercontent.com/SagePeeker/hold-and-hustle/main/releases/HoldAndHustle-v10.png)](https://github.com/SagePeeker/hold-and-hustle/raw/main/releases/HoldAndHustle-v10-Preview.mp4)

## Version 10 preview

**Android 7 or later** — The download is Hold & Hustle Preview 10.0.0, version code 13. It is test-signed and runs offline. Install it over a preview signed with the same key to keep your save. It installs alongside the original v5 app and keeps a separate save. Keep v5 installed if you want its progress.

**Browser, iPhone and iPad** — Open the game link above. On iOS, use Safari → Share → Add to Home Screen. Let the game finish caching on the first visit for offline play. If an older version opens, close all game tabs and reopen after the update downloads.

- **Meet the bosses** in the animated Boss Rush picker. The Recession Dragon guards level 10. Face the armored Crash Sovereign at 20, the black hole Cosmic Inflation at 32, the boxing slot machine Token King at 36, the airship Sky Baron at 40, the anglerfish Deep Debt at 44 and the orbital Golden Goose at 48. Endless and Daily cycle through all seven every 35 waves.
- **Fight the rematches** by choosing Boss Rush → Encore, or complete level 48 to unlock eight bonus levels. Returning players who already beat 48 can jump straight into Clocktower. Finish level 56 to earn a permanent Polar Crown.
- **Get the graphics card joke** by winning your first regular campaign level with quips enabled after updating. Level 1 counts. Use the Replay button for a second listen.
- **Hear the cast** in Settings → Voice options → Comedy. All 88 entries are recorded and available offline. Use the arrows to play the next or previous line. You can turn automatic quips off and still sample recordings if voice is enabled.
- **Practice a counter** by selecting a portrait in Boss Rush. Tap Voice to preview the entrance line. A well-timed parry stops a whole attack, including its follow-up. Look for the new ink stamp when your timing is right.

| Opponent | Signature | What to do |
| --- | --- | --- |
| Recession Dragon | Fire Breath | Step out of the cone or parry the flames. |
| Crash Sovereign | Fault Line | Move diagonally away from both fractures. |
| Cosmic Inflation | Gravity Well | Follow the gap in the collapsing ring. |
| Token King | Jackpot | Dodge the falling tokens and change lanes on the second drop. |
| Sky Baron | Broadside | Slip above or below the cannon lane. |
| Deep Debt | Undertow | Hold against the pull or dash clear of the jaws. |
| Golden Goose | Solar Array | Dash through the beam and watch for the return sweep. |

## Returning modes and controls

- **Boss Rush** has four timed circuits. Old Money has three bosses, Night Shift has four, Hostile Takeover has all seven and Encore pairs the two rematches. Each fight begins with full health and max upgrades. One defeat ends the circuit. Try any boss in Practice. Neither mode awards campaign progress.
- **Endless and Daily** now save separately at the beginning of each wave. Use Pause → Save & Exit, then return through the same mode on the title screen. Closing during a fight or an unfinished draft returns you to the start of the current wave. Daily saves expire at midnight UTC. Finish a run to transfer its cash to the campaign.
- **Drafts** now include two rerolls and a single banish with a replacement preview. Defeating a boss restores one reroll up to two. Six perks are available on a fresh Endless save and twenty in the full pool. Combine Soft Landing and Pocket Change for Grace Period.
- **Records** keeps your last 12 results locally. On defeat, tap the damage report to inspect recent hits. Under Settings → Display & vibration, adjust motion and flashes, threat contrast and vibration independently.
- [Version 8 research and verification](RESEARCH.md) includes the evidence, measured draft variety and test commands.

## Illustrated campaign

A save that cleared level 32 in the earlier campaign continues into the night market.

**Try a new world** from **56 Levels → Try the New Worlds → Practice Level 33**. Use the chapter selector for levels 37, 41, 45, 49 and 53. Practice gives you full upgrades without spending cash or awarding stars. The full campaign has 12 story chapters and two bonus regions, for 56 levels, 168 stars and 23 trophies. The story ending still plays after level 48.

| Levels | Region | What to look for | Boss |
| --- | --- | --- | --- |
| 33–36 | Night Market | Follow the lit lane to recover Zen. | Token King |
| 37–40 | Sky Port | Catch the jet stream for a speed boost. | Sky Baron |
| 41–44 | Coral Exchange | Grab drifting bubbles for a shield. | Deep Debt |
| 45–48 | Orbital Relay | Intercept the satellite signal to charge Flex. | Golden Goose |
| 49–52 | Clocktower | Hold as the moving hand crosses you to bank Flex. | Clockwork King |
| 53–56 | Aurora | Touch two different stars within five seconds for a shield and Flex. | Midnight Sun |

**Art** includes a new cover, illustrated cast, 13 story backdrops, new launcher icons and animated arena details. The packaged artwork lives in `web/art/`. See [ART.md](ART.md) for the prompts and [OFL.txt](web/OFL.txt) for the Lilita One license.

**Voice options** are in Settings. Pick a character and tap **Listen** to sample their voice. The 119 existing clips have been remastered. The mixer lowers music under speech. Quips can be regular, occasional or off, and captions have a separate switch. The 15 new lines in chapters 9–12 and the ending are text by default. To hear those lines, tap **Enable device narration** in a scene or switch **Studio Only** to **Studio + TTS**. Device speech uses an installed offline English voice, with character-specific pitch and pace. If no local voice is available, the text stays on screen.

## Offline play

Open `web/index.html` in a browser to play locally. For installation as an offline web app, serve the `web` directory over HTTPS or localhost, allow the first offline cache to finish, and then install it. The Android preview is self-contained. It uses `com.holdandhustle.game.preview`, so it can sit alongside the existing game with its own save. The preview is test-signed. Keep your original production key for any published update.

### More things to try

- **Calm Parry** — tap HOLD just before contact. Success refreshes the 0.48 second window, cracks armor and opens a flick-to-dash cancel. Every third parry releases Flex Surge. Slightly early holds put one grey heart in debt. A parry clears it, and the next hit collects it. Hitstop lasts 50 ms for a parry and freezes queued inputs.
- **Endless** — reach the vault to draft a perk, contract or treat. Try Minimalist for frugal waves or No-Touch for clean waves. Optional borrowing boosts perks up to 2.1× and brings more elites. After each boss, choose an enemy advantage for the next five waves in exchange for more Flex.
- **Stockroom** — select a draft focus, set an avatar quirk, claim the daily parcel, choose Debt Interest modifiers and browse the Codex. In Live Life, tap a book, desk, avatar or safe. A purchased treat replaces the one packed for your next ordinary Endless run. Touch Grass is always free and gives permanent happiness once.
- **Daily** — the UTC date sets the map, twists and offer sequence. Everyone can draft from all 20 perks. Your avatar and permanent boosts still matter. Daily retains its own best wave and cash. Local saves only.
- **Lifestyle** — the existing 14 tracks each have a starter and six purchasable tiers. Each purchased tier now unlocks a perk, paired supply, quirk, new trigger, Duo Deal or stronger quirk. Campaign stat formulas are preserved. Every two tiers grant one level of raw stats in Endless and Daily. Discover eight Signature Moves and seventeen Duo Deals.
- **Arena** — Landlords paint Rent Hikes, Patent Trolls fire reflectable summons, VC Syndicates link allies, Subprime Fragments split, Inflation Leeches tax coins and Crypto Influencers feint. Look for paper tears, ticker belts, rotating audits, breakable filing cabinets, trust vaults and moving fog. Pause for the current floor tip.
- **Settings** — adjust music, effects, voice and cosmetic VFX separately. Quick mute preserves your mixer choices. Slow motion on joystick release is optional. Desktop controls use WASD or arrows, Shift to hold, F to dash, Space to Flex and Escape to pause.

### Offline implementation

The game synthesizes synchronized music layers and short Foley effects with Web Audio, and plays 207 local MP3 clips. The comedy sampler combines 12 edits of the original cast with 76 new recordings made with Sound. The two Encore rivals return with new lines and different vocal effects. Procedural watercolor scenes use one bounded floor cache with a canvas fallback. Changing floors releases the previous bitmap. The offline web cache includes all voices and serves media range requests.

### Build and test

On Windows with JDK 17, Android SDK Platform 35 and build tools 35.0.0, set `JAVA_HOME` and `ANDROID_HOME`, then run `.\build_apk.ps1 -Preview`. The script keeps its local test key under `build_apk/`. It verifies the signature, alignment, activity, package and absence of the Internet permission. The source bundle omits signing keys, generated builds and previous APKs.

Run `node --test tests/*.test.cjs` with a recent Node.js release. For Chrome integration testing, install Playwright locally and run `node tests/browser.cjs`, `node tests/edition.cjs`, `node tests/trials.cjs`, `node tests/v9.cjs` and `node tests/v10.cjs`. Use `CHROME_PATH` to point at a local Chrome executable or install Playwright Chromium. Set `SCREENSHOTS` to a folder to capture test screens. The v9 suite checks silhouettes, playback and controls. The v10 suite starts a local server, disconnects it after caching and verifies offline playback through a Web Audio analyser. It also checks the nine fights, bonus levels and crown persistence.

## Shell build with the original application ID

The shell script creates a debug key if none exists. It requires Android SDK build-tools `35.0.0`, `platforms/android-35`, JDK 11+, and Python 3:

```bash
./build_apk.sh
```

## Project structure

- `index.html` redirects the GitHub Pages site to the game in `web/`.
- `web/` contains the Canvas game, installable web app, offline cache, artwork, fonts and 207 local voice clips.
- `android/` contains the Java WebView wrapper, icons and Android build configuration.
- `tests/` contains the game simulations and browser checks.
- `releases/` contains the Android preview, gameplay trailer, poster and a source-only ZIP. The ZIP omits this directory and all signing keys.

The [version 5 snapshot](https://github.com/SagePeeker/hold-and-hustle/tree/041bd70098ff8dca07a19162af0b223423116c08) preserves the earlier build and documentation.
