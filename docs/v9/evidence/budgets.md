# Budgets

The speed targets that fail a pull request. `make budgets` runs all of them and prints each number beside its limit; it needs Docker, because the room is measured on the image users self-host.

## The gates

| Budget | Limit | Tool and config | Runs in CI |
|-|-|-|-|
| Room entry JavaScript | 180 kB gzip | size-limit, `apps/room/.size-limit.js` (`make size-room`) | job `check`, inside `make check`'s build |
| A site page's JavaScript outside islands | 12 kB gzip | size-limit, `apps/site/.size-limit.js` (`make size-site`) | job `site`, inside `make site` |
| Site lab run: `/`, `/guide`, `/self-hosting` (mobile), `/` (desktop) | LCP 2000 ms, CLS 0.1, TBT 150 ms | Lighthouse CI, `scripts/budgets/lighthouserc.cjs` (`make lab-site`) | job `site` |
| Room shell lab run: `/room`, `/room/<fresh slug>` (mobile) | the same | the same (`make lab-room`) | job `lab-room` |

kB are thousands of bytes.

## What counts

- **Room entry.** The shell's module script and every chunk it preloads (`apps/room/scripts/budget.ts`), 30 files today. A route, a language's catalogue, the feature registry and the table load on demand and are not counted. The gate therefore does not see a heavy import into the room's own chunks: see "Not covered".
- **Site pages.** Every inline script that is not data, and every script file of the build that the page names, with its static imports, outside `<astro-island>`. All four outputs of the build are measured; the fixture builds carry Umami's inline hook, as a production deploy with analytics does.
- **Umami's tracker** is not counted: Umami serves it under `/api/u`, so no pull request changes it. At about 4 kB the largest page would still be under the limit with it.

## Lab profile

Lighthouse's default mobile profile: a mid-range phone (412 x 823 px at 1.75 device pixels) on simulated slow 4G (150 ms round trip, 1.6 Mbit/s) with the CPU slowed four times, in Playwright's headless shell. The landing page also runs with Lighthouse's desktop preset. Each URL runs three times and the median of each figure is held to its limit. The site is served from `apps/site/dist/beta`, text gzipped; the room from the API image and `deploy/compose.yml`, which compresses nothing (the beta host's edge does, so the lab is the harder case).

## The blocking-time bound

A lab run has no interaction, so it measures no INP. Total blocking time adds up what each main-thread task takes beyond 50 ms, so TBT of at most 150 ms means no single task of the load is longer than 200 ms, the INP threshold for a real visit (`../UX.md`, Being found). It is a ceiling, not a promise: an input that lands on the longest task still has its handler and paint to add. A tighter figure would sit inside the spread between a laptop and a hosted runner.

## Numbers

Measured on 2026-12-07 on the development host.

| Budget | Now | Limit | Headroom |
|-|-|-|-|
| Room entry JavaScript | 146.06 kB | 180 kB | 33.94 kB |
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
| Limit | 2000 ms | 0.1 | 150 ms |

The thinnest margins are the room shell's: LCP 195 ms, and CLS 0.014 on `/room`.

## Not covered

About 545 kB gzip of JavaScript is requested before the first seat of a joined room renders (2026-12-07, Chromium at 360 px against a local stack): the entry's 146 kB, then the room's route, the feature registry with its charts (121 kB) and the sheets, menus and selects. No gate holds that figure; reducing it is its own work.

## What it replaced

`apps/room/scripts/budget.ts` as a script of its own, `apps/site/test/script-budget.ts` with its two tests (which did not count a script file the page names), and `apps/site/scripts/lighthouse.ts` (`make site-lighthouse`, landing page only). The 12 kB test of a page's HTML stays: it is a different budget.
