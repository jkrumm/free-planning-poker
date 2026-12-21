# Audit: test tiers, the check-fast and check budgets, and the friction they cause

Audit of commit `6987e004168d3c338615364a3f420142e5ce7e18` (branch `maturation-2026-12` adds only this folder), 2026-12-09. Read-only on the repository. What I ran is listed under "What was run" at the end. I took no production or beta-host figure, so there is no `audit-tests-live.md`. CI figures come from public GitHub runs, and host figures from `factory read throughput` and `factory read test-failures` on the mini.

## 1. Summary, ranked by simplification gained against risk

| # | Finding | Gain | Risk, size |
|-|-|-|-|
| F1 | The coverage floor (`lines = 0.04`, `functions = 0`) holds only that a file loaded by the unit tier has 4 % of its lines run. Its lowest file is a server-tier file at 4.88 %. It has not moved since 2026-12-03, and it costs coverage instrumentation on every run. | about 6 s per `check-fast` (noisy, two alternating pairs), 131 lines of scripts, one doc section | S. The owner decides, because root `AGENTS.md` says a check is never removed to meet a budget. |
| F2 | `scripts/unit-times.ts` fails `check-fast` on per-file wall time scaled by host load. In two days it caused 3 Issues (5971, 5978, 5982) and 1 fix (`1e3bd302`), and it pushed the room's render tests from 1 file to 20+. That split raises the tier's fixed cost, which works against the 15 s target. | no load-dependent reds; 2 to 4 s of rerun per run; the `EXEMPT`, slack and rerun code goes | S. Owner's call (same `AGENTS.md` line, `docs/development.md` "No test file over 3 s"). |
| F3 | `basalt-ui doctor` is the slowest static step of `check-fast`: 10.4 s and 12.2 s, against 29.7 s for all 21 static commands together. | 10 to 12 s per `check-fast` if it moves to `make check` (CI) | S-M. The owner decides, because `upstream-first.md` and root `AGENTS.md` list doctor in `check-fast`. File the doctor's time upstream as a signal. |
| F4 | The per-frame "floor of the scorecard" loop in `packages/table/src/table.test.tsx` takes about 5.6 of the file's 7.3 s in the tier. `make arena` (CI job `arena`) already renders every frame of every scenario through the same `PokerTable` at 1280 by 800. | the file under 3 s; the last `EXEMPT` entry goes | S (split) or M (delete) |
| F5 | The room's render tests were split by part only to stay under the 3 s gate. Each `apps/room` file pays about 0.19 s of import/setup plus about 0.3 s of first-test warm-up. | estimated 0.5 s of CPU per merged file (unverified until measured) | S, after F2 |
| F6 | Each pull request's `polish` job runs the thumb test at 5, 9 and 30 seats (235 s of test time), while its `screens` test runs 5 and 30. | about 40 s off CI's critical path (job `polish`, 301 s) | S-M |
| F7 | Test helpers written twice: `registerDom` (room, table), `memoryStorage` (3 copies), and the simulator world and socket between `apps/room/test/harness.tsx` and `packages/room-client/test/sim-harness.ts` | fewer copies to keep in step | S for the first two, M for the world |
| F8 | The main checkout fails `check-fast` at `format` on the untracked v1 leftovers `apps/web/.next` and `apps/web/next-env.d.ts` (537 files) | a clean local gate | S, and no repo change is needed |

Not reachable by deletions: the unit tier's 15 s target. The tier spends 94 to 103 s of user CPU at 2 workers (four runs below), so its wall time cannot drop much below about 35 s on a loaded mini or about 26 s on a quiet one (`room-maturity.md`) unless the CPU falls by more than half. This is a target conflict for the owner (2 workers for 2048 MiB against 15 s), not a defect a row can close by trimming.

## 2. Answers to the numbered questions

### Q1. Which steps take the time in `check-fast`

Each command of `check-fast-steps` was timed alone in `/tmp/fpp-mat-wt` through `factory slot run --name "fpp maturation audit" -- /usr/bin/time -p bash -c '<cmd>'`, one after another. The load is the 1-minute load average before each step.

