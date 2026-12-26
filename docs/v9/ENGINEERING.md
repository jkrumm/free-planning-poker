# v9 engineering

Why the code is written and checked the way it is: the patterns, the rules a script enforces, the CI decisions and the development loop. `ARCHITECTURE.md` says what the system is; the toolchain, check tiers, tests and CI jobs are in `../development.md`; how a row ships is in the root `AGENTS.md` and `../shipping.md`. A fact this page or `ARCHITECTURE.md` got wrong is corrected in the pull request that finds it. It binds everything on `master`. Sources: `research/r09-testing-ci.md`, `research/r14-ci-hosted-runners.md`, and the pipelines this estate already runs in basalt-ui, weatherorb and software-factory.

## Where v1 lives

v1 needs no work until the cutover (the owner's ruling of 2026-11-20), so the two versions do not share a branch: `master` is v9 only, and v1 is frozen on the branch `v1`, where it keeps running in production.

| | v1 | v9 |
|-|-|-|
| Code | the branch `v1`, tagged at the freeze | `master` |
| Production | Vercel builds `v1` as its Production Branch; `deploy.yml` on that branch rolls out the server and the analytics service | the beta host until the cutover |
| A fix, should one be needed | a commit on `v1`; the push deploys it | a row |
| CI | that branch's own workflows | `ci.yml` |

Two other layouts were dropped: side by side in one tree (every shared root file would carry two toolchains for months) and a `v9/` directory promoted at the end (the promotion renames every path at the cutover).

Two limits. A manual redeploy of v1 is an empty commit on `v1`, because a workflow can be dispatched by hand only while its file is on the default branch. And v1 gets no dependency updates while frozen.

Leads read v1 with `git show origin/v1:<path>`: the behaviour behind the table "What changes for a v1 user" in `UX.md`, the sounds, the copy and the importer's source schema come from there.

## Targets

| What | Target | Measured by |
|-|-|-|
| `make check-fast`, warm, on the mini | 45 ms per unit test (`../development.md`, Budgets) | `budgets.fast` in `project.yaml`, the rule at the suite's size; the factory signals a breach |
| CI on a pull request, wall clock | 8 min median, 12 min at the 90th percentile | the elapsed time of the whole `ci.yml` run, read weekly from `gh run list` |
| Format and lint of staged files on commit | 2 s at most | lefthook's summary |
| Room entry JavaScript | 180 kB gzip at most | size-limit in CI |
| Flaky tests | none tolerated: a test that fails once without a code change is fixed or deleted in the next row that touches its area | JUnit history through `factory read throughput` |

The tier budgets (`check-fast`, unit tier, simulator seed, server tier, interface job, end-to-end suite) are in `../development.md`, Budgets. A target that is missed is reported with its number; it is never met by removing a check.

## Code patterns

Ten patterns carry the codebase. Each names the failure it prevents.

| Pattern | Rule | Prevents |
|-|-|-|
| Functional core, imperative shell | `packages/room-core` decides; adapters do. The core returns state, events and effects as data. Adapters persist, publish and time them | logic that can only be tested through a socket |
| Decide, then evolve | A command becomes events in `decide`. Only `evolve` changes the room; `step` only adds the command's id to the dedupe log. Only events are published (`ARCHITECTURE.md`, "How a change happens") | rules scattered over handlers, and state that changed without a trace |
| Effect where I/O fails | In `apps/api`, code that waits on something that can fail (Postgres, a schedule, a webhook, shutdown) is an Effect program behind a plain port. The core, the room loop and the browser import no Effect | hand-rolled retry loops and half-released resources on one side, a runtime inside pure code on the other |
| Ports and adapters | Every outside thing the core needs is an interface in `room-core` (transport, store, history, clock, ids, telemetry) with one production adapter and one in-memory adapter. Tests replace an adapter; they never mock a module | test doubles that drift from the real thing |
| Parse at the edge | A frame or request is validated once, where it enters the process. Past that point code trusts its types and validates nothing again | double validation and the bugs between two validators |
| Expected outcomes are values | A rejected command is a `nack` with a reason from a closed enum; an HTTP business error is a typed response. Exceptions mean a bug | `try` and `catch` as control flow, and user mistakes paged as errors |
| Capture once | An exception is recorded once, at a boundary: the runtime's command boundary, Elysia's `onError`, the browser's global handlers. Code below a boundary never catches to log | double capture |
| Injected time and chance | Nothing below an app's entry file reads the clock, a random source or the environment. They arrive as arguments | tests that sleep, and runs that cannot be replayed |
| Messages, not strings | Everything a person reads comes from the message catalogue, with plural rules; numbers and dates go through `Intl`; spacing and alignment use logical properties (`ARCHITECTURE.md`, invariant 18) | a second pass over every component when the second language arrives |
| One store per room on the client | `@fpp/room-client` owns room state. Components read it through selectors. TanStack Query holds HTTP data only. Preferences go through basalt-ui's `persisted`. No global store library | state in three places, which is v1's hardest bug source |

Carried over from v1 because they work:

- the `recordError(error, { component, action }, severity)` signature; its severity tree is the comment on `SEVERITIES` in `packages/telemetry/src/names.ts`
- the list of what is never captured: user input, business conflicts, WebSocket close 1006
- the registry of attribute, event and metric names with derived types
- events as log records with `event.name`
- gauges as callbacks that sample state

Changed from v1:

- Domain events are emitted by the adapter from the reducer's output, never inside the reducer.
- The untyped `extra` bag and the module-level user context are gone.

### React

- The React Compiler is on. No `useMemo`, `useCallback` or `memo` for speed; keep one only where an identity feeds an external API, with the reason beside it.
- An effect synchronises with something outside React and does nothing else. `exhaustive-deps` is on (v1 switched it off).
- A component in `packages/table` takes a view and callbacks. It never imports `@fpp/room-client`, so every table state can be rendered from a fixture.
- A lint suppression carries its reason on the same line.

### Validation

Protocol frames are Zod schemas in `packages/room-core`: the package depends on no framework, so the protocol does not move when Elysia does. HTTP routes in `apps/api` use Elysia's own `t` (TypeBox, as Elysia 2 ships it), because Eden's type inference and the OpenAPI output are native to it; whether Eden keeps its types with Zod schemas is not documented. The browser bundle imports types only and ships no validator.

### Files and names

- Files are kebab-case, with a role suffix where a module has several parts: `kernel.decide.ts`, `kernel.evolve.ts`.
- Named exports only. `type` for data, `interface` for ports.
- A package exposes what its `exports` map lists and nothing else. No other barrel file.
- A test sits beside its code as `*.test.ts`. Playwright files end in `*.e2e.ts`, so `bun test` never picks them up.
- The API parses its environment once in `apps/api/src/env.ts` and passes values down.

### Migrations

Two server versions run against one database during every deploy. A migration must therefore work with the previous release's code: add first (expand), ship, remove in a later release (contract). A migration that drops or renames something the previous release reads is refused by review. Migrations only go forward.

### Dependencies

Exact pins. A pre-release such as Elysia 2 is installed by version, never by tag: `latest` on npm is an older line, and the tags have moved before. A new runtime dependency names its reason and its size in the pull request. The versions in `ARCHITECTURE.md` are a starting point: check each with `agw web package` on the day.

Effect is pinned at the version of basalt-server's `versions.json` (`apps/api/package.json`), and lint refuses imports from `effect/unstable/*` beyond what the tsconfig plugin names. A lead that writes Effect loads the library's own guidance for version 4 and runs its type-aware lint rules, which `make check-fast` runs through `effect-tsgo oxlint` (`.claude/rules/effect.md`): models trained on 3.x otherwise mix the two (`research/r18-effect.md`).

## What a script enforces

A rule that can be checked is a check, not a sentence. All of these run in `make check-fast`, with two exceptions: size-limit needs a build and runs in CI's `check` and `site` jobs, and the transport contract suite needs sockets and runs in `make check`.

| Check | Enforces |
|-|-|
| `scripts/boundaries.ts` over `boundaries.toml` | the dependency arrows of the repo map, `exports` maps, a class per module (`pure`, `adapter`, `shell`), and the 8,000-byte budget of each nested AGENTS.md; each rule: `../development.md`, Boundaries. The pattern is software-factory's `scripts/boundaries.ts` and weatherorb's `class-lint` |
| oxlint | restricted imports (OpenTelemetry APIs outside `packages/telemetry`, `@fpp/room-client` inside `packages/table`, `elysia` and `@elysia/*` outside `apps/api/src/http` and `apps/api/src/ws`, `effect` and `@effect/*` outside `apps/api/src/app`, `src/db`, `src/jobs`, `apps/api/test` and `infra`, anything under `effect/unstable`), no explicit `any`, the React hook rules, type-only imports, unused code; a second pass over `apps/api` with basalt-server's preset (no `console` outside `src/main.ts` and `scripts/`, no `mock.module`) |
| `basalt-server doctor` over `apps/api` | no signal handling, OpenTelemetry setup or test helper of its own, `startTelemetry` and the lifecycle in the entry file, Elysia at the version of basalt-server's `versions.json`; an exception is named with its reason in `apps/api/package.json` |
| Effect lint (`effect-tsgo oxlint`) | Effect's type-aware rules (`effecttsgo/*`: floating effects, missing context, v3 APIs in a v4 program) from `apps/api` over `src/app`, `src/db`, `src/jobs` and `src/core` |
| Type check | strict mode; the protocol types shared by server and client |
| Core tests, 50 simulator seeds and 100 client seeds | the invariants of `ARCHITECTURE.md` |
| Telemetry content test | no display name, slug or vote value in any exported span, log or metric |
| Protocol drift test | schemas, fixtures and `protocol.md` name the same frames |
| Transport contract suite | frames, close codes, the drain and a slow consumer against the transport adapter; it decided the bake-off and runs on every version bump (server tier, in `make check`) |
| Message check (`packages/i18n/scripts/messages.ts`) | catalogues match the code, no translation missing, no literal in a visible attribute, no word the glossary rules out; literal text between JSX tags is `react/jsx-no-literals` in `basalt-ui lint` |
| size-limit (CI only) | the bundle budgets |
| `factory plan check`, `factory project check` | the plan and project files |

Which files have which class: `boundaries.toml`, `[classes]`.

## CI

One workflow, `ci.yml`, on pull requests and on pushes to `master`. Hosted runners: the repository is public, so standard runners are free, with 4 vCPU and 16 GB each and 20 jobs at once. The jobs, their lanes and what each does: `../development.md`, CI.

The decisions behind the pipeline, each with its reason:

- **Lanes by a file and a script, not by `paths:` on the workflow.** A workflow that a path filter skips leaves its required check pending forever; a job skipped by a condition counts as passed. `.github/lanes` holds one line per lane with its path specs (`app`: the core, the API, the client, the table and the room app; `ui`: the room app and what it is built from, for the interface harness; `site`: the marketing site and its content), `.github/lanes.sh` diffs against the base, and the Makefile reads the same file, so local and CI agree on what a change touches. A change to a path of the `every` line in `.github/lanes` (`.github`, `bun.lock`, `package.json`, `bunfig.toml`, `tsconfig.base.json`) runs every lane. This is weatherorb's mechanism.
- **One gate job.** Branch protection names `ci` and nothing else, so adding or renaming a job never blocks merges. The gate passes a skipped lane only when `lanes` said to skip it.
- **Cancel superseded runs on pull requests only.** The concurrency group is the workflow plus the pull request number; pushes to `master` always finish, because they deploy.
- **No dependency cache beyond the Bun binary, the Playwright browser and the image's build layers, unless measurement says otherwise.** Bun's own benchmark puts a frozen install of a 220-package app at about one second without a cache and 0.2 s with one, so a restore step has under a second to win. The foundation row measured both on a hosted runner on 2026-11-21: 0.7 to 2.6 s without a cache, 3.1 s plus a 1 s restore with one, so CI keeps none. It is revisited if the install passes 15 s.
- **The suite tests the compose file users self-host with.** It runs on the runner itself, not in a container, because one test replaces the API container mid-round and needs Docker. Chromium only on pull requests keeps the browser install small.
- **Actions are pinned** by commit, the tag in a comment, Bun to one exact version from a file every workflow reads (`packageManager` in `package.json`, which the factory's step image reads too), runners to `ubuntu-24.04` (`ubuntu-24.04-arm` for the job `ui`; `release.yml` still takes `ubuntu-latest`).

`nightly.yml` starts at a minute that is not on the hour and runs:

- the whole `make check` without the interface tests: a pull request skips the parts its lanes do not reach
- 10,000 simulator seeds and 2000 seeds of the client on the simulator
- the reduced load profile
- the outage test with Postgres down for 60 s
- the whole matrix of the polish suite: about a thousand screens
- the interface tests with the whole language sweep (`UI_SWEEP=full`)
- the `@smoke` journeys and the thumb cases in Playwright's WebKit, the engine of an iPhone's browser
- the Lighthouse lab budgets of the site and of the room shell; a pull request holds the size budgets

A scheduled run is best effort on GitHub, so nothing depends on it having run. A red nightly is a signal to the factory, not a merge blocker.

Deploys are separate workflows: `deploy-next.yml` rolls the API image to the beta host on pushes that touch lane `app` outside its Markdown, tests and `e2e/` (but `e2e/package.json`), and the site deploys through Alchemy (`deploy-site.yml`), with a preview per pull request. Path filters are safe there because no required check lives in them. v1's workflows live on its own branch. SonarCloud runs on the branch `v1` only.

## Built for the factory

Rows are built by leads that run side by side, each in its own worktree, with nobody watching. The repo is arranged for that.

| Need | How the repo meets it |
|-|-|
| Rows that do not collide | The repo map gives each row one module. A dependency is declared in the package that uses it. The lockfile is the only shared file: the plan is one file per row under `docs/plan/v9/` |
| Many leads on one host | No test listens on a fixed port: ports come from the operating system. Each test run starts its own Postgres cluster from the binaries in `PG_BIN_DIR`, in a temporary directory. No test touches the shared database |
| Heavy steps off the mini | `project.yaml` declares the server and fault tests as steps with `remote: true`, so the factory may run them on its Linux step host. That host's image has PostgreSQL 16 and production runs 18: the schema uses nothing newer than 16, and CI proves it on 18 |
| Checks while a lead works | The fast and the full gate are declared in `project.yaml`, and a lead runs the fast one before a pull request exists. `check-fast` is declared `remote: true`, so it may run on the factory's step host (`../development.md`, Check tiers). CI repeats the gate on GitHub's runners for the pull request (owner ruling of 2026-11-20) |
| Steps that need Docker | The load test needs Docker: it runs nightly in CI, and by hand with `make load`. The end-to-end suite needs Docker only in image mode, which CI runs on a pull request that touches lane `app`; `make e2e` runs it natively. A lane `browser: 2` caps how many leads run Playwright suites at once, and a lane `ui: 2` how many run the room's component tests and screenshots (`make ui-test`, measured at 1.0 GiB a run by `v9-room-ui-tests`) |
| A lead that knows when it is done | Every acceptance line is a command with an expected output or a number. A row for the interface attaches the arena's screenshots of the states it touched |
| No waiting on the owner | No row carries a Spec. The gates are listed in `../plan/v9/plan.md`; each is a product verdict. Everything else a lead decides and records in its pull request |
| The right seat for each row | Every row names the seat its lead starts on. The strongest seat goes to new hard logic and to a design other rows build on, with the reason in the row. A small mechanical row that a check proves is filed on the `light` seat with `moveUp: true`: it starts light, and a lead that struggles there (a second stall, a second refused ship, a regression on its first watch, or its own word that the work is beyond the seat) is moved up to the lead row. It is still chosen with care: no production change, no secret, nothing others build on. Leaving the seat out does not work as a softer form: the factory's own rule keeps a row off `light` as soon as its text names a password, a secret or a migration, even in passing |
| Text the owner must read | A page with an opinion or a claim about others is merged with `draft: true`. The beta host builds drafts; the production build, the sitemap and `llms.txt` leave them out. No row waits for the reading |
| A red run that explains itself | Every test target writes JUnit where the factory asks. A failing simulator seed prints the command that replays it |

**CI stays on GitHub's runners.** The repository is public, and GitHub advises against self-hosted runners on public repositories: a pull request from a fork can run its code on the machine (`research/r21-freeze-v1-branch.md`). Hosted runners cost nothing here. Linux capacity outside GitHub is used through the factory's step host, which runs the steps of the factory's own leads and never a stranger's pull request.

## The development loop

| Need | Command or place |
|-|-|
| Run the dev servers | One command per process: `bun run dev` the API on 7740 with hot reload, `bun run dev:site` Astro on 7738, `bunx vite` in `apps/room` the room app on 7739. With all three up, one address, `https://fpp-next.test`, splits paths as production does |
| A database | `fpp` on the mini's Postgres. `bun run db:migrate` |
| A full table without colleagues | `bun run bots --room <address> --seats 12`: bots join an existing local room through `@fpp/room-client`, vote, reveal, drop and return. Flags: `--behaviour` (quick, lurker, sleeper, spectator, mixed), `--speed`, `--origin`, `--code` |
| Every state of the table | the arena, driven by the simulator: entry, seat count, round state, presence, container, theme, reduced motion |
| Replay a failure | `bun run sim --seed <n>` prints the same trace every time |
| A server restart mid-round | restart the API: rooms come back from their snapshot, so hot reload never costs a test session |
| The shipped artefact | `make v9-up`: the image and Postgres from `deploy/compose.yml` |
| The real thing | `https://next.free-planning-poker.com`, at the commit `/api/version` names |

Environment files hold local values only; nothing in the loop needs 1Password. Agents never start the dev servers: a lead proves a change with tests, the compose stack in a slot, or the beta host.

## Working with basalt-ui

v9 is the first consumer built on basalt-ui 3 from nothing, so what it finds flows back. The rule (what to file, when to wait, waivers, what every interface row reports) is `.claude/rules/upstream-first.md`.

basalt-ui and basalt-server are the owner's own and still young, with v9 as their first consumer built from nothing, so the rules hold for basalt-server in `apps/api` as for basalt-ui, and for friction as much as for a missing part: a step of an install, `init`, `sync` or `doctor` that failed, a default wrong for this monorepo, a rule, skill or doc that sent an agent the wrong way, a manual step a script could do. Each is an Issue in that package with a reproduction from this repo (owner, 2026-12-02). v9 is the proof of concept for basalt-ui, basalt-server and basalt-config together, so the work runs both ways: before filing, read what the package means to be (basalt-ui's `docs/ROADMAP.md` and `docs/DESIGN-CORE.md`, basalt-server's `README.md` and `AGENTS.md`, in their repositories), so a request fits its direction; and offer back what v9 built that another consumer would want, not only what is missing. Small Issues on both sides, iterated, beat one large request. The same holds for the gate itself: CI throughput, the check tiers, release and changelog scripts and the wiring of a repo are compared with basalt-server's and the estate's repo standards, and what one side does better is filed on the other.
