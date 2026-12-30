# Budgets

The speed targets that fail a pull request. `make budgets` runs all of them and prints each number beside its limit; it needs Docker, because the room is measured on the image users self-host.

## The gates

| Budget | Limit | Tool and config | Runs in CI |
|-|-|-|-|
| Room entry JavaScript | 180 kB gzip | size-limit, `apps/room/.size-limit.js` (`make size-room`) | job `check`, inside `make check`'s build |
| Room JavaScript before the name field | 200 kB gzip | the same | the same |
| Room JavaScript before the first seat | 335 kB gzip | the same | the same |
| A site page's JavaScript outside islands | 12 kB gzip | size-limit, `apps/site/.size-limit.js` (`make size-site`) | job `site`, inside `make site` |
| A site page's first paint: its HTML, blocking stylesheets and preloaded fonts | 92 KiB gzip | `apps/site/test/budget.site.test.ts` (`make site`) | job `site`, inside `make site` |
| Site lab run: `/`, `/guide`, `/self-hosting` (mobile), `/` (desktop) | simulated: LCP 2000 ms, CLS 0.1, TBT 200 ms; slowed line: LCP 2000 ms, CLS 0.1 | Lighthouse CI, `scripts/budgets/lighthouserc.cjs` and `lighthouserc.line.cjs` (`make lab-site`) | `nightly.yml`, job `lab-site` |
| Room shell lab run: `/room`, `/room/<a room just made>` (mobile) | simulated: the same; slowed line: LCP 8500 ms, CLS 0.1 | the same (`make lab-room`) | `nightly.yml`, job `lab-room` |

kB are thousands of bytes.

## What counts

- **A site page's first paint.** The HTML as served (islands and language links included), every `<link rel="stylesheet">` but a print one, and every preloaded font, each gzipped. A font the stylesheet only names loads after the paint and does not count. The limit is 92 KiB, raised from 90 KiB on 2026-12-29 by a default the owner can revert: basalt-ui 3.75.0 styles its parts for UI SDK, and the Chinese landing page measured 92,761 bytes. Before that: the largest page (the Chinese landing page) measured 90,269 bytes on 2026-12-23 on basalt-ui 3.49.0, which leaves unused static styling out of the built stylesheet (92,616 bytes on 3.47.1). The measured figure is evidence only.

