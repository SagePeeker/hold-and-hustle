# Hold & Hustle v8 | What changed and why

The goal was to make a short session worthwhile, let players learn from a loss and give a new save more interesting choices. The evidence below combines public discussions, developer notes, design research and repeatable game simulations. The online material is a targeted sample. We had no private account data, complete social feed or player analytics for this game.

## The change we measured

With a new save, adding two perks increased the number of distinct final perk combinations observed from **34 to 297** over the same 1,000 seeds. Soft Landing restores 16 Zen after a hit. Pocket Change cuts the Dash cooldown by 0.65 seconds on a DIP. Together they form Grace Period, which removes 24 Rush on Flex. Choose a starter in Stockroom → Quirk or steer the early offers with Focus.

| Draft pool | Ordered opening pairs seen | Distinct final sets of perks and ranks | Picks | Rerolls that left the entire deal unchanged |
| --- | ---: | ---: | ---: | ---: |
| Control, 4 starter perks | 12 | 34 | 16,000 | 0 |
| v8, 6 starter perks | 30 | 297 | 16,000 | 0 |
| Control, 18 unlocked perks | 299 | 1,000 | 16,000 | 0 |
| v8, 20 unlocked perks | 351 | 1,000 | 16,000 | 0 |

Each row uses seeds 1 through 1,000, 16 successive draft picks per seed, one banish per run and 4,722 rerolls. At a boss the script selects an enemy advantage. It serializes and restores the build after every choice. Draft cards are chosen by a seeded random policy, with the same decision sequence for each matching seed. We count the final perk IDs and ranks after sorting, ignoring acquisition order, debt, treat and contract differences. This isolates one measure of variety. The control is the same v8 draft logic with the two new starter perks and their Duo removed. It is an experimental comparison within v8.

All 32,000 picks in the shipping pools completed with four distinct choices per draft. These are simulations of card selection. They do not establish human preferences, player retention, difficulty balance or the number of builds that are competitive.

## How public evidence informed the design

- **Short sessions.** In [r/AndroidGaming](https://www.reddit.com/r/AndroidGaming/comments/1pyrgcm/looking_for_an_endless_game_playable_onehanded_in/), a parent wanted one-handed play with flexible session lengths. Android documents how [activity interruptions and process loss](https://developer.android.com/guide/components/activities/activity-lifecycle) can disrupt a session. Endless and Daily now have separate local saves. A checkpoint captures the start of a wave, including the original gear and unspent draft tools. If the game is closed during a draft, the preceding wave can be replayed. Daily checkpoints expire at midnight UTC.
- **Choice with limits.** [Players discussing rerolls](https://www.reddit.com/r/roguelites/comments/1wcsi6w/no_more_rerolls/) disagree about the value of steering a build. Too much control can make successive runs feel the same. We chose two rerolls and one banish with a visible replacement. Each boss restores one reroll up to a cap of two. Daily uses deterministic streams so a reroll leaves future maps intact. These numbers are tuning decisions.
- **Training and challenge.** Developer notes on [boss practice](https://deadcells.com/patchnotes/25) and [Motion Twin’s October 2022 Twitter announcement preserved by Gamer Digest](https://gamerdigest.com/dead-cells-boss-rush-update/) illustrate two distinct uses for existing bosses. Direct access to the [original Twitter post](https://twitter.com/motiontwin/status/1577690293838745603) was unavailable. The archived announcement provides a feature precedent and cannot establish audience sentiment. In Hold & Hustle, one fight can be rehearsed for free or linked into original 3-, 4- and 7-boss timed circuits. Best times and damage-free clears are local.
- **Understanding a loss.** Players [discussing damage recaps](https://www.reddit.com/r/PathOfExile2/comments/1y9q1ms/path_of_exile_2_death_recap/) distinguish the last blow from everything that set it up. A [CHI study of over 45,000 players in three games](https://grail.cs.washington.edu/wp-content/uploads/2015/08/andersen2012tio.pdf) found that the usefulness of tutorials varied with complexity. We put one counter on the defeat screen with an expandable three-hit history. The study did not test this exact feature.
- **Comfort and readability.** [Xbox guidance on motion](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117), [redundant cues](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103), [Android touch targets](https://developer.android.com/guide/topics/ui/accessibility/apps) and [a developer accessibility changelog](https://deadcells.com/patchnotes/29) informed separate controls for motion and flashes, high-contrast warnings and vibration. The reduced-motion preference follows the system by default. The game keeps collision timing intact. We have not evaluated clinical photosensitivity or certified accessibility compliance.

## Verification

- 69 Node tests passed. A simulated player used movement, HOLD and Flex to beat all seven bosses with maxed upgrades at 30, 60 and 120 Hz.
- Three Chrome suites covered offline cache and audio byte ranges, saved-game migration and progression, input and pause, practice, recovery from a malformed checkpoint, rerolls and banishing, plus independent wave 2 Daily and wave 1 Endless saves after reload. The progression test injects win events to isolate the reward code. The separate Boss Rush test uses real engine inputs and accelerated simulation. The seven-boss run finished in 178.15 simulation seconds with campaign rewards unchanged.
- The Android preview was compiled, aligned and checked for v2 and v3 signatures. The manifest requests vibration only. Physical device testing and measurements of frame rate, thermal load and battery use are still open.
- Records holds the last 12 completed results on the device. Nothing is sent to a server. A useful next playtest would check whether players resume a run after an interruption, use the damage tip on a retry and find the new starter options worthwhile.

## Reproduce the shipping build checks

Use a recent Node.js release. The browser checks also require Playwright with Chromium or a local Chrome path set in CHROME_PATH. In PowerShell, run the following from the source root.

```powershell
node --test tests/*.test.cjs
$env:HH_STRESS_SEEDS = '1000'
node --test --test-name-pattern 'seed sweep' tests/runs.test.cjs
node tests/browser.cjs
node tests/edition.cjs
node tests/trials.cjs
```

For the comparison pool, use a separate source copy. Omit the two perk rows named cushion and pocket and the Grace Period row from web/runs.js. Change the displayed pool labels in the sweep from 20 and 6 to 18 and 4, then run only the seed sweep. The current shipping files include both perks.
