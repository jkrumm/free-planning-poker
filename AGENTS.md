# Free Planning Poker

Free Planning Poker is a free, open-source planning poker app for agile teams, live at https://free-planning-poker.com: a room, a shared link, no account. `master` holds v9, a rewrite that factory leads build row by row from `docs/plan/v9/`, v1 runs in production from the branch `v1` until the cutover. The contract for every row is `docs/v9/` (`ARCHITECTURE.md`, `ENGINEERING.md`, `UX.md`, `STRATEGY.md`, `PLAN.md`); `docs/README.md` indexes the rest. Read your row's sections first.

## Repo map

Arrows point down this table only. `boundaries.toml` holds it as data; `make check-fast` fails on an undrawn arrow or an unlisted module directory. Packages are `@fpp/<directory>`.

| Path | Class | Holds | May import |
|-|-|-|-|
| `apps/site` | shell at its entry | Astro marketing site | table, room-core, telemetry |
| `apps/room` | shell at `src/main.tsx` | Vite SPA: the room | table, room-client, room-core, telemetry, i18n |
| `apps/api` | shell at `src/main.ts`; `src/ws`, `db`, `app`, `jobs` adapter | Elysia API on basalt-server, WebSocket server, Postgres, jobs | room-core, telemetry |
| `apps/arena`, `arena` | | table arena gallery and entries | table, room-core |
| `packages/table` | `src/contract.ts`, `src/layout.ts` pure | the picked table as React components | room-core |
| `packages/room-client` | adapter | headless client | room-core |
| `packages/room-core` | pure | protocol, kernel, `poker` activity, runtime behind ports, simulator | nothing |
| `packages/i18n` | `src/languages.ts` pure | languages and message catalogues (Lingui) | nothing |
| `packages/telemetry` | names pure, facades adapter | event and metric names; `recordError`, `recordEvent` | nothing |
| `packages/test-kit`, `load` | | the overflow check; k6 | nothing |
| `e2e` | | Playwright | table (the scenarios) |
| `infra` | | the Alchemy stack that deploys `apps/site` | nothing |

A pure module does no I/O. An adapter does I/O but reads no environment. A shell is an app's entry file: it reads the environment and the clock and wires the rest. A module that does not exist yet is created by its row, with its `boundaries.toml` entry and its own `AGENTS.md` in the same pull request. Before changing anything under a module that has an `AGENTS.md`, Read it.

## Rules by concern

