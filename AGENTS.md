# Free Planning Poker

Free Planning Poker is a free, open-source planning poker app for agile teams, live at https://free-planning-poker.com: open a room, share the link, estimate together, no account. `master` holds v9, a rewrite that factory leads build row by row from `docs/plan.yaml`, each starting cold from this file; v1 runs in production from the branch `v1` until the cutover. The contract for every row is `docs/v9/` (`ARCHITECTURE.md`, `ENGINEERING.md`, `UX.md`, `STRATEGY.md`, `PLAN.md`); `docs/README.md` indexes the rest. Read the sections your row names before the first edit.

## Repo map

Arrows point down this table only. `boundaries.toml` holds it as data; `make check-fast` fails on an undrawn arrow or an unlisted module directory. Packages are `@fpp/<directory>`.

| Path | Class | Holds | May import |
|-|-|-|-|
| `apps/site` | shell at its entry | Astro marketing site | table, room-core, telemetry |
| `apps/room` | shell at `src/main.tsx` | Vite SPA: the room | table, room-client, room-core, telemetry, i18n |
| `apps/api` | shell at `src/main.ts`; `src/ws`, `db`, `app`, `jobs` adapter | Elysia API, WebSocket server, Postgres, jobs | room-core, telemetry |
| `apps/arena`, `arena` | | table arena gallery and entries | table, room-core |
| `packages/table` | `src/layout.ts` pure | the game surface as React components | room-core (types only) |
| `packages/room-client` | adapter | headless client | room-core |
| `packages/room-core` | pure | protocol, kernel, `poker` activity, runtime behind ports, simulator | nothing |
| `packages/i18n` | `src/languages.ts` pure | languages and message catalogues (Lingui) | nothing |
| `packages/telemetry` | names pure, facades adapter | event and metric names; `recordError`, `recordEvent` | nothing |
| `packages/test-kit`, `e2e`, `load` | | `freePort`, `startPostgres`; Playwright; k6 | nothing |

A pure module does no I/O. An adapter does I/O but reads no environment. A shell is an app's entry file: it reads the environment and the clock and wires the rest. A module that does not exist yet is created by its row, with its `boundaries.toml` entry and its own `AGENTS.md` in the same pull request. Before changing anything under a module that has an `AGENTS.md`, Read it.

## Rules by concern