- **Room entry.** The shell's module script and every chunk it preloads (`apps/room/scripts/budget.ts`), 20 files today. A route (the room's holds the feature registry), a language's catalogue and the table load on demand and are not counted. A heavy import into the room's own chunks is the next gate's.
- **To the first seat.** The entry, then the room's route (which holds the feature registry), the table's route, the table and the English catalogue, each with its static imports (`firstSeatFiles` in `apps/room/scripts/budget.ts`, from Vite's manifest), 49 files today. The join screen is counted too, though a device with a name never draws it. What a feature does not draw with the first seat (panels, settings, sheets, the command palette, dialogs) is a chunk behind `deferred` (`apps/room/src/shell/deferred.tsx`): fetched after the table is drawn. The figure is of the static graph at a phone's width, so a `deferred` part drawn with the first seat loads unseen: from 1100 px the panels are, and neither gate counts them.
- **Site pages.** Every inline script that is not data, and every script file of the build that the page names, with its static imports, outside `<astro-island>` (what the page passes into an island as a slot counts). All five outputs of the build are measured, `published` (every language, for the parity probe) with the fixture and deploy builds; the fixture builds carry Umami's inline hook, as a production deploy with analytics does.
- **Umami's tracker** is not counted: Umami serves it under `/api/u`, so no pull request changes it. At about 4 kB the largest page would still be under the limit with it.

## Lab profile

Lighthouse's default mobile profile: a mid-range phone (412 x 823 px at 1.75 device pixels) on simulated slow 4G (150 ms round trip, 1.6 Mbit/s) with the CPU slowed four times on a host of benchmark index 3500 and in proportion on any other (below), in Playwright's headless shell. The landing page also runs with Lighthouse's desktop preset. Each URL runs three times and the median of each figure is held to its limit. The site is served from `apps/site/dist/beta`, the room from the API image and `deploy/compose.yml`. Both lab servers gzip text, as the public host's edge does (`scripts/budgets/edge.ts`): the API itself compresses nothing.

## Two passes: simulated and slowed line

Every URL runs twice. The simulated pass loads the page unthrottled and computes what a slow phone would have seen. On 2026-12-22 it reported 909 ms for `/guide`, where a really slowed line measured 1.7 s, so it did not see that the preloaded fonts delayed every page. The slowed-line pass slows the line and the CPU for real (Chrome's DevTools throttling): 562.5 ms added to each request and 1.47 Mbit/s down, Lighthouse's figures for the same slow 4G; the desktop run takes 150 ms and 9.2 Mbit/s. It holds LCP and CLS. It holds no blocking time: the figure spreads widely between hosted runners, and the faster ones, which are slowed more, measure the landing page at or over the simulated pass's 200 ms.

The landing page's blocking time on the slowed line, ten hosted runners, each the median of three loads:

| `/` mobile | loads with a figure | median of ten | range |
|-|-|-|-|
| before (run 51207492585) | 27 of 30 | 309 ms | 253 to 392 ms |
| the demo resting off screen, alone | 30 of 30 | 283 ms | 259 to 403 ms |
| and sections laid out as they near (run 51219733214) | 30 of 30 | 137 ms | 101 to 269 ms |

A load had no figure when the demo, playing under the fold, left Lighthouse no quiet window; most of the time itself was the first layout of the whole page.

Ten runs on hosted runners (`ubuntu-24.04`, run 51152183521, 2026-12-22), each the median of three loads:

| Slowed line | LCP, ten medians | CLS | Limit on LCP |
|-|-|-|-|
| `/` mobile | 1672 to 1706 ms | 0.002 | 2000 ms |
| `/guide` | 1622 to 1656 ms | 0.038 | 2000 ms |
| `/self-hosting` | 1515 to 1552 ms | 0.014 | 2000 ms |
| `/` desktop | 522 to 665 ms | 0.006 | 2000 ms |
| `/room` | 7823 to 7868 ms | 0.011 | 8500 ms |
| `/room/<fresh slug>` | 6559 to 6592 ms | 0.001 | 8500 ms |

The room's figures were taken before the room lab gzipped its text (`asEdge` in `scripts/budgets/lighthouse.ts`), so its 8500 ms limit is not yet measured on the gzipped lab; re-measure before tightening it.

## The CPU slowdown

Total blocking time is simulated: each task's time on the host, times the slowdown. At a fixed four times, the same build measured 62 to 79 ms on `/room/<fresh slug>` on hosted runners of benchmark index about 3500 and 157 to 204 ms on those of about 2500 (2026-12-07 and 08), and run 47968671977 failed at 204 ms. So each mobile run first loads one page three times, takes the median benchmark index and slows the CPU `4 x index / 3500` times, held between 2.5 and 10 (`scripts/budgets/calibration.ts`). Every runner then simulates the phone that the faster class simulated before, and the limits did not move. On a runner of the slower class that is less slowdown than before. Each line prints the benchmark index and the slowdown applied.

## The blocking-time bound

A lab run has no interaction, so it measures no INP, the figure real visits are held to (200 ms, `../UX.md`, Being found). Total blocking time is the lab's stand-in: what each main-thread task takes beyond 50 ms, added up. The bound is 200 ms, the "good" threshold web.dev gives for TBT on mid-range mobile hardware; it means no single task of the load is longer than 250 ms. It is a ceiling, not a promise about an interaction.

Run 47983422626 (2026-12-08) measured one image in ten `lab-room` jobs with the calibrated slowdown. All passed, with the two URLs' median TBT between 40 and 87 ms, 113 ms or more under the limit: on benchmark 2493 (2.85x) 50 and 65 ms, on 2920 (3.34x) 42 and 43 ms, on six runners of 3454 to 3568 (3.95x to 4.08x) 40 to 74 ms, on 4004 and 4319 (4.58x, 4.94x) 54 to 87 ms.

## Numbers

Measured on 2026-12-07 on the development host.

| Budget | Now | Limit | Headroom |
|-|-|-|-|
| Room entry JavaScript (2026-12-22, modules shared by 16 and more merged, the room's rules and basalt-ui's first-seat parts one chunk each, `apps/room/vite.config.ts`) | 162.99 kB | 180 kB | 17.01 kB |
| Room JavaScript before the name field of a room link (2026-12-22, the frame and table now load after the join screen has mounted; 242 kB with the groups as they were) | 186.28 kB | 200 kB | 13.72 kB |
| Room JavaScript before the first seat (2026-12-29, basalt-ui 3.75.0 draws its parts on UI SDK alone and no Base UI is left in this set; the menu and popover of the bar are still drawn with the first seat; limit raised from 325 kB by a default the owner can revert) | 330.26 kB | 335 kB | 4.74 kB |
| Before that: room JavaScript before the first seat (2026-12-28, basalt-ui 3.68.0 loads UI SDK beside Base UI; limit raised from 305 kB by a default the owner can revert, to come down once basalt-ui ships one runtime, issue_12490) | 321.04 kB | 325 kB | 3.96 kB |
| Before that: room JavaScript before the first seat (2026-12-22, the room header drawn by the root while a room loads; the owner raised the limit from 300 kB for it) | 300.23 kB | 305 kB | 4.77 kB |
| Before that: room JavaScript before the first seat (2026-12-22, the same build as the entry above) | 299.07 kB | 300 kB | 0.93 kB |
| Before that: room JavaScript before the first seat (2026-12-22, the join screen's table included; 308.33 kB with the groups as they were) | 294.07 kB | 300 kB | 5.93 kB |
| Before that: room entry JavaScript (2026-12-11, modules shared by 15 and more merged and the popup libraries one chunk, `apps/room/vite.config.ts`; one catalogue chunk per language) | 162.89 kB | 180 kB | 17.11 kB |
| Before that: room JavaScript before the first seat (2026-12-11, the same build; 298.63 kB with a chunk per catalogue file and popup module, 295.24 kB with the catalogues alone merged) | 291.22 kB | 300 kB | 8.78 kB |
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

**An address no room holds is not measured.** Until 2026-12-22 the second room URL was one, because every address drew the same join screen. Now the lookup's answer replaces that screen with "No room here", whose sentence is the larger paint, and Lighthouse's simulated line then counts every script of the page before it: LCP 8559 ms (run 50952840644), where a first paint that nothing larger follows reads as 1.8 s with the same scripts. The gate therefore opens a room it has just made, the join screen that nearly every guest meets.

**A frame that is no content.** The frame `index.html` draws before any file has come is made of plain boxes. It was drawn in SVG until 2026-12-22, which made it the first contentful paint, ahead of the first text. The simulated largest paint then counted every file that had arrived by the time the text showed, the room's chunks and both fonts among them: 6.0 to 8.4 s on `/room` and `/room/<slug>` (nightly run 51005803814), against 1.8 s with the boxes. `apps/room/test/head.test.ts` keeps SVG and images out of the frame and CSS images out of the page, because the lab runs only nightly.

**The room's largest paint has two readings.** Lighthouse bills every script of the entry to the first paint in a run whose browser finishes parsing the page and evaluates the app's module in one task, which the stylesheet at the end of the body makes a matter of timing: about one run in eight on hosted runners (traces of run 51166420816). Uncompressed, the two readings were 1.95 s (stylesheet and fonts alone) and 3.8 to 4.0 s, so a median of three failed at random (run 51122814655). Gzipped, as visitors get it, they are about 0.9 and 1.9 s: 72 runs on 12 runners, none above 1871 ms (run 51167666313). The higher one is the figure to watch, with about 130 ms to the limit.

The thinnest margins are the room shell's: LCP 195 ms, CLS 0.014 on `/room`, and for TBT the 113 ms of run 47983422626.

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

The size gates take under a second each. Job `site` grew from 67 to 81 s to 183 to 187 s with the twelve lab runs, and job `lab-room` takes 104 to 128 s beside the two end-to-end shards of that time. The lab jobs are nightly only; the slowed-line pass doubles their runs, to about five minutes for `lab-site`. Neither is on the longest path of a run, which is job `ui` (705 to 963 s on 2026-12-07), so a pull request's wall clock does not move. That clock was already 15 to 20 minutes, over the 8 minutes of `../ENGINEERING.md`, Targets.

## What it replaced

`apps/room/scripts/budget.ts` as a script of its own, `apps/site/test/script-budget.ts` with its two tests (which did not count a script file the page names), and `apps/site/scripts/lighthouse.ts` (`make site-lighthouse`, landing page only). The test of a page's HTML stays (23 kB gzip for every page, raised from 22 kB on 2026-12-30 by a default the owner can revert: the Chinese guide measured 22,542 bytes on basalt-ui 3.77.0): it is a different budget.
