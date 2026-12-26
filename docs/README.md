# Documents

`AGENTS.md` at the root holds what every task needs; rules by concern are under `.claude/rules/`. `docs/v9/` is the contract for `master`. The app on the branch `v1` is reference only, never followed for v9 work.

## Start here

| File | Holds |
|-|-|
| `v9/ARCHITECTURE.md` | what the system is: invariants, topology, repo map, stack, room model, server, data model, HTTP API, client, testing, cutover |
| `v9/UX.md` | what the product does: the room, flows, the reveal, the table arena, accessibility, copy, languages, the site |
| `v9/protocol.md` | the exact room protocol: frames, commands, events, rejection reasons, close codes |
| `development.md` | toolchain and versions, check tiers, the test kit, boundaries, ports, CI |
| `v9/ENGINEERING.md` | how work goes: targets, code patterns, what a script enforces, the factory, basalt-ui |

## Decisions and plan

| File | Holds |
|-|-|
| `v9/STRATEGY.md` | why each choice was made and what was rejected, with the owner's rulings by date |
| `v9/PLAN.md` | the rules and the four stages of the plan in prose |
| `plan/` | one folder per plan: `v9/` holds the rows factory leads build, one file per row, done rows under `done/`, and wins over `v9/PLAN.md`; `analytics/`, `launch/`, `site-night/`, `sweep*/` and `upkeep/` hold their own |

## Build and ship

| File | Holds |
|-|-|
| `shipping.md` | the two branches, redeploying v1, Vercel, branch protection, releases, verify and monitor |
| `v9/TABLE-BRIEF.md` | the brief every table arena entry gets, complete on its own |
| `v9/ARENA.md` | the table arena's record: its outcome, how an entry is scored, the gallery |
| `v9/CUTOVER.md` | the runbook of the switch from v1 to v9: before the window, the window step by step with checks and rollbacks, the 14 days after |
| `v9/glossary-i18n.md` | the room's fixed terms, one word per thing, in six languages |
| `img/round.webp` | the recording in the root `README.md`, at most 500 kB (`apps/site/scripts/readme.test.ts`). To record again: `make arena-score ENTRY=table`, take the `9-split-reveal` webm the scorecard writes (gitignored) at 12.5 fps and 960 px wide with ffmpeg, drop the blank and fading frames at the start, join the frames with `img2webp -loop 0 -lossy -q 80 -m 6 -d 80`, the last held 3 s |

## Site

| File | Holds |
|-|-|
| `site-look.md` | how `apps/site` takes basalt-ui's site profile: layout, header and footer, tokens, theme, scripts |
| `site-content.md` | the rules for the site's comparisons, glossary, guides and the page on how it is built |
| `site-stats.md` | the analytics page: its layout, build-time snapshot, islands and browser test |
| `site-facts.md` | the facts of `apps/site` by label: strings, look, legal pages, articles, blog, head, edge, crawl files; read from `apps/site/AGENTS.md` |
| `landing-build.md` | the landing page's game, dealer, table islands and result card; read from the landing `AGENTS.md` |

## Folders

| Folder | Holds |
|-|-|
| `v9/research/` | the research runs, one file each; its `README.md` is the index with status. `STRATEGY.md` and `ARCHITECTURE.md` win where a report disagrees |
| `v9/evidence/` | the measured claims, one file each; code that depends on one names it |
| `design/` | the site pages' design notes and article research, the owner's verdicts (`verdicts.md`) and the shelf of finds (`shelf.md`) |
| `v9/diagrams/`, `v9/img/` | the SVG figures that `ARCHITECTURE.md` and `UX.md` embed |
| `archive/` | finished dated work, read only: `archive/2026-12-maturation/` holds the maturation cycle, its audits and its `review.md` |
