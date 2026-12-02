# Virus Protocol · balance playbook

The runner uses the browser's combat, upgrade, and save rules at 30 Hz. It resolves dialogs immediately and excludes menu time, offline time, and human reaction time. It buys the emitter and basic tuning, repairs under 65 hull, and prefers the specified protocol when the seed offers it. It does not shop for trigger–payload combos. The high-input policy re-aims every five seconds when the nearest enemy suggests a change of at least 15°. Estimated planning time uses an assumed input cost.


## Combat pressure update

Run **node tools/balance.cjs pressure** to compare the same 12 opening-sector seeds with the updated difficulty. The pilot spends on the emitter, tuning, and repairs. Occasional pilots rotate the fleet at the two main front changes. The tactical pilot also pulses tightly grouped formations and interrupts charging bosses.

| Mode | Policy | Wins | Mean final hull |
|---|---|---:|---:|
| Standard | Hands off | 1 / 12 | 0.13 |
| Standard | Two patrol adjustments | 12 / 12 | 80.58 |
| Standard | Patrol adjustments and Pulse | 12 / 12 | 100 |
| Mastery | Hands off | 0 / 12 | 0 |
| Mastery | Two patrol adjustments | 12 / 12 | 53.58 |
| Mastery | Patrol adjustments and Pulse | 12 / 12 | 84.58 |

These are scripted runs in Peripheral Gate. The tactical pilot knows exact positions and timing. Physical-phone play and the revised full-campaign unlock curve still require verification. The figures below document the build before the pressure update.

## Reproduce

~~~powershell
node tools/balance.cjs
node tools/balance.cjs matchups
node tools/balance.cjs campaign occasional 1
node tools/balance.cjs campaign idle 1
node tools/balance.cjs campaign mastery 8
node tools/relic-check.cjs
~~~

## Opening patrols

| Seed | Standing DATA/min | Two signaled orders | Frequent rotation | Orders used |
|---|---:|---:|---:|---|
| 19 | 37.25 | 44.13 | 42.76 | 0 / 2 / 41 |
| 503 | 38.07 | 45.41 | 40.62 | 0 / 2 / 30 |
| 2029 | 38.99 | 47.03 | 43.68 | 0 / 2 / 40 |

Every pilot cleared the first sector. Two signaled orders averaged 19.5% more DATA/min than the standing order. Frequent rotation lost efficiency against this scripted policy. The benchmark rotates both Core routes to compare fleet-wide tactics. The interface lets the player rotate either Core and keep the other on a different front. A poor patrol lost on these seeds with no purchases, but banked two System Cores per attempt. Equipping the opening emitter and restoring a valid patrol cleared seed 19.

On seed 19 the pilot bought its first emitter at 36s, chose a fragment protocol at 92s, received a wing at 135s, drafted at 178s and 265s, and encountered the boss at 315s.

## Progression

| Milestone | Seeded occasional pilot at 1× |
|---|---:|
| First shutdown | 0.10 h |
| Background analysis | 0.48 h |
| Copper Spine clear | 0.78 h |
| Early handoff | 0.99 h |
| Firewall traces | 3.86 h |
| Cold Storage clear | 4.26 h |
| Shield lattice | 7.17 h |
| Resonant fragments | 12.45 h |
| Relay Choir clear | 13.05 h |
| Conditional orders | 17.43 h |
| Mirror Vault clear and Relay command | 29.94 h |
| Null Frontier clear | 32.30 h |

The simulated run policy cleared 316 of 316 runs and ended with 507 extra System Cores. Its path shows where the pacing still leans on repeated wins. Field contracts and randomized builds give players optional goals between the gates. Their effect on retention and the broader build economy requires playtesting.

The relic suite checks functional activation of all 256 trigger–payload pairs and shared cooldowns, all four opening spawn sides, seeded draft diversity, independent route mutation, and preparation of older saves. The Chrome suite checks the actual purchase, route-edit, draft, pause, boss, defeat, payout, reload, and sandbox flows. Pair activation tests are evidence that effects connect. They do not measure each pair's combat strength.