| Step (command) | Wall s | 1-min load |
|-|-|-|
| bun-version | 0.08 | 42.1 |
| tool pins | 0.05 | 42.1 |
| format (oxfmt --check) | 0.26 | 42.1 |
| lint, base config (oxlint --type-aware) | 4.04 | 42.1 |
| lint, apps/api preset | 1.36 | 39.6 |
| basalt-ui lint | 5.88 | 38.9 |
| basalt-ui sync --check | 0.94 | 37.8 |
| **basalt-ui doctor** | **10.42** (12.16 in a second run) | 37.8 |
| messages | 1.31 | 35.6 |
| effect lint | 1.21 | 33.5 |
| tsc, 5 projects | 1.19 + 1.01 + 0.55 + 0.11 + 0.36 = 3.22 | 33.5 to 31.8 |
| boundaries, public scan, e2e cap, basalt-server doctor, check-fragment, changie | 0.27 + 0.37 + 0.03 + 0.07 + 0.03 + 0.15 = 0.92 | 31.8 to 30.2 |
| **unit tests** (with coverage) | **53.85**, 41.14, 50.61 | 29.0, 11.5, 16.1 |
| unit tests without `--coverage` | 34.91, 44.07 | 15.9, 11.5 |
| unit-times (it reran `address-names.test.tsx` alone: 2.0 s) | 4.28 | 23.5 |
| factory files (`factory plan check`, `project check`) | 0.24 | |

The static steps add up to 29.7 s, and the baseline logs fit that: 92 s − 60.1 s and 76 s − 47.4 s leave about 30 s outside the unit step. Ranked: the unit tier is 60 to 65 % of the gate, `basalt-ui doctor` 11 %, `basalt-ui lint` 6 %, base oxlint 4 %. tsc is only 3.2 s for all five projects. The unit step's user CPU is 94 to 103 s in every run (`/usr/bin/time`).

### Q2. The unit step

The unit step I ran first wrote `coverage/unit-junit.xml`: 1,610 tests in 154 files, 53.8 s wall, load 29. The JUnit file the brief named was missing from `/tmp/fpp-mat-wt/coverage`. My last run (50.6 s) has rewritten it.

- **Where the file time goes.** The per-file times add up to 106.5 s, about twice the wall, because 2 workers run. `apps/room` has 56 files and 70.3 s (66 %), `packages/table` 4 files and 16.1 s (15 %), `packages/room-core` 18 files and 7.8 s, `apps/api` 20 files and 4.8 s, everything else 7.5 s.
- **Slowest files.** `packages/table/src/table.test.tsx` 7.92 s, `apps/room/src/features/address/address-names.test.tsx` 5.91, `access/access-room.test.tsx` 5.48, `packages/table/src/feel.test.tsx` 4.73, `packages/room-core/test/sim.test.ts` 4.09, `properties.test.ts` 3.30, `apps/room/src/shell/funnel.test.tsx` 3.12, `shell.test.tsx` 2.60, and then 15 room files between 1.9 and 2.5 s.
- **Slowest tests.** 50 simulator seeds 3.68 s, 1000 property runs 3.26 s, "another seat's display name reaches an untouched field…" 2.88 s, "Invite copies the link…" 2.26 s, "the timer at zero…" 2.14 s, "a spectator may book a name…" 1.85 s, "consensus cards return…" (feel) 1.73 s, and the 30 per-scenario floor tests of `table.test.tsx` at 0.06 to 0.40 s each.
- **What the room and table files spend.** The test bodies, not the preload. The suite time minus the test time (imports, `beforeAll`, the Lingui/Babel preload) is 10.6 s across 56 room files, a median of 0.19 s per file, and 1.6 s across the 4 table files. In the 38 room files with two or more tests, the first test runs 11.4 s longer than the file's median test (about 0.3 s per file): React, the router and the catalogues warming up in each fresh global. Together that is about 22 s of the 106.5 s, a fixed cost per file. The Lingui preload compiles once into `node_modules/.cache/fpp-lingui` (`apps/room/test/lingui-bun.ts`, `lingui-cache.ts`), and a cache hit is cheap. The rest is renders, `act` and `world.advance` through whole apps: 62.0 of the 69.5 s of `apps/room/src` files is in files that open two or more seats (`seatedPair`, `table([...])`, `phoneBeside` or several `openSeat`), and each seat mounts the full app on the real runtime.
- **The 2-worker constraint.** `UNIT_WORKERS = 2` (`Makefile`, "Not more, because the tier is check-fast's memory peak … budget 2048 MiB"). `UNIT_HEAP = BUN_JSC_forceRAMSize=1073741824` makes JavaScriptCore collect sooner. The lingui cache spares each fresh global a Babel compile. `docs/development.md` (Check tiers) measured 2 workers at a 1401 to 1703 MiB peak, 3 workers at 2521 to 2692 MiB (over budget), and 4 workers at 3241 to 3550 MiB. With about 100 s of CPU and 2 workers, the 15 s target is out of reach (see the summary).
- **Tests that prove at the unit tier what another already proves:**
  - Confirmed: the per-frame loop of `table.test.tsx` (`table.test.tsx:393-428`) against `apps/arena/src/entries.test.tsx:24-48`. The arena test renders every frame of every scenario of entry `table`, which is `export { entry } from '@fpp/table'` (`arena/entries/table/index.tsx`), in `make arena`, CI's `arena` job. Its lane covers `packages/table` and `packages/room-core/src` (`.github/lanes`), the only inputs of that render. The unit loop adds the phone and wall containers and the dark theme.
  - Confirmed: `table.test.tsx` renders the last frame of every scenario in every container twice, once in "the table at the end of every scenario" and once in the floor loop, with different preferences (reduced motion and light against full motion and dark), so the two renders are not identical.
  - Unverified overlap: `apps/room/src/shell/shell.test.tsx:13` ("two seats … see every value only after the reveal") proves vote secrecy that `packages/room-core/test/properties.test.ts:602` ((a) secrecy, 1000 runs), the end-state privacy check of `table.test.tsx:118-136` and `e2e/suite/votes.e2e.ts:20` also hold. What only it adds is that the room app's own markup outside the table leaks nothing, which the end-to-end journey also reads. I propose no deletion: the test protects an invariant, and it takes 0.80 s.
  - Not a duplicate: `topics-add.test.tsx:24` (199 topics). Its cap is in `room-core/test/room.test.ts:491`, but the message the person reads is app behaviour.

