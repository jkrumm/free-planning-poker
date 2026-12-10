# Development

How the v9 workspace is built and checked. The rules every change follows are in `AGENTS.md` and, by concern, in `.claude/rules/`; the reasons behind them in `docs/v9/ENGINEERING.md`.

## Toolchain

Every version is pinned exactly and was checked with `agw web package` on 2026-11-21.

| Tool | Version | Where it is pinned | Note |
|-|-|-|-|
| Bun | 1.4.4 | `packageManager` in `package.json` | CI's `setup-bun` and the factory's step image read it. `make check-fast` warns when the local Bun differs. 1.4.5 was two days old and inside the cooldown |
| basalt-config | 1.1.2 | root, `apps/api` | the shared base for lint, format keys and tsconfig, and the four tool versions below as exact pins; `tsconfig.base.json` extends it and adds `lib`, `types` and `noFallthroughCasesInSwitch`, with `noPropertyAccessFromIndexSignature` off (111 accesses would change to brackets). Exempt from the Bun cooldown in `bunfig.toml`, as is basalt-ui (the owner's own packages). `make check-fast` runs its pin compare (`bun node_modules/basalt-config/src/pins.ts`) |
| basalt-ui | 3.20.0 | root, `apps/room`, `apps/site`, `apps/arena`, `arena`, `packages/table` | the owner's design system: tokens, the provider, the lint and stylelint presets (`.oxlintrc.basalt.json`, `.stylelintrc.basalt.json`), the agent layer and `basalt-ui/testing`. The root holds the CLI and the presets' plugins, `apps/room` the runtime; `.basalt/manifest.json` declares the roots. Pinned exactly, exempt from the Bun cooldown |
| TypeScript | 7.0.2, 6.0.3 | root `package.json`, `apps/site` | the newest stable major, the native compiler, the version basalt-config pins; `apps/site` declares 6.0.3 because `astro check` needs 5 or 6 and basalt-ui's doctor refuses a site that resolves 7. `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax` come from its tsconfig base |
| oxlint | 1.96.0 | root | Two configs. `.oxlintrc.base.json` extends basalt-config's base (correctness and suspicious as errors, type-aware, `no-explicit-any`) and adds type-only imports, no default export, React rules and the import restrictions below; `typescript/no-unsafe-type-assertion` (211 hits), `no-unnecessary-type-assertion` (44) and `consistent-return` (14) are off against it. `make check-fast` and lefthook run it with `-c` over the whole repo, basalt-ui's managed `.basalt/hook.mjs` and `apps/room/src` included, which keeps the type-aware rules the preset turns off. `.oxlintrc.json` is basalt-ui's: it extends the base and the generated `.oxlintrc.basalt.json` and holds the preset's settings, which `basalt-ui sync` writes (strict JSON, no hand edits). `basalt-ui lint` runs it over the interface roots declared in `.basalt/manifest.json` (`apps/room/src`); `apps/api`, the packages, `apps/site`, `e2e` and `load` stay on the base because basalt's rules (literal text, primitives) do not fit server code |
| oxfmt | 0.81.0 | root | `oxfmt.config.ts` spreads basalt-config's format keys (width 100, single quotes, no semicolons, trailing commas) and adds the ignore patterns. Markdown is left out: oxfmt pads tables, and the docs keep the minimal `|-|-|` separator |
| @effect/tsgo, oxlint, oxlint-tsgolint | 0.74.1, 1.95.0, 7.0.2009 | `apps/api` | one set of basalt-server's `effect-tools.json` (`basalt-server doctor` fails another): Effect's type-aware lint rules run by `effect-tsgo oxlint` from `apps/api` with `apps/api/oxlint.effect.json`, over `src/app`, `src/db`, `src/jobs` and `src/core`. Stock oxlint cannot load them. The root keeps oxlint 1.96.0 and oxlint-tsgolint 7.0.2009, the pins of basalt-config 1.1.2, for the base lint |
| lefthook | 2.2.2 | root | pre-commit: oxfmt check, oxlint (base config) and `basalt-ui lint --changed` on staged files; commit-msg: commitlint |
| drizzle-orm, drizzle-kit | 1.0.0-rc.6, 1.0.0-rc.6 | `apps/api` | the release candidate, because basalt-server's `versions.json` pins it and its Effect driver (`drizzle-orm/effect-postgres`, behind `basalt-server/effect/db`) is only there. Migrations are the folders `apps/api/drizzle/<timestamp>_<name>/migration.sql` of drizzle-kit 1.0 (`drizzle-kit up` converted the 0.31 layout once); `bun --env-file=.env.tpl run db:migrate` in `apps/api` (`scripts/migrate.ts`) applies them to `DATABASE_URL` with the migrator and lock the API uses at start |
| Astro | 7.4.13 | `apps/site` | with `@astrojs/mdx` 8.1.6 and `@astrojs/sitemap` 3.7.6, checked with `agw web package` on 2026-11-22; Vite 8, Node 22.23.4 or newer, run on Bun in CI |
| Vite, React, TanStack Router | 8.3.8, 19.3.1, 1.170.46 | `apps/room` | checked with `agw web package` on 2026-11-22. `@vitejs/plugin-react` 6.3.0 with `@rolldown/plugin-babel` 0.3.1 and `babel-plugin-react-compiler` 1.0.0 runs the React Compiler; `@tanstack/router-plugin` 1.169.0 writes the committed `routeTree.gen.ts`. Peers the isolated linker needs are declared beside them (`@babel/*`, `rolldown`). Versions inside the 3-day cooldown were stepped back (`@babel/runtime` 7.29.14) |
| Lingui | 6.12.0 | `packages/i18n`, `apps/room` | `@lingui/core`, `react`, `cli`, `vite-plugin` (native macro transform: no Babel step for macros). Its Bun twin for tests is `apps/room/test/lingui-bun.ts` |
| Playwright, axe-core | 1.65.1, 4.14.1 | `apps/room`, `e2e`; `apps/room/test/ui/image` | axe-core checked with `agw web package` on 2026-12-03. The interface harness runs in the Playwright image of the same version, pinned by digest; move the three together (`test/ui/cases.test.ts` compares them) |
| happy-dom | 21.0.4 | `apps/room` | the DOM of the component tests, through `@happy-dom/global-registrator` |
| Effect, @effect/sql-pg, @effect/opentelemetry | 4.2.0 | `apps/api` | the versions of basalt-server's `versions.json` (`basalt-server doctor` fails another, and any `@effect/*` package that differs from `effect`). Only in `apps/api/src/app`, `src/db`, `src/jobs`, the API's tests and `infra` (at the same pin); nothing from `effect/unstable`, except the modules named under `allowedUnstableApis` of the `@effect/language-service` plugin in `tsconfig.json` (`effect/http`, `effect/sql`, `@effect/opentelemetry/OtelTracer`: basalt-server's own parts and the HTTP client of `src/app/messages.ts` use them). The pool is `@effect/sql-pg`'s, the database Drizzle's Effect driver on it, both from `basalt-server/effect/db` (`src/db/client.ts`) |
| Alchemy, Effect | `alchemy` and `@alchemy.run/cloudflare` 2.0.0-beta.87, `effect` and its platforms 4.2.0 | `infra` | deploys `apps/site` (`docs/shipping.md`, Site); beta.88 was inside the cooldown on 2026-12-05. `effect` follows `apps/api`'s pin (`infra/AGENTS.md`), and the root `overrides` holds `@effect/sql-d1` to it |
| Elysia | 2.0.0-rc.5 | `apps/api` | by the owner's ruling; never installed by tag, and moved only with basalt-server's `versions.json` (`basalt-server doctor` fails another). Its peers `typebox` 1.4.7, `exact-mirror` 1.2.8 and `openapi-types` 12.1.3 are pinned beside it |
| basalt-server | 1.13.0 | `apps/api` | the lifecycle, `startTelemetry`, the test kit, the lint preset and `doctor`; the owner's package, exempt from the cooldown |

`bunfig.toml` sets the isolated linker (a package resolves only what it declares), exact pins for `bun add`, and a 3-day release-age cooldown. CI installs with `bun install --frozen-lockfile`.

The API needs `DATABASE_URL` and `VISITOR_KEY` (the device hash's key, 32 characters or more) and refuses to start without them. `bun run dev` in `apps/api` loads both from `apps/api/.env.tpl` (local values, no secret) and expects a database migrated with `db:migrate`.

## Check tiers

| Target | Steps |
|-|-|
| `make check-fast` | the basalt-config pin compare, oxfmt `--check`, oxlint `--type-aware --deny-warnings` with the base config, then again over `apps/api` with `apps/api/.oxlintrc.json` (basalt-server's preset: one config cannot hold it beside basalt-ui's), `basalt-ui` lint, `sync --check` and `doctor`, the message check (`packages/i18n/scripts/messages.ts`), `effect-tsgo oxlint --type-aware` from `apps/api` over its services and core folders, `tsc --noEmit`, `scripts/boundaries.ts`, the public scan (`scripts/public-scan.ts`, below), the cap on end-to-end journeys (`e2e/suite/cap.ts`), `basalt-server doctor` over `apps/api` (entry `src/main.ts`; the folders are declared under `basaltServer.layout` in `apps/api/package.json`, and a deliberate exception would go under `basaltServer.doctor.allow` with its reason; there is none), the release-note gate (`scripts/check-fragment.sh`: git only, compares with `origin/master`, which CI's `check` job has through a full checkout), `changie batch --dry-run` over the pending fragments (a fragment that does not parse fails here, not at the release), the unit tier (`bun test` without `*.server.test.ts`, `*.site.test.ts`, `apps/arena` and `*.planted.test.ts`), its per-file time check (`scripts/unit-times.ts`, below; it fails only in CI), `factory plan check` and `factory project check` (skipped where the CLI is absent, as in CI) |
| `make check` | `check-fast`, the gate's own test (`scripts/check-fragment.test.sh`), the message check's planted-fault tests (`packages/i18n/scripts/messages.planted.test.ts`), then `make test-server` (the `*.server.test.ts` files), then `make build` (the room app into `apps/room/dist`, its entry-size budget of 180 kB gzip (`make size-room`), the API bundle), then `make ui-test` (Interface tests; skipped with `SKIP_UI=1`, as CI's `check` job does) |

Each step prints `==> <step> (<seconds> s)` when it ends; a failure prints `==> FAILED: <step> (<seconds> s)` and stops the target, and `make check-fast` ends with `==> check-fast passed (<seconds> s)`, its total wall clock. `bun test` runs the unit tier's files in 2 worker processes (`--parallel`, which gives each file a fresh global; `UNIT_WORKERS` in the `Makefile`), so test files share nothing but the checkout, which they only read; a unit test times out after 30 s (`UNIT_TIMEOUT_MS`). Measured on the mini on 2026-11-30 (12 cores, load average 38 to 58 from other work, 722 tests in 65 files): `make check-fast` 18 to 33 s wall clock in four runs, 13 to 25 s of it the unit tier; the tier alone took 53 s as one process and 24 s with 4 workers, run back to back. The budget is 60 s. On 2026-12-01 (load average about 60, 722 tests) the tier took 11 to 18 s in three runs while property (f) serialised both views after every step, and 8 to 11 s in the alternating three that compare them with `Bun.deepEquals`. Every second here counts once per `check-fast` run in the factory's slot minutes. The tier is `check-fast`'s memory peak (budget 2048 MiB), so it runs 2 workers, tells JavaScriptCore the host has 1 GiB (`UNIT_HEAP`, so it collects sooner), and keeps what the test preload compiles with Babel and Lingui in `node_modules/.cache/fpp-lingui` (`apps/room/test/lingui-cache.ts`), which every fresh global compiled again before. Measured on the mini on 2026-12-09 (load average 10 to 31, 1434 tests in 141 files), peak of the tier's process tree and its time: before, 4 workers, 3241 to 3550 MiB, 22 to 28 s; with the three changes 1401 to 1703 MiB, 28 to 39 s. Workers cost memory about linearly (3 with the cache: 2521 to 2692 MiB), and the `apps/room` and `packages/table` files are what fills them. Every `bun test` process is bounded at 2048 MiB (`scripts/test-memory-guard.ts`, preloaded by `bunfig.toml`; `FPP_TEST_MEM_LIMIT_MIB` overrides it): a worker thread reads the process's `rss` every 100 ms (on macOS Bun reports the physical footprint there, compressed pages included; JavaScriptCore's committed figure also counts reserved address space, about 4 GiB for each WebAssembly memory, so it is not read) and, over the limit, prints the figure and the limit and kills the process, which a timer on the test's own thread cannot do while that thread is busy. It exists for the incident of 2026-12-08, where one `bun test` of a lead reached a 57 GiB footprint in 26 minutes: a failing `expect(element).toBeNull()` on a mounted happy-dom node made Bun print the object graph behind the node (React's fibres, so the app's state) in one synchronous call, 70 s and 2.7 GiB for `apps/room/src/shell/phone.test.tsx` in its red commit, which a test timeout never interrupts. `packages/test-kit/src/dom-inspect.ts` is the cause's fix: both DOM registrations (`apps/room/test/dom.ts`, `packages/table/test/dom.ts`) make a DOM value print as one line (`<div data-testid="seats">`); the same file then took 3.5 s at 274 MiB. `scripts/test-memory-guard.test.ts` runs a leaking fixture under the guard and holds the message. A test step writes JUnit to `$FACTORY_JUNIT_DIR/<step>.xml` only when that variable is set; the unit step always writes it, to `coverage/unit-junit.xml` otherwise.

**What the unit tier leaves out.** The arena's entries render in `make arena` (CI's job `arena`, which a change under its lane runs). The planted-fault tests of the message check, each of which spawns lingui, run in `make check`; `make check-fast` runs the check itself once.

**No test file over 3 s, gated in CI.** `scripts/unit-times.ts` reads the unit step's JUnit file. In CI it runs a file over its limit once more alone and fails when it is over again; the limit is multiplied by 3 there, whose runner is that much slower than the mini. On the mini, where other leads' work moves the load every run, it prints the five slowest files with their limits and exits 0, so a loaded host cannot red `make check-fast` (three Issues in two days, 2026-12-08 to 09). A file that is over 3 s and stays in the tier has a ceiling in the script's `EXEMPT` table, which only goes down. On a step host (the factory sets `FACTORY_STEP_CORES`) the script is skipped: the VPS took 12 to 33 s for `packages/table/src/table.test.tsx` where the mini takes 4 s, and no multiplier fits both. The tier's 15 s budget is a target, not a gate.

**`make check-fast` on a step host.** `project.yaml` declares `check-fast` `remote: true`: the factory may run `make check-fast-steps` in its step image on the VPS or the MacBook, and a red there is run again on the mini. Three things differ there and are held in the repo: the two lints with a JS plugin (`apps/api`'s preset and the Effect lint) run on 2 threads (`LINT_THREADS`), because oxlint takes every core and three or more fail to spawn tsgolint in the amd64 container on the MacBook with "Cannot allocate memory", with no memory limit reached; `scripts/unit-times.ts` is skipped; and `factory plan check` and `factory project check` run in `make check-fast` after the step, on the mini, since the step image has no factory CLI. A test in the unit tier must stay under bun's 30 s timeout on a host a third as fast as the mini: the scorecard's floor test is one test per scenario for that reason.

`make check` runs the server tier through `factory slot run` where the factory CLI exists; `project.yaml` declares it as the step `test-server` with `remote: true`, so the factory may run it on its Linux step host (PostgreSQL 16 there, 18 in CI). The tier's files run in 4 worker processes (`SERVER_WORKERS`) with a 30 s test timeout (`SERVER_TIMEOUT_MS`). The outage test stops Postgres for 5 s in the tier and 60 s nightly via `FPP_OUTAGE_MS`. Measured on the mini on 2026-12-08 (load average 17 to 27, 95 tests in 14 files): 17 to 27 s one file after another, 13 to 14 s with 4 workers.

### Budgets

Each figure is a target, not a measurement. What was measured, and which are missed: `docs/v9/evidence/room-maturity.md` (2026-12-09). `project.yaml` keeps `budgets.fast` at 60 s until a row proves 30 s. A change starts red at the lowest tier (`.claude/rules/tests.md`, "Red first"). The row key beside each figure is the plan row that meets it.

| Target | Figure | Row |
|-|-|-|
| `make check-fast` | 30 s on the mini, 60 s in CI; the unit tier 15 s, no test file over 3 s | v9-tests-room-split |
| Unit tier | 50 simulator seeds, 100 client seeds, 1000 property runs (the nightly runs 10,000 simulator seeds and 2000 client seeds) | v9-tests-unit-lanes |
| Simulator seed | 50 ms of CPU at most (`bun run sim --seeds 200 --max-ms-per-seed 50`) | v9-tests-sim-speed |
| Server tier | 20 s, outage length injectable | v9-tests-outage |
| Interface job | about 280 cases in 150 s; the language sweep nightly | v9-tests-ui-trim |
| End-to-end suite | one CI job, at most 12 tests, 90 s | v9-tests-e2e-job, v9-tests-e2e-trim |

## Coverage

The unit tier of `make check-fast` runs `bun test --coverage`, and `bunfig.toml` holds the floor: `coverageThreshold = { lines = 0.04, functions = 0 }`, per file, not as a total. It only rises: when a file's figure grows, raise the floor to the new lowest file of the tier, rounded down to two decimals. Never lower it to let a file through.

**Unit tier only.** Bun reads one `bunfig.toml` for every `bun test` run and applies the threshold to each, so the floor is the lowest file of every run that has coverage on. The server tier covers the database layer that the unit tier only loads (`apps/api/src/db/topics.ts` has 4.30% of its lines in the unit run). Coverage is therefore switched on by the unit step alone (`UNIT_COVERAGE` in the `Makefile`), not by `coverage = true` in `bunfig.toml`; the server, arena and site runs print no table and have no floor. The reporters stay `["text", "lcov"]`: Bun skips the threshold with `lcov` alone. Test support (`**/test/**`) and test files are not counted.

| Column | Lowest file in the unit tier (2026-12-03, Bun 1.4.4 in CI) | Floor |
|-|-|-|
| lines | `apps/api/src/db/topics.ts` 4.30% | 0.04 |
| functions | 0% in 12 files (nine of them `apps/api/src/db/*` and `app/history.ts`, which only the server tier runs) | 0 |

Measure the floor with the Bun that `package.json` pins, not the local one: Bun 1.4.2 counted 5.38% of the lines of `topics.ts` where 1.4.4 counts 4.30%, and a floor taken from the older figure failed CI. A run under the floor exits 1. Bun prints no culprit, so the unit step runs `scripts/coverage-floor.ts` after a failure: it reads `coverage/lcov.info` and prints each file under the floor with its figures. `scripts/coverage-floor.test.ts` holds that script and the keys in `bunfig.toml` (Bun ignores a key it does not know, so a typo would drop the floor without a word).

What the floor does not do: it holds the weakest file, not each file at its own level, and a file's tests removed does not turn the run red while other tests still execute it (`rate-limit.ts` stays at 100% without its own test). A file no test loads is not in the report. A file's own level is held only if the floor is raised toward it.

**Time.** `make check-fast-steps`, mini on 2026-12-03, 12 cores under other leads' load, 729 tests in 66 files, two runs each, alternating (budget 60 s):

| | Whole target | Unit tier |
|-|-|-|
| without coverage | 18.1 s, 19.1 s | 8.4 s, 8.9 s |
| with coverage | 18.6 s, 24.3 s | 9.8 s, 11.9 s |

Coverage adds about one second to the unit tier at best and four at worst under load; the budget holds with 35 s to spare.

## Tests

- **A port** comes from `freePort()` (`basalt-server/test`): the OS hands one out on 127.0.0.1.
- **A database** comes from `startTestDatabase()` (`basalt-server/test`): one private cluster under `/tmp` per `bun test` run, shared by its workers, TCP on 127.0.0.1 only, durability off, and a database with its own role per call; `stop()` drops it, and the cluster goes when the run ends. Binaries come from `PG_BIN_DIR`, else the `initdb` on PATH, else Homebrew's. The outage test alone starts a cluster of its own with `startTestCluster()` (`basalt-server/test`), because it stops and restarts the server (`halt`, `resume`): 5 s in the tier, 60 s nightly via `FPP_OUTAGE_MS`.
- A file that starts Postgres is named `*.server.test.ts`. `@fpp/test-kit` may be imported by test files only.

## Interface tests

Two tiers prove a screen. Behaviour (what a click does, what the room says) is `bun test` on happy-dom (the render tests beside their code, `apps/room/src/**/*.test.tsx`), in `make check-fast`. Everything that needs layout is `apps/room/test/ui`: Chromium inside Playwright's image, pinned by version and digest (`apps/room/test/ui/image`), the same arm64 image on the mini and in CI's `ui` job.

| Target | Does |
|-|-|
| `make ui-test [UI_SWEEP=full]` | the pull request's set (below), or every case: mounts the state, compares its screenshot with the baseline and runs the overflow check, with axe on the screenshot and pseudo-locale cases; then the checks of the checks (a planted overflowing label and a planted contrast violation are found) |
| `make ui-shots [STATES=<pattern>]` | writes every case, those without a baseline too, as `<feature>--<state>--<width>--<theme>[--<locale>].png` plus `index.md` into `apps/room/ui-shots` (git-ignored); the checks of `ui-test` run too |
| `make ui-shots-update [STATES=<pattern>]` | rewrites the baselines in `apps/room/test/ui/baselines`, in the container only |
| `make ui-image` | pulls the pinned image |

`STATES` is a part of a case's name, or a glob over the whole name with `*`. Each target runs in a factory slot where there is one (`ui-test`, `ui-shots`, `ui-shots-update`, and `ui-states` for `ui-test` with `STATES` or `UI_SWEEP`, which stays on the mini because the variables do not reach a step host: steps of `project.yaml`), needs Docker, and builds the harness page with the app's own Vite config; the container has no network and no mount: `test/ui/run.ts` copies a small staged tree in and the results out, because the mini's Docker does not see the checkout. The step `ui-test` is also declared `remote: true` with its own image (`test/ui/step.Dockerfile`: the pinned Playwright image plus git, make and bun, `UI_IN_IMAGE=1`): on a step host `run.ts` runs Playwright in place, with no Docker, and a red run is repeated on the mini, which keeps the screenshots and diffs. The shots modes write files a step host does not return, so `ui-shots` and `ui-shots-update` are `remote: false`. The baselines are arm64 renderings; amd64 matches them too (checked on 2026-12-03 under emulation: 301 of 302 cases, the other a renderer crash), so the step names both platforms. A comparison run (`make ui-test`) stops after 10 failed cases (`maxFailures` in `playwright.config.ts`) and lists the rest as not run: a whole run takes minutes on a loaded host, and a broken mount or a changed header turns most cases red alike, so the cases after the tenth tell the lead nothing the first ten did not (the update and screenshot modes run every case). Off CI a comparison also runs the screenshot cases first (project `shots`) and starts the other cases (project `sweep`, tagged `@sweep`) only when those are green: a changed baseline otherwise costs the whole run to report. A lead compares the states it touched (`STATES`); the pull request's set is CI's job `ui`, and the full set is the job `ui` of `nightly.yml`. Two workers reached 2.15 GiB in the incident of 2026-12-04, so `run.ts` caps the container at 1280 MiB per worker (`MEMORY_MIB`, as `--memory` and `--memory-swap`) and passes the same figure as `FACTORY_STEP_MEM_MIB`; `playwright.config.ts` runs one worker under a ceiling of 1.5 GiB. The container on the mini gets that cap and one worker: the whole suite of 319 cases took 6.8 min at a printed peak of 990 MiB. CI's `ui` job runs on two runners, half the cases each (`UI_SHARD=1/2` and `2/2`, Playwright's `shard`), and sets `UI_WORKERS=4`, one per core of a runner; `run.ts` gives the container 1280 MiB for each: on 2026-12-08 Playwright reported 5.0 min for 655 cases at a printed peak of 2443 MiB (run 47965202837; the whole job took 354 s), against 14.6 min on one worker (run 47962098977). With every state swept in es, fr, zh, pt-BR and the pseudo-locale (2026-12-07) `ui-shots` ran 651 cases in 15.6 min on the loaded mini at a peak of 725 MiB, so the nightly job has a timeout of 30 min; the pull request's has 10 min.

**Two sets** (`test/ui/cases.ts`). `ALL_CASES` is every screenshot case and every state at 360 px in es, fr, zh, pt-BR and the pseudo-locale (667 cases on 2026-12-08). A pull request runs `pullRequestCases(ALL_CASES)`: every screenshot case but the 18 connection statuses at 1920 px, plus the states of `PR_LANGUAGE_STATES` in the four translated languages (265 cases); the pseudo-locale is there through its screenshots. `UI_SWEEP=full`, any `STATES`, `ui-shots` and `ui-shots-update` run from `ALL_CASES`. The budget for the `make ui-test` step is 150 s; on one runner it took 123 s to 194 s on 2026-12-08, so the pull request's job is split in two. A new state adds its cases to `ALL_CASES` and its screenshots to `SHOTS` as before; it joins the pull request's language sweep only by an entry in `PR_LANGUAGE_STATES`.

- **States** (`cases.ts`): the name field, the room in each of the nine connection statuses of `@fpp/room-client`, the seat list of each of the arena's 30 scenarios (`@fpp/table/scenarios`), the lobby's screens. A state is mounted by name: `fixtures.ts` hands the app an `AppEnv` whose room client holds one fixed state (no socket), `mount.ts` sets the width (360, 1280, 1920), theme, reduced motion and the clock.
- **A new screen** adds its state to `STATES`, its screenshot cases to `SHOTS`, runs `make ui-shots-update STATES=<name>` and commits the PNGs. Every state without a screenshot case still gets the overflow check at 360 px in es, fr, zh, pt-BR and the pseudo-locale (`SWEPT`), and axe in the pseudo-locale, in the nightly and in a run with `STATES`.
- **axe** (`axe-core`, pinned): serious and critical findings fail, moderate ones are printed.
- **Overflow** (`@fpp/test-kit/overflow`, shared with the polish suite): text clipped, ellipsised or wider than its box, a control whose placeholder or chosen option does not fit, or a document that scrolls sideways fails, naming the test id, locale and width. What a person typed into a field scrolls inside it and is no finding.
- **Pseudo-locale** (`pseudoMessages` of `basalt-ui/testing`, called in `main.tsx`): made in the page from the English catalogue, accented and bracketed, each message padded to at least its German length and at least 1.4 times its English one, in words of at most ten letters.
- **What a shot shows:** from 700 px the panels are the rail's, one open at a time. A panel state (`topics`, `summary`, `insights`, the feedback states) opens its panel and is that panel alone, clipped to the viewport; every other state is the room with the rail as the state left it, closed on a new device, and the `rail` states show the room with each panel open (`capture` in `room.ui.ts`). Below 700 px the panels are sheets that only their own states open.
- **Determinism and threshold:** clock fixed, animations disabled, caret hidden, no random id. A pixel differs when its colour is off by more than 0.2 (Playwright's default distance) and one differing pixel fails (`maxDiffPixels: 0`): the same image on the same architecture renders the same bytes.
- **A pull request shows its screens as the committed baselines** (GitHub renders old and new side by side) and lists the files it changed; CI's artifacts `ui-shots-1` and `ui-shots-2` hold every screenshot of the run, half each, and the diffs of a failed one.
- **JUnit:** `$FACTORY_JUNIT_DIR/ui-<mode>.xml` when the variable is set.
- **Not in `check-fast`:** one run takes longer than what is left of the 60 s budget.
- **The arena's scorecard is unchanged:** it still runs the headless shell natively (`make arena-score`), so its pictures and the room's do not share fonts.
- **`basalt-ui shot` renders a named state** (`/test/ui/?state=room--kick`, from `apps/room` after the harness build; the design reviewer's command is in `apps/room/AGENTS.md`). It has no baselines or text overflow check (basalt-ui Issue 4498, whose pseudo-locale is used above), so `apps/room/test/ui` is the comparison; its `keys` state flags `card-1` twice, light and dark (basalt-ui issue_6353).

## Public scan

This repository is public, so `scripts/public-scan.ts` (a step of `make check-fast`) fails on any tracked text file that holds an internal host (`.ts.net`, `.home.arpa`, a `.local`, `.lan` or `.internal` URL), an IPv4 address outside loopback and the documentation ranges, a token shape (npm, GitHub, `sk-`, Slack, AWS, JWT, a PEM private key, a long value assigned to a name like `key` or `token`) or a 1Password reference. It knows shapes only; a list of names to refuse would itself publish them. The output names `path:line: rule` and the first four characters of the match.

- Test data uses the RFC 5737 ranges (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) and `.example` hosts.
- A false positive changes the rule's shape in the script, with a case in `scripts/public-scan.test.ts`; it never adds a name to a list. The script and its test are a copy of basalt-server's: keep them identical, so the move into a package, once two repos carry it, is a delete.
- The scan reads the tracked tree, not history.

## Boundaries

`scripts/boundaries.ts` reads `boundaries.toml`, the repo map as data, and checks every source file under `apps/`, `packages/` and `e2e/`:

- an import of `@fpp/<x>` only where the table draws the arrow, type-only where it says `types`, and only through `<x>`'s `exports` map; no relative path into another module; no module directory the table does not list
- a pure file: no `node:*`, `bun` or `bun:*` import, relative imports only to pure files, and no `fetch`, `WebSocket`, timers, `Date.now`, `new Date()`, `performance.now`, `Math.random`, crypto randomness, `process` or `Bun`
- an adapter: no `process.env`, `Bun.env` or `import.meta.env`
- `elysia` and `@elysia/*` only in `apps/api/src/http` and `src/ws`; `effect` and `@effect/*` only in `apps/api/src/app`, `src/db`, `src/jobs`, `apps/api/test` and `infra`; `effect/unstable` nowhere

Test files are exempt from the class rules, not from the arrows. `scripts/boundaries.test.ts` plants one violation of each kind. oxlint repeats the Elysia and Effect restrictions so an editor shows them as you type.

## Ports

| Port | What |
|-|-|
| 7738 | the Astro site (from stage 3) |
| 7739 | the room app (Vite) |
| 7740 | the API; `bun run dev` starts it with `--watch` |

The API serves the built room app from `apps/room/dist` (`ROOM_APP_DIR` names another directory, as the image will) under `/room`, `/room/*` and `/_room/*`: the shell is never cached, a hashed file is cached as immutable. Without a build `/room` answers 404 and `src/main.ts` says so on start.

Agents never start these servers. The API opens a room socket only for an `Origin` listed in `ALLOWED_ORIGINS` (comma-separated); unset, it allows `https://fpp-next.test`, `http://localhost:7739` and its own port. Behind a proxy, `CLIENT_IP_HEADER` names the single-valued header the edge overwrites with the client's address (`cf-connecting-ip` behind Cloudflare, never `x-forwarded-for`), so the per-address limit on wrong access codes counts clients and not the proxy; unset, the socket's peer address counts. `POST /api/contact` and `POST /api/feedback` need the same `Origin` list and send through `EMAIL_GATEWAY_URL` with `EMAIL_GATEWAY_SECRET_KEY`, and `FACTORY_FEEDBACK_URL` with `FACTORY_FEEDBACK_TOKEN`; a route whose two variables are not both set answers 503, so a local API sends nothing unless you set them (`apps/api/.env.tpl`).

## Image

`apps/api/Dockerfile` builds the one image of the API and the room app it serves (docs/v9/ARCHITECTURE.md, Topology); `deploy/compose.yml` runs it with PostgreSQL 18. The build context is the repository root, trimmed by `.dockerignore`.

**Self-hosting** is that same file, published (row `v9-selfhost`). Decisions:

- **One compose file, one override.** `deploy/compose.yml` is what a self-hoster downloads: the published image, no `build:`, no default for `POSTGRES_PASSWORD` and `VISITOR_KEY` (`${VAR:?message}` stops `docker compose` with a message that names the variable). `deploy/compose.build.yml` adds the `build:` of this checkout; the Makefile layers it (`V9_COMPOSE`) and exports local values for the two secrets, so `make v9-up` needs no setup (unless `deploy/.env` exists, which then supplies them). The end-to-end suite starts the strict file with secrets it generates per run (`e2e/suite/run.ts`), so it tests the file users run. `ALLOWED_ORIGINS` defaults to `localhost` and `127.0.0.1` on the published port, right for the machine itself; a deployment behind a domain sets it.
- **`deploy/.env.example`** lists every setting the compose file passes on, with its default and what unset means. No secret value is in the repository: the two secret lines are empty and the page's commands fill them.
- **The public image** is `ghcr.io/jkrumm/free-planning-poker`, published by `.github/workflows/publish-image.yml`: on every push to `master` as `sha-<7 characters>` and `latest`, and on a release (`release.yml` calls it with the tag it made) also as `<version>` and `<major>.<minor>`. `latest` is the newest master build, not the newest release, because no release of 9 exists yet and the default tag must pull today. It does not wait for `ci`: a push to master is a merged pull request whose `ci` was green. amd64 only. The package must be public; the image's `org.opencontainers.image.source` label links it to this repository, and `selfhost.yml` pulls it with no login, so a private package fails that step.
- **`/self-hosting`** (`apps/site/src/pages/self-hosting.astro`) holds the commands in `<pre data-commands="start|update|backup|restore">` blocks. `apps/site/scripts/page-commands.ts <block>` prints one from the page's source.
- **`.github/workflows/selfhost.yml`** (pull requests that touch `deploy/`, the page or the workflow; nightly at 04:41 UTC; dispatch) runs those blocks as written on a clean `ubuntu-24.04` runner, waits for `/api/health`, runs the `@smoke` tests of the suite against `http://localhost:7740`, then backup and restore, and on a run that is not a pull request the update. It also checks that a start with only the example file stops and names `POSTGRES_PASSWORD`, then `VISITOR_KEY`. On a pull request the raw-file address is swapped for the checkout and the image is built from it under the published name; any other run pulls the published tag anonymously. It is a signal: it is not in the `needs` of `ci`.

| Target | Does |
|-|-|
| `make v9-image` | builds `fpp-api:local` |
| `make v9-up` | builds if needed, starts the stack, waits until both containers are healthy. `FPP_PORT` (default 7740) is the host port on loopback, `FPP_BIND=0.0.0.0` publishes it; `V9_UP_FLAGS=--no-build` starts a loaded image, `V9_PROJECT` names the Compose project |
| `make v9-smoke` | `/api/health` answers 200 and `/room/x` returns the shell |
| `make v9-size` | the image's size, uncompressed and as a gzipped `docker save` |
| `make load` | the load test (`load/AGENTS.md`): k6 in a container against this stack behind a proxy, in a Compose project of its own, inside its own slot; `LOAD_SCALE=nightly` for a tenth of the rooms, `HANDOFF=1` replaces the API container halfway. |
| `make v9-down` | removes the stack **and its database volume** |
| `make v9-logs` | the last 200 lines of every container |
| `make v9-replace-api` | what a deploy does to the API: `stop` (SIGTERM and the drain), `rm`, then a new container on the same database, waited until healthy |

A lead starts the stack inside a slot, on a port from the OS and a project name of its own: `factory slot run -- make v9-up V9_PROJECT=<name> FPP_PORT=<port>`; the factory's Docker hook refuses a bare `v9-up` from a worktree.

- **Stages.** `oven/bun:<packageManager version>-alpine` builds: `bun install --frozen-lockfile` for the room app and the API only (every workspace manifest is copied first, because Bun checks the whole graph against `bun.lock`: a new workspace member needs its `COPY` line, and the image job says so when it is missing), the Vite build, and `bun build` of the API into one file, never minified (span names come from function names). The runtime stage holds only `main.js`, `drizzle/` and the built room app, owned by root, and runs as the base image's `bun` user.
- **Moving Bun.** `BUN_VERSION` in the Dockerfile is the `packageManager` version; change both together.
- **Environment.** `DATABASE_URL` is built from `POSTGRES_PASSWORD`, and `VISITOR_KEY` and `POSTGRES_PASSWORD` have no default in the compose file; the Makefile exports local values for them (`make v9-up`) unless `deploy/.env` exists, a deployment's `.env` sets them and `ALLOWED_ORIGINS`. `OTEL_SERVICE_VERSION` is a build argument (the commit; `local` without one) and reaches the API as `GIT_SHA` and `APP_VERSION`.
- **Migrations** run on start where `MIGRATE_ON_START=true` (the image sets it; development and tests leave it off, so a process still starts without a database) (`migrateOnStart` in `src/db/client.ts`, called by `src/main.ts`): an advisory lock held by the migrating transaction makes two starting containers apply them one after the other. `MIGRATIONS_DIR` names the folder (`/app/drizzle` in the image). A failed migration, or a database that is not there, stops the process: the container never serves on an old schema, and the restart policy (or the orchestrator's health wait) tries again.
- **Health and stop.** The health check is `/api/health` (503 while draining, so a stopping container is unhealthy). SIGTERM reaches Bun as PID 1; the drain exits 0 well inside the compose `stop_grace_period` of 30 s.

## End-to-end suite

`e2e/suite` drives one browser context per seat against a stack of its own on a port the system picks (`e2e/AGENTS.md` has the rules of writing a test). `make e2e` runs it in native mode, with no Docker engine: it builds the room app and the API as the Dockerfile does, runs the API with `bun` on a private PostgreSQL and removes both afterwards. `E2E_MODE=image make e2e` runs the image of the previous section instead: it builds it as `fpp-api:e2e-<pid>`, starts `deploy/compose.yml` and removes the stack and the image, and CI runs this mode. Both run in the bundled headless shell, in a factory slot where there is one (the steps `e2e` and `e2e-polish` of `project.yaml`, `remote: true` with `e2e/step.Dockerfile`: the pinned Playwright image with PostgreSQL 16 and bun, so a step host runs them and a red reruns on the mini; the polish results of a run on a step host stay there); `E2E_ARGS` goes to Playwright. `make e2e-beta E2E_BASE_URL=<origin>` runs the tests tagged `@smoke` against a running host and refuses the production host. Every test makes its own room; `restart.e2e.ts` starts a stack of its own, because it replaces the API (the process, or the container in image mode).

## CI

`.github/workflows/ci.yml`, on pull requests and pushes to `master`, on `ubuntu-24.04`:

| Job | Does |
|-|-|
| `lanes` | `.github/lanes.sh` reads `.github/lanes` and the diff and outputs `app` and `site` as booleans; a change on the `every` line (`.github/`, `bun.lock`, `package.json`, `bunfig.toml`, `tsconfig.base.json`) selects every lane |
| `check` | installs the PostgreSQL 18 server binaries from PGDG (`.github/postgres.sh`, no cluster), `bun install --frozen-lockfile`, `make check` with `PG_BIN_DIR` set |
| `image` | lane `app`: builds `apps/api/Dockerfile` with BuildKit's GitHub cache backend (scope `fpp-api`), prints the image size to the job summary, starts `deploy/compose.yml` from the built image, runs `make v9-smoke`, removes the stack, and hands the image on as the artifact `fpp-api-image` (a tar, one day). No registry push: `publish-image.yml` publishes, and the beta host is rolled by `deploy-next.yml` (docs/shipping.md, Beta host) |
| `e2e` | lane `app`, after `image`: one job loads the image artifact as `fpp-api:local`, starts its stack and runs every journey (`E2E_MODE=image bun e2e/suite/run.ts`, Playwright on the runner because one test replaces the API container). One retry records a trace and `failOnFlakyTests` keeps the test red; a run that did not pass uploads the HTML report and the traces as the artifact `playwright-report`. The number of journeys is capped by `e2e/suite/cap.ts` in `check-fast` |
| `ui` | lane `app`, on two `ubuntu-24.04-arm` runners: `make ui-test` (the pull request's set, Interface tests), half the cases each (`UI_SHARD`), in the pinned Playwright image on four workers (`UI_WORKERS`), 10 min at most; the screenshots and failure diffs are the artifacts `ui-shots-1` and `ui-shots-2`; in the needs of `ci` |
| `site` | lane `site`: `make site` builds `apps/site` for production and beta, holds each page's JavaScript to its size budget (`make size-site`) and tests the output (scripts, links, page budgets, the draft rule), then `make site-browser` runs the statistics page in the headless shell (`e2e/site`) and `make lab-site` the lab budgets; apps/site/AGENTS.md |
| `lab-room` | lane `app`, after `image`: loads the image artifact, starts `deploy/compose.yml` and runs the room shell's lab budgets (`make lab-room`, `docs/v9/evidence/budgets.md`) |
| `ci` | `if: always()`; `.github/gate.sh` reads `toJSON(needs)` and fails when a needed job failed or was cancelled, or was skipped while `lanes` did not succeed. The only required check of `master` |

A row that adds a lane job (`image`, `e2e`, `site`) gives it `if: needs.lanes.outputs.<lane> == 'true'` and adds it to the `needs` of `ci`; `gate.sh` needs no change.

**No dependency cache.** `bun install --frozen-lockfile` of this workspace (320 packages) was timed on `ubuntu-24.04` on 2026-11-21, in two runs of a job with two arms: one with `~/.bun/install/cache` removed, one with it restored by `actions/cache` v6.1.0.

| Run | Without a cache | With a restored cache |
|-|-|-|
| 1 (the cache was still empty) | 0.69 s | 0.72 s (a miss) |
| 2 | 2.59 s | 3.08 s, plus 1 s for the restore step |

A restored cache did not beat a cold install, so CI keeps none beyond the Bun binary that `setup-bun` caches and the Playwright browser: `e2e` and `arena` restore `~/.cache/ms-playwright` with `actions/cache`, keyed on the Playwright version, and install the browser on a miss only. Measure the Bun cache again when the install passes 15 s.
