---
name: basalt-app
description: Set up, verify, upgrade or migrate a basalt-ui app: pick the profile, run `init`, `doctor` and `sync`, and move a 2.x app to 3.x.
when_to_use: User is adding basalt-ui to an app, wiring the shell, router or the vite plugin, upgrading basalt-ui, refreshing the shipped rules, wiring a freshness check in CI, migrating a 2.x app, or asking how a page, a live query, a test or a recipe is done. Also when /basalt-design reports no DESIGN.md.
---

Procedure only. The law is the `basalt-*` rules; props live in `node_modules/basalt-ui/docs/<name>.md` and the shipped `.d.ts`. This file restates neither.

## The bin

Run the local bin, `./node_modules/.bin/basalt-ui` or a package script; in a workspace it is the app package's own `node_modules/.bin/basalt-ui`. Every verb reads its project from the cwd (`BASALT_CWD` overrides it), and `--help` never mutates.

| Verb                      | Use                                                                                                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `init`                    | Place the manifest, the managed rules and skills, the AGENTS block and the `DESIGN.md` seed at the git or workspace root. `--no-install` writes files and prints the install commands. |
| `doctor`                  | Check this project; read to the last line. `SKIPPED` exits non-zero. Every failure names the command that fixes it.                                                                    |
| `sync`                    | Refresh every managed file; `--check` writes nothing and exits 1 on a difference (the CI gate); `--force` overwrites a file you edited.                                                |
| `tokens:css`, `fonts:css` | Emit the `--basalt-*` sheet and the font stacks as plain CSS; `--check` is the CI gate.                                                                                                |
| `migrate`                 | List the migration rows an app needs from a version, read-only (`--json` for data); see [migrate](references/migrate.md).                                                              |
| `eject`                   | Take ownership of one primitive, with `--reason`; see [eject](node_modules/basalt-ui/docs/eject.md).                                                                                   |
| `docs`                    | `docs <Name>` prints one part's doc (`recipes/<name>` a recipe).                                                                                                                       |
| `parts`                   | `parts --json` lists every part with use when, never when, instead and import.                                                                                                         |
| `shot`                    | Render routes to an out dir for the reviewer; see `/basalt-design`.                                                                                                                    |

## Pick the profile

The profile is declared in `.basalt/manifest.json` and never inferred. Choose the lowest that covers what the app imports.

| Profile  | The app is                                             | It adds                                                                                                                                                                                                                                                                  |
| -------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tokens` | Not React (an email, a plain HTML page)                | `--basalt-*` and font CSS only                                                                                                                                                                                                                                           |
| `site`   | A static content site on Astro (pages, articles, docs) | `basalt-ui/static` and `basalt-ui/astro` parts (article frame and the landing blocks: hero, bento, comparison, questions, call to action) rendered to HTML with no client JavaScript, `static.css`, `prose.css`; Tailwind 4 and the lint preset; no router, no app shell |
| `bridge` | React with its own components                          | Tailwind 4, `cn`, the lint preset, the rules                                                                                                                                                                                                                             |
| `parts`  | React using shipped parts                              | `basalt-ui/ui/*` and the page, card, control, table, chart and content composites                                                                                                                                                                                        |
| `app`    | A multi-page app on the shipped frame                  | `basalt-ui/shell` and the router                                                                                                                                                                                                                                         |

## Set up a new app

`init` places files and checks; you make every edit it leaves. Follow [setup](references/setup.md): `bun add basalt-ui`, then `./node_modules/.bin/basalt-ui init --profile <profile>` once at the repo root (never `bunx`), then the doctor loop until `doctor` prints that every check passed. A failing doctor line ends in `(basalt-app setup: <step>)`, a heading in that file. Then fill in `DESIGN.md` and run `bun run check`.

## Add what the app needs

- A page, a nav entry, a board, a timeline, persisted state, a transport or a markdown view: one line per recipe in [recipes](references/recipes.md), each a compiled example with its imports. When an export is missing, look for its recipe first.
- Live data, freshness, streams and the connection: [live](references/live.md).
- Tests, DOM shims and what only a browser can assert: [testing](references/testing.md). A sign-in redirect or an in-place lock, its e2e spec and its frames: [gate](references/gate.md).
- Route bars, the compiler check and DevTools: [performance](references/performance.md).
- A new screen or a chart: `/basalt-design`, `/basalt-charts`.
- App shortcuts: `defineCommands`; any other key is `useHotkey` from `basalt-ui/shell` (a root without the shell adds `@tanstack/react-hotkeys` itself).
- Icons: `init` installs `lucide-react` (any `IconComponent` works) and its root templates wrap the React root once in `<LucideProvider size={16} strokeWidth={1.5} absoluteStrokeWidth>`: 16 px icons with the shipped 1.5 px stroke. A hand-built root adds both.
- A surface drawn from state (a game table, a seating plan): list its directory under `bespoke` in `.basalt/manifest.json`, run `sync`, and keep to what `basalt-ui.md` allows there.

## Refresh after any upgrade

1. `./node_modules/.bin/basalt-ui sync`, then read its output: an edited file is skipped, a retired one deleted, AGENTS block rewritten. A session note: a running session may lack the new files; tell the user, finish in-flight work, start a new session.
2. `./node_modules/.bin/basalt-ui doctor`, read to its end.
3. CI: `sync --check`, `doctor` and `tokens:css --out <file> --check`: a stale file fails the build.
4. An app with a board baseline builds the old version first (`vite build --outDir /tmp/before-dist`), bumps, then `shot /a /b --dist /tmp/before-dist --out <app-dir>/.shots/before` and the same with `--dist dist --out <app-dir>/.shots/after`. Each route is its own argument. A locked or API app serves fixtures on `127.0.0.1` and passes `--api /api=http://127.0.0.1:<port>` plus `--local-storage key=@env:NAME` or `--cookie name=@env:NAME`; its lock screen is shot with `--expect-status 401` ([gate](references/gate.md#frames-of-a-gated-app)).

## Upgrade within 3.x

A 3.x minor can break, always with a migration row (a changed number is a `valueShifts` row): follow [Take a 3.x minor](references/migrate.md#take-a-3x-minor). A removed symbol still imported fails `migrate --check`.

## Migrate from 2.x

Follow [migrate](references/migrate.md): pick the coexistence shape, set the 3.x install up with the setup playbook, then apply the rows `migrate --from <version> --profile <profile>` lists, area by area, until `migrate --check` exits 0. You apply each row; no tool rewrites the app.

## Not a React app

`tokens:css --out tokens.css` and `fonts:css --out fonts.css`, then `"profile": "tokens"` in `.basalt/manifest.json`. A theme-color meta or an email takes `tokens:css --format json`.

## Where things live

| Question                                                     | File                                     |
| ------------------------------------------------------------ | ---------------------------------------- |
| Which coexistence shape, the migration playbook              | [migrate](references/migrate.md)         |
| Setup steps and the doctor loop                              | [setup](references/setup.md)             |
| A page, board, timeline, state, transport or markdown recipe | [recipes](references/recipes.md)         |
| Live queries, channels, invalidation, the connection         | [live](references/live.md)               |
| Test kit and browser-only assertions                         | [testing](references/testing.md)         |
| Bars per route, the compiler check                           | [performance](references/performance.md) |
| Props and usage of one export                                | `node_modules/basalt-ui/docs/<name>.md`  |

not guarded:

- Read `references/migrate.md` before choosing a coexistence shape; never start a migration by editing imports.