### Q3. `packages/table/src/table.test.tsx` (3.2 s alone, `EXEMPT` ceiling 5 s)

What it renders (`table.test.tsx`):
- At module level, it plays all 30 scenarios (`playScript`) and renders once to load the lazy result card (lines 74-82).
- 90 end-state tests: 30 scenarios × 3 containers, each a `renderToStaticMarkup`, a happy-dom `DOMParser` parse and a regular-expression privacy scan (lines 92-170). About 1.5 s in the tier.
- 15 tests of the spectator, docked, part, keyHints and light-host cases, plus two source scans.
- 31 tests in "the floor of the scorecard": one colour-literal scan, then one test per scenario that renders every frame in all 3 containers (lines 393-428). That is 259 frames × 3 = 777 server renders: 2.14 s alone at load 19 (`/tmp/fpp-audit-scratch/frames.tsx`, run in a slot) and about 5.6 of the file's 7.3 s of tests in the tier at load 29. The 30-seat scenarios are the costliest: `30-second-vote`, 19 frames, 389 ms.

Two ways under 3 s that keep what it holds:
- **Split, which keeps everything.** Move the `describe('the floor of the scorecard…')` block, bodies unchanged, into `packages/table/src/table-floor.test.tsx`. The floor file is then about 2.1 to 2.5 s alone and the rest about 1 s, and the `EXEMPT` entry is deleted (`scripts/unit-times.ts:23-26`). The cost is one more fresh global: about 0.4 s of import for the table files (suite minus tests is 0.62 s for this file).
- **Delete the per-frame loop, which drops two containers per frame.** `make arena` holds "every frame renders" at 1280 by 800 on every change to its inputs. What would be lost is a per-frame render at 360 and 1920 px in dark and full motion: the end states at all 3 sizes stay, and `layout.test.ts` holds the geometry for 2 to 30 players in every box. The file then takes about 1 s.

If F2 lands, the ceiling question goes away, and only the tier's total time matters.

### Q4. The other tiers: what each holds that no other does