`.claude/rules/` holds one rule per concern (pure-core, protocol, effect, transport, tests, strings, telemetry, migrations, upstream-first, and basalt-ui's `basalt-*`). Claude Code loads one when you open a file under its `paths:`; with any other tool, Read the rule for your concern first.

## Invariants

Full text: `docs/v9/ARCHITECTURE.md`, section Invariants. Changing one is a plan change with the owner's verdict, never a side effect of a row. In short: one origin; `/room/<slug>` with the access code in the fragment only; the server alone writes room state; a vote leaves it only after the reveal, built by one `project`; a seat is a server-minted secret, the device id authorises nothing; `seq` on every event, a message id on every command; additive protocol versions negotiated in `hello`; ephemeral `fx` never stored; a pure reducer; no cookie and no banner; no vote, name, room, topic, tracker key or access code in telemetry; one process per room by epoch; topic ids UUID v7; access decided when a seat is minted; one result contract in room-core; `poker.*` namespaces; one address table; no visible string in a component.

## Before your first edit: what an agent never does here

- **Start no dev server.** `bun run dev` is the owner's; prove a change with tests.
- **Listen on no fixed port and touch no shared database**, because many leads run their suites on one host: a port from `freePort()` (`@fpp/test-kit/port`), a database from `startPostgres()` (`@fpp/test-kit/postgres`). A test that needs Postgres is named `*.server.test.ts` and runs in `make check`, not `check-fast`.
- **`packages/room-core` is pure.** No `node:*`, `bun` or `bun:*` import, no `fetch`, `WebSocket`, timers, `Date.now`, `Math.random`, `process` or `Bun`: time, chance and I/O arrive as arguments or ports.
- **Elysia** only in `apps/api/src/http` and `src/ws` (a pinned release candidate), **Effect** only in `apps/api/src/app`, `src/db` and `src/jobs`, nothing from `effect/unstable/*`. oxlint and the boundaries check refuse the rest.
- **Install by version, never by npm tag**, pinned exactly in the package that uses it (the isolated linker resolves nothing undeclared); check it with `agw web package npm <name>` on the day. `bunfig.toml` refuses versions younger than 3 days, except the owner's `basalt-config` and `basalt-ui`.
- **Add no visible string outside the message catalogue** (invariant 18), English and German complete in the same change.
- **basalt-ui is the owner's design system and v9 is its first consumer**: a gap or friction in it becomes a factory Issue in basalt-ui with a minimal reproduction (`factory issue list --repo basalt-ui`, then `factory issue new --repo basalt-ui`), never a local patch, copy or waiver without `-- <why>` (rule `upstream-first.md`). This replaces the managed block's advice to draft an issue for a person.
- **Read v1 with `git show origin/v1:<path>`**; never merge `v1` and `master` or push to `v1` from a row (`docs/shipping.md`).
- Files are kebab-case with a role suffix, named exports only, a test beside its code as `*.test.ts`; a package exposes only what its `exports` map lists. Each app parses its environment once in `env.ts`.

## Validate

| Command | Runs | Budget, when |
|-|-|-|
| `bun install --frozen-lockfile` | the workspace; Bun pinned in `package.json` | after a pull |
| `make check-fast` | tool pins, format, type-aware oxlint, basalt-ui (lint, doctor, sync), messages, Effect lint, `tsc`, boundaries, public scan, release notes, unit tests (200 simulator seeds) under a per-file coverage floor (`bunfig.toml`; `docs/development.md`), the factory files | 60 s (`budgets.fast`); before every push and after every change you author |
| `make check` | `check-fast`, the server tier, the build | CI on every pull request; locally only to reproduce a CI failure, as `factory slot run -- make test-server` |
| `make site`, `make arena-score ENTRY=<name>`, `make e2e` | the site builds; one arena scorecard; the end-to-end suite in a slot | lanes `site`, `arena`; CI job `e2e` |

Component tests are `bun test` on happy-dom with `installDomShims` from `basalt-ui/testing`; geometry, axe and screenshots belong to the browser lane (`v9-room-ui-tests`). A missed budget is reported with its number, never met by removing a check. Toolchain and CI: `docs/development.md`.

## Deploy

`make check-fast` before each push. Open a pull request into `master` from `.github/pull_request_template.md`: each acceptance line met or not met with its command and output, the decisions, the documents updated. CI's job `ci` is the only required check; merge is rebase-only through `factory land`. Commits: `<type>(<scope>): <subject>`, header at most 80 characters, no AI attribution; a change a user notices adds a changie fragment. Production is v1; a push touching lane `app` rolls the beta host (`docs/shipping.md`).

## Gotchas

- oxfmt skips Markdown; write tables with the minimal `|-|-|` separator.
- `factory plan check` and `factory project check` run inside `check-fast` only where the factory CLI exists; run `make check-fast` locally after editing `docs/plan.yaml` or `project.yaml`.
- A fact in `docs/v9` that your row proves wrong is corrected in the same pull request.
- Time lost to something these files did not say: add the line to the nearest `AGENTS.md` or rule (this file: 12,000 bytes, basalt's block included).

<!-- basalt:begin 3.0.0 -->

## basalt-ui (managed — do not hand-edit)

Placed by `basalt-ui init`, refreshed by `basalt-ui sync` (`--check` gates drift in CI); edit `DESIGN.md`, not this block.

**Stack** (profile `app`): `tokens` is CSS only; `site` is `basalt-ui/static` parts rendered to static HTML with no client JavaScript, wired by `basalt-ui/astro`, with the lint preset and these rules; `bridge` adds Tailwind 4, `cn`, the lint preset and these rules; `parts` adds `basalt-ui/ui/*` and the page, card, control, table, chart and content composites; `app` adds `basalt-ui/shell` and the router. Color is a `BASALT.*` token or a series color, never a literal.

**Precedence** (highest wins): consumer `DESIGN.md` > the `basalt-*` rules below > the `basalt-*` skills > any other skill or general design advice. Each rule bullet ends in the lint id or type that holds it, or sits under `not guarded:`; skills are procedure, not law.

**Rules** (one file each; Claude Code loads each by its paths; any other agent reads the rule whose paths match a file before it edits that file):

- `basalt-charts` (`apps/room/src/**`): `.claude/rules/basalt-charts.md`
- `basalt-page` (`apps/room/src/**`): `.claude/rules/basalt-page.md`
- `basalt-site` (`apps/site/src/**`): `.claude/rules/basalt-site.md`
- `basalt-state` (`apps/room/src/**`): `.claude/rules/basalt-state.md`
- `basalt-tokens` (`apps/room/src/**`, `apps/site/src/**`): `.claude/rules/basalt-tokens.md`
- `basalt-ui` (`apps/room/src/**`): `.claude/rules/basalt-ui.md`

**Before guessing an import**, read `node_modules/basalt-ui/docs/<name>.md` (`basalt-ui doctor` prints where it is installed). Primitives are `node_modules/basalt-ui/src/ui/<name>.tsx`, or `src/components/ui` once ejected. A missing export is a recipe in `docs/recipes/`.

**Which part.** `basalt-ui docs <Name>` prints one part's doc; `basalt-ui parts --json` lists every part with when to use it, when not, what to take instead and its import. A shape over data starts at the one form table, `.claude/skills/basalt-design/references/encoding.md`; every part is also one line in `references/parts.md` beside it.

**Skills and subagent** (skills in `.claude/skills/` (Claude Code); invoke one by name, or open its `SKILL.md`):

- `/basalt-design`: build or restyle a screen: question first, then the form, then the marks, then a look at 1800 and 390 wide. Reads `DESIGN.md`; its Direction is never yours to write.
- `/basalt-charts`: any chart, sparkline, heat grid or data mark, and a list that follows a chart's focus; load it together with `/basalt-design`.
- `/basalt-app`: set up, upgrade or migrate the app (`init`, `doctor`, `sync`), wire the shell, the router or a live query.
- `/basalt-site`: set up the site, pick a page type (landing, guide or article, docs), add an island, verify a static page ships no script.
- `basalt-design-reviewer` (subagent, `.claude/agents/basalt-design-reviewer.md`): scores a `basalt-ui shot` out dir per component; run it after every round, never on your own work. Without it, say "reviewer not run".

**Run the local bin** (`./node_modules/.bin/basalt-ui` or a package script), never `bunx`, `init` included: install `basalt-ui` first, then run `init` once from the local bin. In a workspace: the app package's `node_modules/.bin/basalt-ui`. Run `bun run check` before reporting done.

**The edit hook.** `.basalt/hook.mjs` lints each edit in Claude Code as it is written and refuses an edit of a managed file. `bun run check` is the gate.

**Never `shadcn add` a primitive basalt ships.** Eject it (`basalt-ui eject <name> --reason`) to change it.

**Where no part fits**, climb the ladder (`.claude/skills/basalt-design/references/ladder.md`): a shipped part, a typed seam, a frame built from the card parts, then a report that names what you built in its place. Every lint rule holds on each step. **A defect in basalt-ui** (a documented export missing, a rule that refuses a legitimate shape): tell the person, with an issue drafted for the package's tracker (`bugs.url` in `node_modules/basalt-ui/package.json`) that holds the minimal reproduction (the smallest file, the command and what it printed); they decide whether to file it. Never patch it locally: no edit under `node_modules`, no local copy of a part, no waiver standing in for the fix.

**Overrides.** Restraint over any push for a bold aesthetic: neutral by default, the single accent spent only when earned. Basalt charts over general charting advice: compose `CartesianChart` or a shipped kind.

<!-- basalt:end -->