`.claude/rules/` holds one rule per concern (pure-core, protocol, effect, transport, tests, strings, telemetry, migrations, upstream-first, and basalt-ui's `basalt-*`). Claude Code loads one when you open a file under its `paths:`; with any other tool, Read the rule for your concern first.

## Invariants

Full text: `docs/v9/ARCHITECTURE.md`, section Invariants. Changing one is a plan change with the owner's verdict, never a side effect of a row. In short: one origin; `/room/<slug>` with the access code in the fragment only; the server alone writes room state; a vote leaves it only after the reveal, built by one `project`; a seat is a server-minted secret, the device id authorises nothing; `seq` on every event, a message id on every command; additive protocol versions negotiated in `hello`; ephemeral `fx` never stored; a pure reducer; no cookie and no banner; no vote, name, room, topic, tracker key or access code in telemetry; one process per room by epoch; topic ids UUID v7; access decided when a seat is minted; one result contract in room-core; `poker.*` namespaces; one address table; no visible string in a component.

## Before your first edit: what an agent never does here

- **Start no dev server.** `bun run dev` is the owner's; prove a change with tests.
- **Listen on no fixed port and touch no shared database**, because many leads run their suites on one host: a port from `freePort()`, a database from `startTestDatabase()`, both `basalt-server/test`. A test that needs Postgres is named `*.server.test.ts` and runs in `make check`, not `check-fast`. No test sleeps: oxlint bans Bun.sleep in test code (.oxlintrc.base.json); wait with `until`.
- **`packages/room-core` is pure.** No `node:*`, `bun` or `bun:*` import, no `fetch`, `WebSocket`, timers, `Date.now`, `Math.random`, `process` or `Bun`: time, chance and I/O arrive as arguments or ports.
- **Elysia** only in `apps/api/src/http` and `src/ws` (a pinned release candidate), **Effect** only in `apps/api/src/app`, `src/db` and `src/jobs` (and the API's tests, and `infra`, where Alchemy needs it), nothing from `effect/unstable/*`. oxlint and the boundaries check refuse the rest.
- **Install by version, never by npm tag**, pinned exactly in the package that uses it (the isolated linker resolves nothing undeclared); check it with `agw web package npm <name>` on the day. `bunfig.toml` refuses versions younger than 3 days, except the owner's `basalt-config`, `basalt-server` and `basalt-ui`.
- **Add no visible string outside the message catalogue** (invariant 18), all six languages complete in the same change.
- **basalt-ui is the owner's design system and v9 is its first consumer**: a gap or friction in it is filed upstream with a minimal reproduction (`factory signal file --repo basalt-ui`; a lead's token cannot `factory issue new`), never patched, copied or waived without `-- <why>` (`upstream-first.md`).
- **Read v1 with `git show origin/v1:<path>`**; never merge `v1` and `master` or push to `v1` from a row (`docs/shipping.md`).
- Files are kebab-case with a role suffix, named exports only, a test beside its code as `*.test.ts`; a package exposes only what its `exports` map lists. Each app parses its environment once in `env.ts`.

## Validate

| Command | Runs | Budget, when |
|-|-|-|
| `bun install --frozen-lockfile` | the workspace; Bun pinned in `package.json` | after a pull |
| `make check-fast` | the static checks first, outside the slot (tool pins, `bun fmt`, type-aware `bun lint`, Effect lint, messages, basalt-ui lint and sync, `bun check`); then in the slot boundaries, public scan, release notes, unit tests (50 simulator seeds; outside CI the render tests only where a change reaches them, `scripts/render-tests.ts`), and a limit per test file of 40 ms per test, 3 s at least (`scripts/unit-times.ts`; `docs/development.md`), the factory files | 45 ms per unit test (`budgets.fast`: 80 s); once before the first review and once on the head you land; while building, test only what your edit touches |
| `make check` | `check-fast`, the release-note and message checks' own tests, `basalt-ui doctor`, the server tier, the build, `make ui-test` (Docker; `SKIP_UI=1` skips it) | CI on every pull request (without lane `app` no server or render tests; nightly all of it); locally only to reproduce a CI failure, as `factory slot run -- make test-server` |
| `make site`, `make arena-score ENTRY=<name>`, `make e2e`, `make e2e-polish` | the site builds; one arena scorecard; the end-to-end and polish suites in a slot | lane `site`; CI jobs `e2e`, `polish`; no CI scores the arena |

Component tests are `bun test` on happy-dom; layout, axe and screenshots are `make ui-test` (Docker). A room screen is proven as `apps/room/AGENTS.md` says. A change starts with its failing test at the lowest tier (`.claude/rules/tests.md`, "Red first"), the end-to-end suite holds at most 12 tests, and the tier budgets are in `docs/development.md` (Budgets). A missed budget is reported with its number, never met by removing a check. Toolchain and CI: `docs/development.md`.

To repeat one nightly job: `gh workflow run nightly.yml -f jobs=<name>`, with one job name or several comma-separated with no spaces (the names are in the input `jobs` of `nightly.yml`); empty runs all ten.

## Deploy

`make check-fast` once before the first review and once on the head you land; while building, test only what your edit touches. Open a pull request into `master` from `.github/pull_request_template.md`: each acceptance line met or not met with its command and output, decisions, documents updated. CI's job `ci` is the only required check; merge is rebase-only through `factory land`. Commits: `<type>: <subject>` (a scope only as `JK-<issue>`), header at most 80 characters, no AI attribution; a change a user notices adds a changie fragment, written for a user of the released version (`docs/shipping.md`, Releases). Production is v1; a push touching lane `app`, other than in Markdown, tests and `e2e/` (but `e2e/package.json`), rolls the beta host (`docs/shipping.md`).

## Gotchas

- `bun fmt` skips Markdown (`oxfmt.config.ts`); write tables with the minimal `|-|-|` separator.
- `factory plan check` and `factory project check` run inside `check-fast` only where the factory CLI exists; run `make check-fast` locally after editing `docs/plan/` or `project.yaml`.
- Time lost to something these files did not say: add the line to the nearest `AGENTS.md` or rule (this file: 12,000 bytes, basalt's block included).

<!-- basalt:begin 3.87.0 -->

## basalt-ui (managed — do not hand-edit)

Refreshed by `basalt-ui sync`, profile `app`. Edit `DESIGN.md`, not this block.

**Precedence** (highest wins): `DESIGN.md` > the `basalt-*` rules > the `basalt-*` skills > any other advice. Restraint over a bold aesthetic on app screens; on a path under `marketing` in `.basalt/manifest.json` the order is DESIGN.md, then the owner's verdicts, then the `basalt-*` rules.

**Installed:** the `basalt-*` rules in `.claude/rules/` (Claude Code loads each by its paths; any other agent reads the one whose paths match before it edits); skills `/basalt-design`, `/basalt-charts`, `/basalt-app`, `/basalt-site`, `/basalt-landing` in `.claude/skills/` (Claude Code); the `basalt-design-reviewer` subagent.

A command's result is a `notify` toast, never a line in the page flow; one that must stay is inline. Action buttons take an icon (`lucide-react`).

**Run the local bin** (`./node_modules/.bin/basalt-ui`; in a workspace the app package's), never `bunx`, `init` included. `.basalt/hook.mjs` lints each edit in Claude Code as it is written and refuses an edit of a managed file. `bun run check` is the gate.

**A defect in basalt-ui:** send it with a minimal reproduction (file, command, output) to the tracker in `bugs.url` of `node_modules/basalt-ui/package.json`. Never patch it locally: no edit under `node_modules`, no local copy of a part, and a waiver only where the `basalt-*ui` rule allows one.

<!-- basalt:end -->
