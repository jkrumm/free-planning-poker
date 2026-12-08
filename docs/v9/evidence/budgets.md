# Budgets

The speed targets that fail a pull request. `make budgets` runs all of them and prints each number beside its limit; it needs Docker, because the room is measured on the image users self-host.

## The gates

| Budget | Limit | Tool and config | Runs in CI |
|-|-|-|-|
| Room entry JavaScript | 180 kB gzip | size-limit, `apps/room/.size-limit.js` (`make size-room`) | job `check`, inside `make check`'s build |
| Room JavaScript before the first seat | 300 kB gzip | the same | the same |
| A site page's JavaScript outside islands | 12 kB gzip | size-limit, `apps/site/.size-limit.js` (`make size-site`) | job `site`, inside `make site` |
| Site lab run: `/`, `/guide`, `/self-hosting` (mobile), `/` (desktop) | LCP 2000 ms, CLS 0.1, TBT 200 ms | Lighthouse CI, `scripts/budgets/lighthouserc.cjs` (`make lab-site`) | job `site` |
| Room shell lab run: `/room`, `/room/<fresh slug>` (mobile) | the same | the same (`make lab-room`) | job `lab-room` |

kB are thousands of bytes.

## What counts

- **Room entry.** The shell's module script and every chunk it preloads (`apps/room/scripts/budget.ts`), 41 files today. A route, a language's catalogue, the feature registry and the table load on demand and are not counted. A heavy import into the room's own chunks is the next gate's.
- **To the first seat.** The entry, then the room's route, the table's route, the feature registry, the table and the English catalogues, each with its static imports (`firstSeatFiles` in `apps/room/scripts/budget.ts`, from Vite's manifest), 109 files today. What a feature does not draw with the first seat (panels, settings, sheets, the command palette, dialogs) is a chunk behind `deferred` (`apps/room/src/shell/deferred.tsx`): fetched after the table is drawn. The figure is of the static graph at a phone's width, so a `deferred` part drawn with the first seat loads unseen: from 1100 px the panels are, and neither gate counts them.
- **Site pages.** Every inline script that is not data, and every script file of the build that the page names, with its static imports, outside `<astro-island>`. All four outputs of the build are measured; the fixture builds carry Umami's inline hook, as a production deploy with analytics does.
- **Umami's tracker** is not counted: Umami serves it under `/api/u`, so no pull request changes it. At about 4 kB the largest page would still be under the limit with it.

## Lab profile

Lighthouse's default mobile profile: a mid-range phone (412 x 823 px at 1.75 device pixels) on simulated slow 4G (150 ms round trip, 1.6 Mbit/s) with the CPU slowed four times, in Playwright's headless shell. The landing page also runs with Lighthouse's desktop preset. Each URL runs three times and the median of each figure is held to its limit. The site is served from `apps/site/dist/beta`, text gzipped; the room from the API image and `deploy/compose.yml`, which compresses nothing (the beta host's edge does, so the lab is the harder case).

## The blocking-time bound

A lab run has no interaction, so it measures no INP, the figure real visits are held to (200 ms, `../UX.md`, Being found). Total blocking time is the lab's stand-in: what each main-thread task takes beyond 50 ms, added up. The bound is 200 ms, the "good" threshold web.dev gives for TBT on mid-range mobile hardware; it means no single task of the load is longer than 250 ms. It is a ceiling, not a promise about an interaction.

A tighter bound would fail on the runner rather than on the code. In seven hosted runs of the unchanged room shell on 2026-12-07, the median TBT of `/room/<fresh slug>` was 56 to 93 ms six times and 186 ms once; `/room` was 34 to 58 ms and 116 ms in the same run. Each line prints Lighthouse's benchmark index, the host's speed as it measured it.

## Numbers

Measured on 2026-12-07 on the development host.

| Budget | Now | Limit | Headroom |
|-|-|-|-|
| Room entry JavaScript | 148.56 kB | 180 kB | 31.44 kB |
| Room JavaScript before the first seat (2026-12-08; 546.96 kB before) | 293.72 kB | 300 kB | 6.28 kB |
| Site JavaScript, largest page (landing, with analytics) | 7.42 kB | 12 kB | 4.58 kB |
| Site JavaScript, every other page | 3.56 kB at most | 12 kB | 8.44 kB |

| Lab run (median of 3) | LCP | CLS | TBT |
|-|-|-|-|
| `/` mobile | 1358 ms | 0.000 | 4 ms |
| `/` desktop | 325 ms | 0.000 | 0 ms |
| `/guide` | 909 ms | 0.000 | 0 ms |
| `/self-hosting` | 905 ms | 0.000 | 0 ms |
| `/room` | 1806 ms | 0.086 | 12 ms |
| `/room/<fresh slug>` | 1805 ms | 0.000 | 11 ms |
| Limit | 2000 ms | 0.1 | 200 ms |

On hosted CI runners (`ubuntu-24.04`) the same day, the unchanged build gave the same LCP within 10 ms and CLS exactly, and TBT as in the section above.

The thinnest margins are the room shell's: LCP 195 ms, CLS 0.014 on `/room`, and TBT 14 ms on the one slow runner.

## Proof that each gate fails

Each regression was planted on a scratch branch, ran in CI on 2026-12-07 and was closed unmerged. The job `ci` failed in all four.

| Planted | Run | Failing job | What it printed |
|-|-|-|-|
| `basalt-ui/charts` imported into the room's entry | 47924832997 | `check` | room entry, 42 files: 338.47 kB / limit 180.00 kB OVER |
| 15 kB script outside an island on `/guide` | 47924995312 | `site` | guide.html (production, beta): 16.33 kB / limit 12.00 kB OVER |
| A 300 px block inserted above the room after load | 47925024332 | `lab-room` | `/room`: CLS 0.365 / limit 0.100 OVER |
| A 300 ms task after the room shell's first frame | 47925049545 | `lab-room` | `/room`: LCP 7563 ms OVER, TBT 1000 ms OVER |

The first-seat gate came later and was proven on the development host on 2026-12-08: with the Insights panel imported statically, `make size-room` printed room to the first seat, 120 files: 446.61 kB / limit 300.00 kB OVER and failed.

## Not covered

The room's two figures are of the build. In a browser (Chromium against a local stack, 2026-12-08, a returning player) the first seat was preceded by 110 script files and 293 kB gzip at 360 px, and by 129 files and 467 kB at 1440 px, where the panels and their charts stand beside the table; on 2026-12-07 it was 97 files and 545 kB at 360 px. Whether 180 kB should cap the wider set is the owner's open decision.

## Time in CI

The size gates take under a second each. Job `site` grew from 67 to 81 s to 183 to 187 s with the twelve lab runs, and job `lab-room` takes 104 to 128 s beside the end-to-end shards. Neither is on the longest path of a run, which is job `ui` (705 to 963 s on 2026-12-07), so a pull request's wall clock does not move. That clock was already 15 to 20 minutes, over the 8 minutes of `../ENGINEERING.md`, Targets.

## What it replaced

`apps/room/scripts/budget.ts` as a script of its own, `apps/site/test/script-budget.ts` with its two tests (which did not count a script file the page names), and `apps/site/scripts/lighthouse.ts` (`make site-lighthouse`, landing page only). The 12 kB test of a page's HTML stays: it is a different budget.
