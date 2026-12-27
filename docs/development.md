# Development

How the v9 workspace is built and checked. The rules every change follows are in `AGENTS.md` and, by concern, in `.claude/rules/`; the code patterns and the reasons behind the pipeline in `docs/v9/ENGINEERING.md`.

## Contributing

Bug reports and ideas are welcome as [issues](https://github.com/jkrumm/free-planning-poker/issues). Open one before a larger change: the rewrite follows a plan ([plan/v9](plan/v9/plan.md)), mostly built by coding agents.

[AGENTS.md](../AGENTS.md) holds the repo map and the rules, for people as much as for agents. [README.md](README.md) lists every other document.

```bash
bun install --frozen-lockfile   # Bun version: "packageManager" in package.json
make check-fast                 # format, lint, types, boundaries, unit tests
```

CI runs `make check`, which adds the server tests, the build and the interface tests; a pull request skips the parts its lanes do not reach, and `nightly.yml` runs all of it ([Check tiers](#check-tiers)).

A change ships like this:

1. A pull request into `master`, filled from the [template](../.github/pull_request_template.md).
2. Commits as `<type>: <subject>` ([Conventional Commits](https://www.conventionalcommits.org/)).
3. A release note if a user or self-hoster will notice: `bunx changie new`.
4. A green `ci` check, then a rebase merge.

**Version 1**, the app in production today, lives on the branch [`v1`](https://github.com/jkrumm/free-planning-poker/tree/v1). Fixes for the live site go there, not to `master`.

## Toolchain

Every version is pinned exactly; the number is in the file the middle column names (Bun: `packageManager`).

| Tool | Where it is pinned | Note |
|-|-|-|
| Bun | `packageManager` in `package.json` | CI's `setup-bun` and the factory's step image read it; `apps/api/Dockerfile` names it again. `make check-fast` warns when the local Bun differs. Its own `bun check`, `bun lint` and `bun fmt` are the static checks, each with `--no-script`, because a package script of the same name would run instead |
| basalt-config | root, `apps/api` | the shared base for lint, format keys and tsconfig, and the tool versions below as exact pins; `tsconfig.base.json` extends it and adds `lib`, `types` and `noFallthroughCasesInSwitch`, with `noPropertyAccessFromIndexSignature` off (property accesses would change to brackets); `apps/api/tsconfig.json` turns that option on for the API (the strict level, `basaltServer.strict`). Exempt from the Bun cooldown in `bunfig.toml`, as is basalt-ui (the owner's own packages). `make check-fast` runs its pin compare (`bun node_modules/basalt-config/src/pins.ts`) |
| basalt-ui | root, `apps/room`, `apps/site`, `apps/arena`, `arena`, `packages/table` | the owner's design system: tokens, the provider, the lint and stylelint presets (`.oxlintrc.basalt.json`, `.stylelintrc.basalt.json`), the agent layer and `basalt-ui/testing`. The root holds the CLI and the presets' plugins, `apps/room` the runtime; `.basalt/manifest.json` declares the roots. Pinned exactly, exempt from the Bun cooldown |
| TypeScript | root `package.json`, `apps/site` | the native compiler, the version basalt-config pins; `apps/site` declares an older major because `astro check` cannot run on the native one and basalt-ui's doctor refuses a site that resolves it. `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax` come from its tsconfig base |
| `bun lint` | Bun (oxlint built in) | Two configs. `.oxlintrc.base.json` extends basalt-config's base and adds type-only imports, no default export, React rules and the import restrictions below; `make check-fast` runs it over the whole repo, basalt-ui's managed `.basalt/hook.mjs` included, lefthook over the staged files. `.oxlintrc.json` is basalt-ui's: it extends the base and the generated `.oxlintrc.basalt.json`, which `basalt-ui sync` writes (no hand edits). `basalt-ui lint` runs it over the interface roots in `.basalt/manifest.json`; the other roots stay on the base because basalt's rules (literal text, primitives) do not fit server code |
| `bun fmt` | Bun | `oxfmt.config.ts` spreads basalt-config's format keys (width 100, single quotes, no semicolons, trailing commas) and adds the ignore patterns; `bun fmt` reads it. Markdown is left out: the formatter pads tables, and the docs keep the minimal `|-|-|` separator |
| @effect/tsgo, oxlint, oxlint-tsgolint | `apps/api` | one set of basalt-server's `effect-tools.json` (`basalt-server doctor` fails another): Effect's type-aware lint rules run by `effect-tsgo oxlint` from `apps/api` with `apps/api/oxlint.effect.json`, over `src/app`, `src/db`, `src/jobs` and `src/core`. Stock oxlint cannot load them. Only `apps/api` installs oxlint and oxlint-tsgolint now, for this one lint: the other lints are `bun lint` |
| lefthook | root | pre-commit: `bun fmt --check`, `bun lint` (base config) and `basalt-ui lint --changed` on staged files; commit-msg: commitlint |
| drizzle-orm, drizzle-kit | `apps/api` | the release candidate, because basalt-server's `versions.json` pins it and its Effect driver (`drizzle-orm/effect-postgres`, behind `basalt-server/effect/db`) is only there. Migrations are the folders `apps/api/drizzle/<timestamp>_<name>/migration.sql` of drizzle-kit; `bun --env-file=.env.tpl run db:migrate` in `apps/api` (`scripts/migrate.ts`) applies them to `DATABASE_URL` with the migrator and lock the API uses at start |
| Astro | `apps/site` | with `@astrojs/mdx` and `@astrojs/sitemap`; run on Bun in CI |
| Vite, React, TanStack Router | `apps/room` | `@vitejs/plugin-react` with `@rolldown/plugin-babel` and `babel-plugin-react-compiler` runs the React Compiler; `@tanstack/router-plugin` writes the committed `routeTree.gen.ts`. Peers the isolated linker needs are declared beside them (`@babel/core`, `rolldown`) |
| Lingui | `packages/i18n`, `apps/room` | `@lingui/core`, `react`, `cli`, `vite-plugin` (native macro transform: no Babel step for macros). Its Bun twin for tests is `apps/room/test/lingui-bun.ts` |
| Playwright, axe-core | `apps/room`, `e2e`; `apps/room/test/ui/image` | The interface harness runs in the Playwright image of the same version, pinned by digest; move them together with the two `step.Dockerfile`s (`test/ui/cases.test.ts` compares all of these) and with `packages/test-kit`, which no test compares |
| happy-dom | `apps/room`, `packages/table`, `packages/test-kit` | the DOM of the component tests, through `@happy-dom/global-registrator` (pinned in `packages/test-kit`) |
| Effect, @effect/sql-pg, @effect/opentelemetry | `apps/api` | the versions of basalt-server's `versions.json` (`basalt-server doctor` fails another, and any `@effect/*` package that differs from `effect`). Only in `apps/api/src/app`, `src/db`, `src/jobs`, the API's tests and `infra` (at the same pin); nothing from `effect/unstable`, except the modules named under `allowedUnstableApis` of the `@effect/language-service` plugin in `tsconfig.json` (`effect/http`, `effect/sql`, `@effect/opentelemetry/OtelTracer`: basalt-server's own parts and the HTTP client of `src/app/messages.ts` use them). The pool is `@effect/sql-pg`'s, the database Drizzle's Effect driver on it, both from `basalt-server/effect/db` (`src/db/client.ts`) |
| Alchemy, Effect | `infra` | `alchemy` and `@alchemy.run/cloudflare` (a beta) deploy `apps/site` (`docs/shipping.md`, Site). `effect` follows `apps/api`'s pin (`infra/AGENTS.md`), and the root `overrides` holds `@effect/sql-d1` to it |
| Elysia | `apps/api` | by the owner's ruling; never installed by tag, and moved only with basalt-server's `versions.json` (`basalt-server doctor` fails another). Its peers `typebox`, `exact-mirror` and `openapi-types` are pinned beside it |
| basalt-server | `apps/api`, `e2e`, `packages/telemetry` (dev) | the lifecycle, `startTelemetry`, the test kit, the lint preset and `doctor`; the owner's package, exempt from the cooldown |

`bunfig.toml` sets the isolated linker (a package resolves only what it declares), exact pins for `bun add`, and a 3-day release-age cooldown. CI installs with `bun install --frozen-lockfile`.

The API needs `DATABASE_URL` and `VISITOR_KEY` (the device hash's key, 32 characters or more) and refuses to start without them. `bun run dev` in `apps/api` loads both from `apps/api/.env.tpl` (local values, no secret) and expects a database migrated with `db:migrate`. `UMAMI_URL` (a bare host gets https), `UMAMI_API_KEY` and `UMAMI_WEBSITE_ID` (the image sets it) are optional: with all three the traffic job reads Umami.

## Check tiers

| Target | Steps |
|-|-|
| `make check-fast` | `check-fast-static` first, outside the test slot: the pin compare, `bun fmt --check`, the type-aware lints (the base config, `apps/api`'s, the Effect lint), `basalt-ui` lint and `sync --check`, the message check and `bun check` over the six projects. Then in the slot (`check-fast-steps`): boundaries, the public scan, `basalt-server doctor`, the release-note gate, the unit tier with its time check (it holds the journey cap, `e2e/suite/cap.test.ts`, and batches the pending release notes on a copy, `scripts/release-notes.test.ts`), and `factory plan check` and `factory project check` where the CLI exists. The `Makefile` holds each step's command |
| `make check` | `check-fast`, `basalt-ui doctor` (not in `check-fast`), the gate's own test (`scripts/check-fragment.test.sh`), the message check's planted-fault tests (`packages/i18n/scripts/messages.planted.test.ts`), then `make test-server` (the `*.server.test.ts` files), then `make build` (the room app into `apps/room/dist`, its entry-size budget of 180 kB gzip (`make size-room`), the API bundle), then `make ui-test` (Interface tests; skipped with `SKIP_UI=1`, as CI's `check` job does). `LANE_APP=false` leaves out the server tier and the render tests, `LANE_I18N=false` the planted-fault tests: CI's `check` job sets them from the lanes of a pull request |

Each step prints `==> <step> (<seconds> s)` when it ends; a failure prints `==> FAILED: <step>` and stops the target. `bun test` runs the unit tier's files in 2 worker processes (`UNIT_WORKERS`), each file with a fresh global; a unit test and a site test time out after 30 s (`UNIT_TIMEOUT_MS`; the site run had Bun's 5 s, which a cold or loaded host passes while it reads four builds). The render-test harness loads every deferred part and the table's chunk when the file loads (`apps/room/test/harness.tsx`), and `bar.test.tsx` and `rail.test.tsx` load the tooltip chunk at their top, where no test timeout runs. Outside CI the unit tier stops after 3 failures per worker and the site tests after 3 in all (`TEST_BAIL`): a broken mount fails each test at its timeout, and one red run held a slot for 11.4 minutes against 25 s green (2026-12-21). CI lists every failure. The tier is `check-fast`'s memory peak (budget 2048 MiB): it runs 2 workers, tells JavaScriptCore the host has 1 GiB (`UNIT_HEAP`), and caches what the test preload compiles with Babel and Lingui (`apps/room/test/lingui-cache.ts`). Every `bun test` process is bounded at 2048 MiB by `scripts/test-memory-guard.ts` (preloaded by `bunfig.toml`): a failing `expect(element).toBeNull()` on a mounted happy-dom node makes Bun print the whole object graph in one synchronous call, which no test timeout stops (one run reached 57 GiB). `installDomShims()` is the fix; the guard is the fence. A test step writes JUnit to `$FACTORY_JUNIT_DIR/<step>.xml` when that variable is set.

**The API's contract file.** `apps/api/openapi.json` is the OpenAPI document of the routes, built in process on fakes by basalt-server's `checkContract` (`apps/api/test/openapi.test.ts`, in the unit tier). `make spec` rewrites it; `make check-fast` fails while it differs from the routes, naming the byte where it differs, so a route change commits the file with it. A route with no 2xx response schema is `detail: { hide: true }` (`POST /api/otel`, `HEAD /api/health`); an answer that is no problem document is listed in `nonProblem` of `apps/api/src/http/contract.ts`.

**Render tests only where a change reaches them.** Outside CI `make check-fast` runs the render tests under `apps/room/src` and `packages/table/src` only where the branch changes something they read; the paths are listed in `scripts/render-tests.ts` (Markdown and `apps/room/test/ui` count as no change), which prints one line when it leaves them out. With no change, or where git cannot say, they run. CI's `check` job does the same on a pull request without lane `app` and runs every test otherwise, as `nightly.yml` does, so a test that starts reading something else adds its path to that list in the same change.

**The static checks.** `make check-fast-static` runs first, outside the test slot, so a type or lint error shows at once. The Effect lint runs on oxlint's default thread count: the 2-thread cap (`LINT_THREADS`, 2026-12-09) guarded an amd64 step container that no longer runs it, and it passed uncapped on Bun 1.5.0 (2.6 s, 125 MiB peak). `bun check` caches nothing.

**What the unit tier leaves out.** The arena's entries render in `make arena`, which no CI job runs since the arena closed. The planted-fault tests of the message check, each of which spawns lingui, run in `make check` (on a pull request only where `packages/i18n` or `apps/room/src` changed); `make check-fast` runs the check itself once.

**No test file over its limit, gated in CI.** A file's limit is 40 ms for each of its tests, and 3 s where that is more (Budgets). `scripts/unit-times.ts` reads the unit step's JUnit file: in CI it runs a file over its limit once more alone and fails when it is over again (the limit ×3 on the slower runner); on the mini it prints the five slowest files and exits 0, so host load cannot red `make check-fast`. A file over its limit that stays in the tier has a ceiling in the script's `EXEMPT` table, which only goes down. On a step host (`FACTORY_STEP_CORES`) the script is skipped.

**`make check-fast` on a step host.** `project.yaml` declares `check-fast` `remote: true`: the factory may run `make check-fast-steps` in its step image on the VPS or the MacBook, and a red there is run again on the mini. A run there takes 4 to 7 times as long: the unit step 197 and 269 s on 2026-12-21 against 31 to 38 s on the mini (1,973 tests), with no line naming the host, so a figure for `make check-fast` names where it ran, and `FACTORY_SLOT_REMOTE=0 make check-fast` is the run on the mini. The step container sets `CI=true`, which the `Makefile` does not take for CI there (`CI_RUN`), so the unit step leaves the render tests out. The unit tier must stay under bun's 30 s timeout on a host a third as fast as the mini: the scorecard's floor test is one test per scenario for that reason. `scripts/unit-times.ts` is skipped there, and `factory plan check` and `factory project check` run on the mini after the step, since the step image has no factory CLI.

`make check` runs the server tier through `factory slot run` where the factory CLI exists; `project.yaml` declares it as the step `test-server` with `remote: true`, so the factory may run it on its Linux step host (PostgreSQL 16 there, 18 in CI). The tier's files run in 4 worker processes (`SERVER_WORKERS`) with a 30 s test timeout (`SERVER_TIMEOUT_MS`). The outage test stops Postgres for 5 s in the tier and 60 s nightly via `FPP_OUTAGE_MS`.

### Budgets

Each speed figure is a target that grows with its suite: so much per test or per case, from the measurement of 2026-12-09 ([room-verdict-3.md, Numbers](v9/evidence/room-verdict-3.md#numbers)), the slowest value divided by the count, rounded up. A suite that gets slower per test misses it. Only the test file limit is a gate (CI). `project.yaml`'s `budgets.fast` must be a fixed duration (the factory's schema), so it holds the `check-fast` rule at the suite's size: 80 s at 1,700 unit tests; raise it with the suite. A change starts red at the lowest tier (`.claude/rules/tests.md`, "Red first"). The row key beside each rule is the plan row that built the tier.

| Target | Rule | From | Row |
|-|-|-|-|
| `make check-fast` | 45 ms per unit test on the mini, 65 ms in CI | 65.4 s for 1,610 tests on the mini (41 ms); 97 s in CI's `check` job (60 ms, run 48351558145) | v9-tests-room-split |
| Unit step | 25 ms per test on the mini | 38.3 s for 1,610 tests (24 ms) | v9-tests-room-split |
| Test file | 40 ms per test of the file, 3 s where that is more; × 3 in CI | `packages/table/src/table.test.tsx`: 5.44 s for 138 tests (39 ms) | v9-tests-room-split |
| Unit tier | 50 simulator seeds, 100 client seeds, 1000 property runs (the nightly runs 10,000 simulator seeds and 2000 client seeds) | counts, not times | v9-tests-unit-lanes |
| Simulator seed | 50 ms of CPU at most (`bun run sim --seeds 200 --max-ms-per-seed 50`) | 12.8 ms | v9-tests-sim-speed |
| Server tier | 150 ms per test, outage length injectable | 13.9 s for 97 tests (143 ms) | v9-tests-outage |
| Interface job | each of CI's `ui` jobs 1 s per case it runs, setup included; about 280 cases; the language sweep nightly | 161 s for a job of 174 cases (0.93 s) | v9-tests-ui-trim |
| End-to-end suite | at most 12 tests, 8 s per test from the start of the suite (the step `bun e2e/suite/run.ts` of CI's job `e2e`); the image build and the setup before it do not count | 87 s for 12 tests (7.25 s), the median of 10 runs on 2026-12-24 | v9-tests-e2e-job, v9-tests-e2e-trim |

## Tests

- **A port** comes from `freePort()` (`basalt-server/test`): the OS hands one out on 127.0.0.1.
- **A database** comes from `startTestDatabase()` (`basalt-server/test`): one private cluster under `/tmp` per `bun test` run, shared by its workers, TCP on 127.0.0.1 only, durability off, and a database with its own role per call; `stop()` drops it, and the cluster goes when the run ends. Binaries come from `PG_BIN_DIR`, else the `initdb` on PATH, else Homebrew's. The outage test alone starts a cluster of its own with `startTestCluster()` (`basalt-server/test`), because it stops and restarts the server (`halt`, `resume`): 5 s in the tier, 60 s nightly via `FPP_OUTAGE_MS`.
- A file that starts Postgres is named `*.server.test.ts`. `@fpp/test-kit` may be imported by test files only.

## Interface tests

Two tiers prove a screen. Behaviour (what a click does, what the room says) is `bun test` on happy-dom (the render tests beside their code, `apps/room/src/**/*.test.tsx`), in `make check-fast` (outside CI only where a change reaches them, see Check tiers). Everything that needs layout is `apps/room/test/ui`: Chromium inside Playwright's image, pinned by version and digest (`apps/room/test/ui/image`), the same arm64 image on the mini and in CI's `ui` job.

| Target | Does |
|-|-|
| `make ui-test [UI_SWEEP=full]` | the pull request's set (below), or every case: mounts the state, compares its screenshot with the baseline and runs the overflow check, with axe on the screenshot and pseudo-locale cases; then the checks of the checks (a planted overflowing label and a planted contrast violation are found) |
| `make ui-shots [STATES=<pattern>]` | writes every case, those without a baseline too, as `<feature>--<state>--<width>--<theme>[--<locale>].png` plus `index.md` into `apps/room/ui-shots` (git-ignored); only `room.ui.ts` and `result.ui.ts` run, so the checks of `ui-test` do not |
| `make ui-shots-update [STATES=<pattern>]` | rewrites the baselines in `apps/room/test/ui/baselines` that no longer pass their comparison and writes missing ones, in the container only; without `STATES`, a green run also deletes the baselines no case compares |
| `make ui-image` | pulls the pinned image |

`STATES` is a part of a case's name, or a glob over the whole name with `*`. Off CI, `ui-test` and `e2e-polish` print one skip line and pass when `make lanes` finds no change to their lane (`ui` and `app`), as CI's jobs skip; `STATES` and `UI_SWEEP` run `ui-test`, `E2E_ARGS` and `POLISH` run `e2e-polish`. Each target runs in a factory slot where there is one; `ui-states`, `ui-shots`, `ui-shots-update` and `arena-score` are steps that may run on a step host too: `project.yaml` names the variables they read (`vars`) and the files they bring back (`returns`). The container has no network and no mount: `test/ui/run.ts` copies a staged tree in and the results out, because the mini's Docker does not see the checkout. The step `ui-test` has its own image (`test/ui/step.Dockerfile`, `UI_IN_IMAGE=1`), and on a step host `run.ts` runs Playwright in place, in all three modes. The baselines are arm64 renderings, so the step names arm64 alone. A comparison or an update stops after 10 failed cases (`maxFailures` in `playwright.config.ts`), since the cases after the tenth repeat the first ten's fault; `make ui-shots` runs every case, and `test/ui/failure-cap.test.ts` holds the three. Off CI a comparison or an update runs the screenshot cases (project `shots`) first and the others (project `sweep`, tagged `@sweep`) only when those are green; a step host counts as off CI (`FACTORY_STEP_CORES`), although its container sets `CI=true`. The pull request's set is CI's job `ui`; the full set is the job `ui` of `nightly.yml`. `run.ts` caps the container's memory (`MEMORY_MIB`); the shards and workers are in `ci.yml`.

**Two sets** (`test/ui/cases.ts`). `ALL_CASES` is every screenshot case and state at 360 px in es, fr, zh, pt-BR and the pseudo-locale. A pull request runs `pullRequestCases(ALL_CASES)`: every screenshot case but the nightly ones (`nightlyShot`: the 20 connection-status shots at 1920 px, the higher-contrast table and the failing line), plus the states of `PR_LANGUAGE_STATES` in the four translated languages. `UI_SWEEP=full`, any `STATES`, `ui-shots` and `ui-shots-update` run `ALL_CASES`. A new state adds its cases to `ALL_CASES` and its screenshots to `SHOTS`; it joins the language sweep only through `PR_LANGUAGE_STATES`.

- **States** (`cases.ts`): the name field, the room in each of the ten connection statuses of `@fpp/room-client`, the seat list of each of the arena's 30 scenarios (`@fpp/table/scenarios`), the lobby's screens. A state is mounted by name: `fixtures.ts` hands the app an `AppEnv` whose room client holds one fixed state (no socket), `mount.ts` sets the width (one of the ten in `HEIGHTS`, `cases.ts`), theme, reduced motion and the clock.
- **A new screen** adds its state to `STATES`, its screenshot cases to `SHOTS`, runs `make ui-shots-update STATES=<name>` and commits the PNGs. Every state without a screenshot case still gets the overflow check at 360 px in es, fr, zh, pt-BR and the pseudo-locale (`SWEPT`), and axe in the pseudo-locale, in the nightly and in a run with `STATES`.
- **axe** (`axe-core`, pinned): moderate, serious and critical findings fail.
- **Overflow** (`@fpp/test-kit/overflow`, shared with the polish suite): text clipped, ellipsised or wider than its box, a control whose placeholder or chosen option does not fit, or a document that scrolls sideways fails, naming the test id, locale and width. What a person typed into a field scrolls inside it and is no finding.
- **Pseudo-locale** (`pseudoMessages` of `basalt-ui/testing`, called in `main.tsx`): made in the page from the English catalogue, accented and bracketed, each message padded to at least its German length and at least 1.4 times its English one, in words of at most ten letters.
- **What a shot shows:** from 700 px the panels are the rail's, one open at a time. A panel state (`topics`, `summary`, `insights`, the feedback states) opens its panel and is that panel alone, clipped to the viewport; every other state is the room with the rail as the state left it, closed on a new device, and the `rail` states show the room with each panel open (`capture` in `room.ui.ts`). Below 700 px the panels are sheets that only their own states open.
- **Determinism and threshold:** clock fixed, animations disabled, caret hidden, no random id. A pixel differs when its colour is off by more than 0.2 (Playwright's default distance) and one differing pixel fails (`maxDiffPixels: 0`): the same image on the same architecture renders the same bytes.
- **A pull request shows its screens as the committed baselines** (GitHub renders old and new side by side) and lists the files it changed; CI's artifacts `ui-shots-1` and `ui-shots-2` hold every screenshot of the run, half each, and the diffs of a failed one.
- **JUnit:** `$FACTORY_JUNIT_DIR/ui-<mode>.xml` when the variable is set.
- **Not in `check-fast`:** one run takes longer than the whole budget of `check-fast`.
- **The arena's scorecard** (`make arena-score`) runs the headless shell natively on the mini and inside `test/ui/step.Dockerfile` on a step host, so its pictures depend on where it ran and do not share fonts with the room's baselines.
- **`basalt-ui shot` renders a named state** (`/test/ui/?state=room--kick`, from `apps/room` after the harness build; the design reviewer's command is in `apps/room/AGENTS.md`). It has no baselines or text overflow check (basalt-ui Issue 4498, whose pseudo-locale is used above), so `apps/room/test/ui` is the comparison.

## Public scan

This repository is public, so the public scan (`scripts/public-scan.ts`, a step of `make check-fast`, which runs basalt-config's `basalt-config/public-scan`) fails on any tracked text file that holds an internal host, an IPv4 address outside loopback and the documentation ranges, a token shape, or a 1Password reference. It knows shapes only: a list of names to refuse would itself publish them. The output names `path:line: rule` and the first four characters of the match.

- Test data uses the RFC 5737 ranges (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) and `.example` hosts.
- A false positive is fixed in basalt-config's public scan, with a case in its tests, and reaches this repository by a bump of the pin in `package.json`; it never adds a name to a list here. This repository keeps no copy of the rules.
- The scan reads the tracked tree, not history.

## Boundaries

`scripts/boundaries.ts` reads `boundaries.toml`, the repo map as data, and checks every source file under `apps/`, `packages/`, `e2e/`, `arena/`, `infra/` and `load/`:

- an import of `@fpp/<x>` only where the table draws the arrow, type-only where it says `types`, and only through `<x>`'s `exports` map; no relative path into another module; no module directory the table does not list
- a pure file: no `node:*`, `bun` or `bun:*` import, relative imports only to pure files, and no `fetch`, `WebSocket`, timers, `Date.now`, `new Date()`, `performance.now`, `Math.random`, crypto randomness, `process` or `Bun`
- an adapter: no `process.env`, `Bun.env` or `import.meta.env`
- a nested `AGENTS.md` at most 8,000 bytes, no ceiling: a file over it fails `make check-fast` (`scripts/boundaries.ts`)
- `elysia` and `@elysia/*` only in `apps/api/src/http` and `src/ws`; `effect` and `@effect/*` only in `apps/api/src/app`, `src/db`, `src/jobs`, `apps/api/test` and `infra`; `effect/unstable` nowhere

Test files are exempt from the class rules, not from the arrows. `scripts/boundaries.test.ts` plants one violation of each kind. oxlint repeats the Elysia and Effect restrictions so an editor shows them as you type.

## Ports

| Port | What |
|-|-|
| 7738 | the Astro site in dev: `bun run dev:site` (the beta target, so the draft translations exist) |
| 7739 | the room app (Vite) |
| 7740 | the API; `bun run dev` starts it with `--watch` |

The API serves the built room app from `apps/room/dist` (`ROOM_APP_DIR` names another directory, as the image does) under `/room`, `/room/*` and `/_room/*`: the shell is never cached, a hashed file is cached as immutable. A rollout renames only the files that changed: the shell alone names the commit (`fpp-build`), and its import map holds the hashes of the chunks (`build.chunkImportMap`), so no chunk names another's hash. Without a build `/room` answers 404 and `src/main.ts` says so on start.

Agents never start these servers. The API opens a room socket only for an `Origin` in `ALLOWED_ORIGINS` (comma-separated; unset, it allows `https://fpp-next.test`, `http://localhost:7739` and its own port). Behind a proxy, `CLIENT_IP_HEADER` names the single-valued header the edge overwrites with the client's address (`cf-connecting-ip` behind Cloudflare, never `x-forwarded-for`), so the per-client limits count clients; without it a proxy on a private or loopback address is no client and only the overall caps apply. `POST /api/contact` and `POST /api/feedback` need the same `Origin` list and send through `EMAIL_GATEWAY_URL` with `EMAIL_GATEWAY_SECRET_KEY`, and `FACTORY_FEEDBACK_URL` with `FACTORY_FEEDBACK_TOKEN`; a route whose two variables are not both set answers 503 (`apps/api/.env.tpl`).

## Image

`apps/api/Dockerfile` builds the one image of the API and the room app it serves (docs/v9/ARCHITECTURE.md, Topology); `deploy/compose.yml` runs it with PostgreSQL 18. The build context is the repository root, trimmed by `.dockerignore`.

**Self-hosting** is that same file, published (row `v9-selfhost`). Decisions:

- **One compose file, one override.** `deploy/compose.yml` is what a self-hoster downloads: the published image, no `build:`, no default for `POSTGRES_PASSWORD` and `VISITOR_KEY` (`${VAR:?message}` stops `docker compose` with a message that names the variable). `deploy/compose.build.yml` adds the `build:` of this checkout; the Makefile layers it (`V9_COMPOSE`) and exports local values for the two secrets, so `make v9-up` needs no setup (unless `deploy/.env` exists, which then supplies them). The end-to-end suite starts the strict file with secrets it generates per run (`e2e/suite/run.ts`), so it tests the file users run. `ALLOWED_ORIGINS` defaults to `localhost` and `127.0.0.1` on the published port, right for the machine itself; a deployment behind a domain sets it.
- **`deploy/.env.example`** lists every setting the compose file passes on, with its default and what unset means. No secret value is in the repository: the two secret lines are empty and the page's commands fill them.
- **The public image** is `ghcr.io/jkrumm/free-planning-poker`, published by `.github/workflows/publish-image.yml`: on a push to `master` that changes an input of the image (its `paths`, held to the Dockerfile by `scripts/publish-image.test.ts`) as `sha-<7 characters>` and `latest`, and on a release (`release.yml` calls it with the tag it made) also as `<version>` and `<major>.<minor>`. `latest` is the newest of those builds, not the newest release, because no release of 9 exists yet and the default tag must pull today. It does not wait for `ci`: a push to master is a merged pull request whose `ci` was green. amd64 only. The package must be public; the image's `org.opencontainers.image.source` label links it to this repository, and `selfhost.yml` pulls it with no login, so a private package fails that step.
- **`/self-hosting`** (`apps/site/src/pages/self-hosting.astro`) holds the commands in `<pre data-commands="start|update|backup|restore">` blocks. `apps/site/scripts/page-commands.ts <block>` prints one from the page's source.
- **What the image runs with, and what looks at it.** The compose file drops every capability of the API container (`cap_drop: [ALL]`) and sets `no-new-privileges`. The room's page carries a content policy (`apps/api/src/http/spa.ts`): everything from its own origin, inline styles, and the shell's own inline scripts by hash; the end-to-end suite fails on a violation. `.github/workflows/security.yml` scans the published `latest` with Grype on Mondays and on dispatch, red on a high or critical finding. The runtime stage runs `apk upgrade` and no workflow keeps a layer cache, so a publish (a merge that changes the image, a release, or `gh workflow run publish-image.yml`) takes Alpine's fixed packages.
- **`.github/workflows/selfhost.yml`** (pull requests that touch `deploy/`, the page or the workflow; nightly at 04:41 UTC; dispatch) runs those blocks as written on a clean `ubuntu-24.04` runner, waits for `/api/health`, runs the `@smoke` tests of the suite against `http://localhost:7740`, then backup and restore, and on a run that is not a pull request the update. It also checks that a start with only the example file stops and names `POSTGRES_PASSWORD`, then `VISITOR_KEY`. On a pull request the raw-file address is swapped for the checkout and the image is built from it under the published name; any other run pulls the published tag anonymously. It is a signal: it is not in the `needs` of `ci`.

| Target | Does |
|-|-|
| `make v9-image` | builds `fpp-api:local` |
| `make v9-up` | builds if needed, starts the stack, waits until both containers are healthy. `FPP_PORT` (default 7740) is the host port on loopback, `FPP_BIND=0.0.0.0` publishes it; `V9_UP_FLAGS=--no-build` starts a loaded image, `V9_PROJECT` names the Compose project |
| `make v9-smoke` | `/api/health` answers 200, `/room/x` returns the shell, `/favicon.svg` and `/favicon.ico` answer as images |
| `make v9-size` | the image's size, uncompressed and as a gzipped `docker save` |
| `make load` | the load test (`load/AGENTS.md`): k6 in a container against this stack behind a proxy, in a Compose project of its own, inside its own slot; `LOAD_SCALE=nightly` for a tenth of the rooms, `HANDOFF=1` replaces the API container halfway. |
| `make v9-down` | removes the stack **and its database volume** |
| `make v9-logs` | the last 200 lines of every container |
| `make v9-replace-api` | what a deploy does to the API: `stop` (SIGTERM and the drain), the drained container's last log lines, `rm`, then a new container on the same database, waited until healthy |

A lead starts the stack inside a slot, on a port from the OS and a project name of its own: `factory slot run -- make v9-up V9_PROJECT=<name> FPP_PORT=<port>`; the factory's Docker hook refuses a bare `v9-up` from a worktree.

- **Stages.** `oven/bun:<packageManager version>-alpine` builds: `bun install --frozen-lockfile` for the room app and the API only (every workspace manifest is copied first, because Bun checks the whole graph against `bun.lock`: a new workspace member needs its `COPY` line, and CI's job `e2e` says so when it is missing), the Vite build, and `bun build` of the API into one file, never minified (span names come from function names). The importer (`apps/api/scripts/import-v1.ts`) is bundled the same way as a second file, `import-v1.js`. The runtime stage holds only `main.js`, `import-v1.js`, `drizzle/` and the built room app, owned by root, and runs as the base image's `bun` user.
- **Moving Bun.** `BUN_VERSION` in the Dockerfile is the `packageManager` version; change both together.
- **Environment.** `DATABASE_URL` is built from `POSTGRES_PASSWORD`, and `VISITOR_KEY` and `POSTGRES_PASSWORD` have no default in the compose file; the Makefile exports local values for them (`make v9-up`) unless `deploy/.env` exists, a deployment's `.env` sets them and `ALLOWED_ORIGINS`. `OTEL_SERVICE_VERSION` is a build argument (the commit; `local` without one) and reaches the API as `GIT_SHA` and `APP_VERSION`.
- **Migrations** run on start where `MIGRATE_ON_START=true` (the image sets it; development and tests leave it off, so a process still starts without a database) (`migrateOnStart` in `src/db/client.ts`, called by `src/main.ts`): an advisory lock held by the migrating transaction makes two starting containers apply them one after the other. `MIGRATIONS_DIR` names the folder (`/app/drizzle` in the image). A failed migration, or a database that is not there, stops the process: the container never serves on an old schema, and the restart policy (or the orchestrator's health wait) tries again.
- **Health and stop.** The health check is `/api/health` (503 while draining, so a stopping container is unhealthy). SIGTERM reaches Bun as PID 1; the drain exits 0 well inside the compose `stop_grace_period` of 30 s.

## End-to-end suite

`e2e/suite` drives one browser context per seat against a stack of its own on a port the system picks (`e2e/AGENTS.md` has the rules for writing a test). `make e2e` runs it natively, with no Docker engine: the room app and the API are built as the Dockerfile does, the API runs with `bun` on a private PostgreSQL, and both are removed afterwards. `E2E_MODE=image make e2e` runs the image instead, from `deploy/compose.yml`; CI runs this mode. In a factory slot the steps `e2e` and `e2e-polish` run on a step host (`e2e/step.Dockerfile`), and a red there is run again on the mini. `E2E_ARGS` goes to Playwright. Off CI, a step host included (`FACTORY_STEP_CORES`), a red run stops after 5 failed tests, a polish run after 2 (its tests may take 300 s), and no test is retried (`maxFailures` and `retries` in the two `playwright.config.ts`); CI still reports every finding (`e2e/suite/failure-cap.test.ts`). `make e2e-beta E2E_BASE_URL=<origin>` runs the `@smoke` tests against a running host and refuses the production host. Every test makes its own room; `restart.e2e.ts` starts a stack of its own, because it replaces the API.

## CI

`.github/workflows/ci.yml`, on pull requests and pushes to `master`, on `ubuntu-24.04`:

| Job | Does |
|-|-|
| `proven` | a push to `master` only: the action `jkrumm/basalt-server/.github/actions/proven`, pinned by commit, finds the merged pull request's green `pull_request` run when the pushed commit has exactly the tree of that pull request's head, the head contains the master tip the push moved from and master's last judged run is green, and outputs its id; `lanes`, `check` and every lane job are then skipped and the job summary names the run. Any doubt (a direct push, another tree, a head with no green run, a red master, a failed lookup) outputs nothing and the whole gate runs; the job never fails the run (`continue-on-error`) |
| `lanes` | `.github/lanes.sh` reads `.github/lanes` and the diff and outputs `app`, `ui`, `site` and `i18n` as booleans (`i18n`, `packages/i18n` and `apps/room/src`, has no job: `check` reads it); a change on the `every` line (`.github/`, `bun.lock`, `package.json`, `bunfig.toml`, `tsconfig.base.json`) selects every lane |
| `check` | installs the PostgreSQL 18 server binaries from PGDG (`.github/postgres.sh`, no cluster), `bun install --frozen-lockfile`, `make check` with `PG_BIN_DIR` set. On a pull request it reads the lanes itself: without lane `app` no PostgreSQL, server tests or render tests, without lane `i18n` no planted-fault tests; a master push and `nightly.yml`'s job `check` run all of it |
| `e2e` | lane `app`: builds `apps/api/Dockerfile` as `fpp-api:local`, without a layer cache, checks its file modes (`make v9-image-perms`), starts `deploy/compose.yml` from it, runs `make v9-smoke` and removes the stack; then runs every journey against a new stack of the same image (`E2E_MODE=image bun e2e/suite/run.ts`, Playwright on the runner because one test replaces the API container). The first failed attempt keeps its trace and `failOnFlakyTests` keeps a retried test red; a run that did not pass uploads the HTML report and the traces as the artifact `playwright-report`. The number of journeys is capped by `e2e/suite/cap.ts` in `check-fast`. No registry push: `publish-image.yml` publishes, and the beta host is rolled by `deploy-next.yml` (docs/shipping.md, Beta host) |
| `polish` | lane `app`, without the image: builds the stack from the checkout as plain processes (`E2E_MODE=native`, PostgreSQL from `.github/postgres.sh`) and runs the pull request's part of the polish suite (`e2e/polish`: the arena's scenarios at 5 and 30 seats in the real room, one thumb at 360 px, the overlays, the keyboard round, the reveal's frame times); runs in two shards on their own runners (`matrix.part`: `thumb`, `rest`), each with its own stack and two Playwright workers (`E2E_WORKERS`), so the job takes the longer shard; `rest` then runs the frame times in a step of their own (`--no-deps --project frames`, also when `rest` was red), its `test-results` and report folders moved aside first (`-rest`); uploads `polish-results-<part>` (measurements, traces of a failed attempt, HTML report) |
| `ui` | lane `ui` (the room app, its workspace dependencies, the site's mark and the Makefile: what the harness reads, not `apps/api` or `deploy`), on two `ubuntu-24.04-arm` runners: `make ui-test` (the pull request's set, Interface tests), half the cases each (`UI_SHARD`), in the pinned Playwright image on four workers (`UI_WORKERS`), 10 min at most; the screenshots and failure diffs are the artifacts `ui-shots-1` and `ui-shots-2`; in the needs of `ci` |
| `site` | lane `site`: `make site` builds `apps/site` for production and beta, holds each page's JavaScript to its size budget (`make size-site`) and tests the output (scripts, links, page budgets, the draft rule), then `make site-browser` runs the statistics and landing pages in the headless shell (`e2e/site`; `nightly.yml`'s job `site-browser` runs both every night, because one test builds the room app). The lab budgets run nightly (`nightly.yml`, jobs `lab-site` and `lab-room`; `docs/v9/evidence/budgets.md`) |
| `ci` | `if: always()`; `.github/gate.sh` reads `toJSON(needs)` and fails when a needed job failed or was cancelled, or was skipped although `lanes` did not succeed or did not say `false` for its lane; a run on which `proven` succeeded with a run id may skip every other job. The only required check of `master` (`scripts/gate.test.ts` holds its rules) |

**Docker Hub is not pulled anonymously.** The job `e2e` of `ci.yml`, `load`, `polish` and `lab-room` of `nightly.yml`, `publish-image.yml`'s `publish` and `selfhost.yml`'s `selfhost` run `.github/docker-mirror.sh` first: it points the runner's daemon at the `mirror.gcr.io` pull-through cache and pulls the official images of `deploy/compose.yml` from it by name. BuildKit gets the same mirror (`buildkitd-config-inline`), and `selfhost.yml`'s update step names the mirror's `postgres` in a `compose.override.yaml` (CI only). A mirror miss falls back to Docker Hub.

**The interface image is pulled in two bounded attempts.** Job `ui` has no Playwright image on its runner, so `make ui-image` pulls it from `mcr.microsoft.com` on every run. Each attempt is cut after 3 min, since one stalled pull once held a job to its 10 min; the second attempt keeps the layers already there.

A master run may thus be one job, a `success` standing on the pull request's run, in under 3 minutes instead of about 8; `factory land` merges only a head that contains master, so a merge's tree is the pull request head's by construction. A multi-commit pull request is rebased, so the merged tip's first parent is a rewritten commit: `proven` compares the head with the push event's `before`, the master tip the push moved from.

A row that adds a lane job gives it `if: ${{ !cancelled() && needs.lanes.result == 'success' && needs.lanes.outputs.<lane> == 'true' }}` (and the result of every other job it needs), adds it to the `needs` of `ci` and names its lane in `lane_of` of `gate.sh`. Without a status function the `if` carries success() over the whole `needs` chain, so a pull request, where `proven` is skipped, would skip the job (`scripts/gate.test.ts` holds both).

**No dependency cache.** A restored cache did not beat a cold `bun install --frozen-lockfile` (`docs/v9/ENGINEERING.md`, CI), so CI keeps none beyond the Bun binary that `setup-bun` caches and the Playwright browser: `site`, `e2e` and `polish` restore `~/.cache/ms-playwright` with `actions/cache`, keyed on the Playwright version, and install the browser on a miss only. Measure the Bun cache again when the install passes 15 s.