| Tier | Measured | Holds alone |
|-|-|-|
| Server (`make test-server`, 95 tests, 14 files) | 9.2 to 12.9 s against 20 s (`room-maturity.md`), not re-measured here | real PostgreSQL: the store, migrations, the outage (5 s here, 60 s nightly via `FPP_OUTAGE_MS`), the HTTP and WebSocket contract on Elysia |
| ui (`make ui-test`, 289 cases) | CI 144 and 117 s per shard; the mini 446 s on 1 worker | pixel baselines, axe on screenshots and the pseudo-locale, text overflow in es, fr, zh, pt-BR and pseudo, all on fixed fixtures in the pinned Chromium |
| e2e (12 journeys) | CI 88 s against 90 s | the built image (Compose), real browsers per seat, the API replaced mid-round (`restart.e2e.ts`), frame-level privacy, reload and resume |
| polish (PR subset, 25 tests) | CI job 301 s: Playwright 3.9 min on 2 workers in run 48223002346 | the real stack staged from arena scripts: one thumb at 360 by 640 (hit testing for 44 px), the keyboard-only round, overlays, reveal frame times, screens at 5 and 30 seats in four dressings |

Inside `polish` (run 48223002346, per-test times from the job log): thumb takes 257 s (voting and after the reveal at 5, 9 and 30 seats: 33 to 45 s each, 235 s together), screens 128 s (12 scenarios), overlays 28 s, keyboard 9 s, frames 13 s. The thumb test alone runs at 9 seats in the pull request's subset (`thumb.e2e.ts:141` `[5, 9, 30]`), while `screens` uses `PR_SEATS = [5, 30]` (`screens.e2e.ts:12`). Whether `screens` overlaps CI's `ui` job on a pull request is unverified: `room(scenario.id)` states (`cases.ts:213`) get axe and overflow in the pull request's set only if they are in `SHOTS`, which I did not check.

The mini's 446 s for the ui tier comes from one worker under a 1280 MiB cap (`docs/development.md`, Interface tests). Leads are told to run `STATES=`, so the mini figure binds nobody, and the 150 s budget is CI's.

### Q5. The handovers

- **issue_5971** (`content.test.ts` over 3 s): closed done, 1 of 1 met (0.25 to 0.52 s alone). The fix added a `graceMs` runtime option (`87f9202d`). Still open: the production grace is still the hard-coded `graceMs: 3_000` in `packages/room-core/src/runtime/limits.ts:25`, which other tests can wait on. In this run the file is not among the slow ones. The light lead stalled because the grace was not injectable and moved up: one seat change for a test-time bug.
- **issue_5821** (outage length injectable): closed done, 5 of 5 met (server tier 9.2 to 12.1 s, nightly job `outage` at 60 s). Still open: nothing from its acceptance. Its stall shows the light seat stopping at 26.6 s against 20 s before the 4-worker change.
- **issue_3961** (slot-minutes per closed Issue 0.5): its line stays not met. The metric has also changed under it: since `5cae19a` every `check-fast` counts (its own ship line). Today `factory read throughput --format json` reports `minutesPerClosedIssue` 29.18 over 24 h, 18.72 over 40 h and 25.97 over the 8 h since the memory guard landed, for this repo's slot steps. A 0.5 target cannot be met on that definition. It needs a new target from the owner, or the old metric back, not another row.

### Q6. Friction for the leads

- **The 3 regressions** (`factory-closed-issues.json`): 6083 and 6082 (twice) are beta-host deploy and monitoring alerts, not test tiers.
- **The 4 stalls:** 6084 (quota window) and 5767 (basalt adoption scope) are not test tiers. 5971 and 5821 are test-time stalls of the light seat, each moved up to the lead seat.
- **The 34 not-met lines** (`factory-not-met.txt`): 12 are about the tiers. 13 (#5984, 1 of 10 clean runs), 14 and 16 (#5982 and #5978, not run at load 8 to 15), 18 to 20 (#5824, ui-test 171 s against 150 and the case count), 22 (#5823, seed 2035), 25 (#5814, `make check` not run locally), 28 (#5676, not measured yet), 31 (#5566, not reproduced under load), 34 (#5580, a pull request run of 961 s against 8 min), and 11 (#5842, a test file split away before the row). Four of them (14, 16, 28, 31) are lines a lead cannot prove on a shared host, because the outcome depends on load.
- **Flakes, issue_5984:** the e2e job did not fail in any of the 39 `ci.yml` runs on master since the ship (`gh run list --branch master`: 36 success, 3 failures). The 3 failures were `ui (1)` once and `polish` twice, both times "thumb: voting at 5 seats … 360 en: clipped or sideways", marked flaky and red by `failOnFlakyTests` (runs 48216955190 and 48200569005). That flake is open in the polish job. Whether it is issue_6032, which the not-met line of #6021 says was fixed on master, is unverified. `factory read throughput` lists `restart.e2e.ts` as 1 failure in 2 runs over the last 24 h.
- **unit-times' load multiplier:** `hostSlack = max(1, load / cores)` on the mini, ×3 in CI, skipped on step hosts (`scripts/unit-times.ts:33-34`, `:94-97`). At load 12 or below on 12 cores there is no slack, but a file alone runs 3.2 to 4.1 s at load 8 to 15 (#5978). So the gate goes red at moderate load and green at high load, and every red reruns the file alone. It took 3 Issues and about 2 h of lead time in two days (5971, 5978, 5982: 46, 40 and 36 min elapsed).
- **Failed slot runs:** over 24 h, 275 of 825 slot steps of this repo failed (290 of 1109 slot-minutes, `tests.byProject`). Over 40 h, 412 of 1459. Of the 50 failed runs `factory read test-failures --hours 40` lists, 9 `check-fast` runs stopped before any test ran, at a static step (which one is not recorded), and 6 failed in tests, 3 of them in `cases.test.ts`. One of the 9 is the main checkout at `6987e004` at 18:42 UTC, which is Q9.
- **The idea of a step-class bun at a 109,568 MiB peak:** `factory read throughput --format json --hours 40` shows it as a `bun` of class `step`, repo `free-planning-poker`, 109,568 MiB peak, 212 minutes, 72,704 MiB grown. The 24 h window (from 2026-12-08 18:55 UTC) shows 17,408 MiB and a lead-class `bun` at 57,344 MiB. The host timeline has swap spikes to 82.7 GiB at 2026-12-08 18:00 and 43.9 GiB at 20:00. `scripts/test-memory-guard.ts` landed at 2026-12-09 10:52 UTC (`27f39f24`, `194f5400`), after all of these. Since then (`--hours 8`), no `bun` of this repo is among the top processes, and the largest slot step peaked at 2,444 MiB (`free-planning-poker e2e`). Which step it was is unverified: the sampler records a process name and class, not the step. The slot record's `peakStep` for the 40 h window is "room test" at 7,567 MiB (2026-12-08 16:18, `factory/5835-1`), the same mechanism as the 2026-12-08 incident of `docs/development.md` (a failing matcher on a happy-dom node).
  - **Coverage by the guard:** it is a `[test] preload` in `bunfig.toml`, so it bounds every `bun test` process (unit, server, site, arena, planted) and each `--parallel` worker. It does not bound `bun <script>` or `bun run` steps, such as `bun e2e/suite/run.ts`, `bun apps/room/test/ui/run.ts`, `bun run sim` or the Vite builds. If the 109 GiB process was a `bun test`, it is covered now. If it was a script, it is not.

### Q7. The coverage floor and the planted tests

- **`coverageThreshold = { lines = 0.04, functions = 0 }`** (`bunfig.toml`). The lines floor holds that every product file the unit tier loads has at least 4 % of its lines run. Loading a module runs its top level, so in practice it fails only for a file that is imported and almost nothing else. Today the lowest files are server-tier files: `apps/api/src/app/history.ts` 4.88 %, `app/rooms.ts` 8.52 %, `db/topics.ts` 10.38 % (from `/tmp/fpp-mat-wt/coverage/lcov.info`). 10 files have 0 % of their functions. The functions floor of 0 holds nothing. The "only rises" rule has never been used: the floor is unchanged since `b8141daa` (2026-12-03), and its one follow-up commit was a fix for a Bun version mismatch (`9d64c3b1`). The cost is `--coverage` on every run (about 6 s, F1), `scripts/coverage-floor.ts` (70 lines), `scripts/coverage-floor.test.ts` (61 lines) and `docs/development.md` Coverage. Verdict: it blocks work (the Bun mismatch) without holding product behaviour.
- **The planted tests:** `packages/i18n/scripts/messages.planted.test.ts` (in `make check` only, because each case spawns lingui), the interface harness's planted overflow and contrast (`apps/room/test/ui/checks.ui.ts`), the planted literal in `apps/room/test/rules.test.ts` (basalt-ui lint bites, 0.68 s), the planted cases of `apps/api/test/telemetry/content.test.ts` and `packages/telemetry/test/umami.test.ts`, and the site tests (`scripts`, `schema`, `head`). Each proves that a check bites. None of them is a floor that blocks work, and I found no evidence of one failing without a defect. Their bodies were not read in detail (unverified).
- Other floors that block without holding behaviour: the per-file 3 s gate (F2). The memory guard holds a real bound, and I propose to keep it.

### Q8. Test helpers written twice

| Helper | Copies | Same? |
|-|-|-|
| `registerDom` / `unregisterDom` | `apps/room/test/dom.ts:14-26`, `packages/table/test/dom.ts:10-19` | `registerDom` is the same line for line. `unregisterDom` differs: the room's leaves the window open on purpose (`053a55fd`, a router hang) |
| `memoryStorage` | `apps/room/test/harness.tsx:60-67`, `apps/room/test/ui/fixtures.ts:115-122` (fallow: `harness.tsx:64-71` ≈ `fixtures.ts:115-122`), `packages/room-client/test/support.ts:112` (with `items`) | same behaviour, different field name |
| simulator world (store row, `checker`, `network`, `createRoomRuntime` on sim adapters) | `apps/room/test/harness.tsx:74-160`, `packages/room-client/test/sim-harness.ts:74-110` (fallow: `harness.tsx:95-110` ≈ `sim-harness.ts:90-102`) | same steps; the room's adds the cut and restore, rename and React `act` |
| a socket over the simulator's network | `harness.tsx:164-182` (`socketsOf`), `sim-harness.ts:38-58` (`simSockets`) (fallow: `175-182` ≈ `47-54`) | same; the room's records the opened URLs |
| the table's English words | `packages/table/test/messages.ts`, `apps/arena/src/messages.ts:98-138` (fallow) | not mergeable: `boundaries.toml` lets nothing below `apps/arena` import it |
| `packages/test-kit` | `dom-inspect.ts`, `overflow.ts` only | not duplicated |

### Q9. The main checkout fails the format step

Confirmed from `check-fast-base.log` in the snapshot folder: `==> FAILED: format (oxfmt --check)`, "Format issues found in above 537 files", every one under `apps/web/.next/` or `apps/web/next-env.d.ts`. `git status` shows `apps/web/.next/` and `apps/web/next-env.d.ts` untracked. `.gitignore` on master has no `.next/`, and `oxfmt.config.ts` has no `apps/web`. `fpp-analytics/` is untracked too, but no file of it is in the list. The smallest fix needs no repository change: delete the v1 leftover `apps/web` directory in the main checkout (`rm -rf apps/web` there; it holds only `.next`, `next-env.d.ts`, `node_modules`, `tsconfig.tsbuildinfo` and `vercel.json`, none of them tracked on master). This deletes local files in the owner's checkout, so the owner should run it. A repository fix would be one `.gitignore` line (`apps/web/`), which adds a line for something master no longer has, so I do not propose it.

## 3. Findings in detail

### F1. Delete the coverage floor and `--coverage` from the unit step

- **What is there:** `bunfig.toml` `coverageThreshold = { lines = 0.04, functions = 0 }`, `coverageReporter`, `coverageSkipTestFiles` and `coveragePathIgnorePatterns`. `Makefile` `UNIT_COVERAGE = --coverage` and `|| { bun scripts/coverage-floor.ts; false; }` in the unit step. `scripts/coverage-floor.ts` and its test. `docs/development.md` Coverage. The root `AGENTS.md` Validate row ("under a per-file coverage floor").
- **Evidence:** Q7. Unit step timings on the same tree, alternating: with coverage 41.1 s (load 11.5) and 50.6 s (16.1), without 34.9 s (15.9) and 44.1 s (11.5), a difference of about 6 s (≈15 %). The 1-minute load at start does not describe the whole run, so this is noisy (two pairs).
- **The change:** remove those keys and lines, the script and its test, and the doc section. Update the root `AGENTS.md` row in the same commit.
- **What must not change:** the 1,610 tests and their exit code, the JUnit file `scripts/unit-times.ts` reads, and the server, site and arena runs.
- **Risk and size:** S. Removing a check is the owner's call under root `AGENTS.md` ("never met by removing a check"); I flag the contradiction.
- **The oracle:** `make check-fast` passes with the same test count. A planted failing test still makes the step exit 1. CI's `check` stays green.

### F2. `scripts/unit-times.ts` reports and no longer fails

- **What is there:** `scripts/unit-times.ts` (118 lines) and its test (119), with `EXEMPT`, `hostSlack`, `CI_SLACK`, `runAlone` and the step-host skip. The rule in `docs/development.md` ("No test file over 3 s") and `apps/room/AGENTS.md:51` ("A file over the unit tier's 3 s splits by part").
- **Evidence:** Q6. The split commits `053a55fd` (room.test.tsx: 83 tests into 20 files), `b7333c6b` and `2681bd5f` (round-keys-commands into 3), `e29f1ebf`. In my run the gate reran `address-names.test.tsx` (5.91 s in the tier, 2.0 s alone): +4.3 s with no finding.
- **The change:** the step prints the five slowest files from the JUnit file and exits 0. Delete `EXEMPT`, `hostSlack`, `CI_SLACK`, `runAlone` and the step-host skip, with their tests. Drop the split rule in `apps/room/AGENTS.md`. Make the 3 s line in `docs/development.md` a target, as the tier's 15 s already is.
- **What must not change:** every test still runs, and the slowest files stay visible in the log.
- **Risk and size:** S. The owner decides, for the same `AGENTS.md` line.
- **The oracle:** `make check-fast` passes, and a file slept to 10 s prints and does not fail.

### F3. Move `basalt-ui doctor` from `check-fast` to `make check`

- **What is there:** `Makefile` `check-fast-steps`, the basalt-ui step's `&& bunx --no-install basalt-ui doctor >/dev/null`. 10.4 s and 12.2 s. Its 15 checks are manifest, install parity, peers, preset, lint-scan, agents-block, skills, hook (a seeded offender), formatter-ignore, tokens, budgets, app wiring, 2.x leftovers, translations and waivers. All of them change only with a basalt-ui bump or a config edit.
- **The change:** delete `doctor` from `check-fast-steps` and add it as a step of `check`, which CI's `check` job runs with full history (it compares with `origin/master`). Update `upstream-first.md` "The check" and the root `AGENTS.md` Validate row in the same commit. Separately, file the doctor's time on a 456-file app upstream (`factory signal file --repo basalt-ui`).
- **What must not change:** doctor still gates every pull request in CI.
- **Risk and size:** S-M. A local config drift is found in CI, not before the push. The owner decides (a rule names it).
- **The oracle:** `make check-fast` is about 10 s shorter, and CI's `check` job prints the doctor's 15 checks.

### F4. `table.test.tsx`: split out or delete the per-frame floor loop

- **What is there:** Q3.
- **The change:** (a) move lines 393-428 into `table-floor.test.tsx` with bodies unchanged, and delete the `EXEMPT` entry. Or (b) delete lines 409-427 (the per-frame loop), leaving `make arena` to hold the per-frame render.
- **What must not change:** the end states in 3 containers, the privacy scan, the colour-literal scan, and every assertion other than (b)'s.
- **Risk and size:** S for (a); M for (b), which drops the phone and wall per-frame renders.
- **The oracle:** `bun test packages/table` passes and the file is under 3 s alone. For (b), CI's `arena` job on the same pull request also passes.

### F5. Merge the room's part files back by feature, after F2

- **What is there:** 49 render test files under `apps/room/src`, 20+ of them made by splits for the gate. For example `round-keys.test.tsx`, `round-keys-badges`, `round-keys-commands-{escape,palette,votes}`, `round-timer` with `round-topic`, `topics`, `topics-add`, `topics-import`, `topics-roles`, `topics-coarse`, `access` with `access-room`, `address` with `address-names`, `settings` with `settings-room`, and `shell` with `shell-registry`.
- **The change:** one pull request per feature that concatenates its part files with bodies unchanged.
- **What must not change:** every test, its name and its `registerDom` and `afterAll` order.
- **Risk and size:** S each.
- **The oracle:** the same test count, and the unit step's JUnit sum per feature before and after. The gain is estimated at 0.5 s of CPU per removed file; measure it, it is unverified.

### F6. Drop the 9-seat thumb test from the pull request's polish subset

- **What is there:** `e2e/polish/thumb.e2e.ts:141` `for (const seats of [5, 9, 30])`, 79.6 s of test time at 9 seats (35.1 and 44.5 s). `screens` already uses `[5, 30]`.
- **The change:** use `[5, 30]` unless `FULL`, so the nightly keeps 9.
- **What must not change:** the nightly matrix and the 5 and 30 seat cases.
- **Risk and size:** S-M. A layout break that shows only at 9 seats on a phone would be found nightly. `layout.test.ts` holds the geometry for 2 to 30 players in the unit tier.
- **The oracle:** the `polish` job is green with 23 tests and is about 40 s shorter on 2 workers.

### F7. Merge the duplicated test helpers

- `registerDom`: keep one in `@fpp/test-kit` (which test files alone may import) and keep the room's `unregisterDom` behaviour as the one form. It adds `@happy-dom/global-registrator` and `basalt-ui` to `packages/test-kit/package.json`. S-M: check that `boundaries.toml` allows it. The oracle is `bun test apps/room packages/table` in one process (the hang `053a55fd` names).
- `memoryStorage`: one copy, exported from `packages/room-client/test/support.ts` or `room-core/sim` (`memoryStore` exists there for the server side). S.
- The simulator world and socket: one `world` in `@fpp/room-core/sim` or a room-client test export. M: it needs an export-map entry. Its oracle is `packages/room-client/test/sim.test.ts` (100 seeds) and the room render tests.

## 4. Proposals in an order where each ships alone

1. F8: delete the local `apps/web` leftovers in the main checkout (the owner's hands, no pull request).
2. F4a: split out the floor of `table.test.tsx` and delete its `EXEMPT` entry (S).
3. F6: thumb at `[5, 30]` on pull requests (S-M).
4. F1: delete the coverage floor and `--coverage` (S, the owner's word).
5. F3: `basalt-ui doctor` to `make check`, with the upstream signal (S-M, the owner's word).
6. F2: `unit-times.ts` reports and no longer fails (S, the owner's word). After it, F4a's split may be merged back.
7. F5: merge the room's part files, one feature per pull request (S each, after 6).
8. F7: `memoryStorage`, then `registerDom`, then the simulator world (S, S-M, M).

Every one of them reverts alone. 2, 3, 4 and 5 touch disjoint files. 7 depends on 6.

## 5. Could not check

- Which step reached the 109,568 MiB peak: the host sampler names a process class, not a step.
- The coverage cost beyond two noisy pairs, and the gain of F5, which needs a before-and-after on a quiet host.
- The server tier's time today: I relied on `room-maturity.md` and issue_5821's ship.
- Whether `polish` `screens` overlaps the `ui` job on a pull request (`SHOTS` against `room(scenario)`).
- Whether the polish thumb flake on master (runs 48216955190 and 48200569005) is issue_6032 and fixed.
- Which static step failed in the 9 `check-fast` runs without test results: the record keeps no step name.
- The bodies of the planted tests.
- The meaning of `check-p90` (20.2 min) in `factory read throughput --format plain`.

## What was run

- **Reading:** `AGENTS.md`, `Makefile`, `docs/development.md`, `bunfig.toml`, `.claude/rules/tests.md`, `scripts/unit-times.ts`, `scripts/test-memory-guard.ts`, `room-maturity.md`, `e2e/AGENTS.md`, `apps/room/AGENTS.md`, `packages/{table,room-client,room-core}/AGENTS.md`, `.github/workflows/ci.yml`, `nightly.yml`, `.github/lanes`, `.github/arena.sh`, the test files and helpers named above, and `git log` and `git show` in the main checkout.
- **In `/tmp/fpp-mat-wt` only, each through `factory slot run --name "fpp maturation audit"`, one at a time:** every command of `check-fast-steps`; the unit step five times (3 with coverage, 2 without); `scripts/unit-times.ts`; `factory plan check` and `project check`; `basalt-ui doctor` once more outside a slot; a frame-count script at `/tmp/fpp-audit-scratch/frames.tsx` that imports the worktree's table. Logs: `/tmp/fpp-audit-unit.log`, `/tmp/fpp-audit-unit-nocov.log`.
- **Factory and GitHub, read only:** `factory issue show` for 5971, 5821, 3961 and 5984; `factory read throughput` (plain, and JSON for 8, 24 and 40 h); `factory read test-failures --hours 40`; `gh run list`, `gh run view` and `gh api` on public CI runs.
