# Set up a basalt-ui app

The CLI places files and checks; you make the edits. `init` writes what does not exist yet, and edits a file the app owns only while that file is still untouched stock: create-vite 9 `react-ts`, create-astro `minimal` or `framework-react`, or what `init` itself wrote before. It leaves any other file as it is and prints a `kept` line for it. Two edits are structural instead: an ignore file gains the lines it lacks, and a strict-JSON `.oxlintrc.json` or `.oxfmtrc.json` gains the keys it lacks; a commented one is left, with a `to do` line. `doctor` then names each step still open. Never edit a file back to the stock form so that `init` patches it. On a create-vite app it also deletes the demo files nothing uses (`App.*`, `src/assets`, `public/icons.svg`, the Vite favicon and its link), each only while its bytes are create-vite's.

## 1. Install and init

On a 2.x repo, start at [migrate](migrate.md#from-a-2x-install-to-a-3x-one).

1. `bun add basalt-ui`, then `./node_modules/.bin/basalt-ui init --profile <profile> [--root src]` once, at the git or workspace root. Never run it through `bunx`, `init` included. In a workspace, use the app package's own `node_modules/.bin/basalt-ui`. `--no-install` writes the files and prints the install commands instead of running them.
2. Install basalt-ui and your framework: the engines ship with it. `init` adds the profile's peers; a further export's doc names its `peers` (`basalt-ui/form`: `@tanstack/react-form`). Declare an engine only if your source imports it (a chart mark, an eject), in its range.
3. `init` writes `tokens.css` (`tokens:css --out`, in the first `--root`) and the series file `src/basalt.tokens.ts`. Both belong to the app and are committed. A `tokens` app imports `tokens.css` and stops here. To retune, run `tokens:css` again with `--accent` or `--neutral`. To change the font stacks, write `fonts:css --out` beside it, imported after `tokens.css`.
4. Read `init` to its last line. It runs `doctor` and ends by sending you here.

## 2. The doctor loop

Run `./node_modules/.bin/basalt-ui doctor` and read every line. Each failing line ends in `(basalt-app setup: <step>)`, and the heading of that name below is the fix. Make the edit, then run `doctor` again. `SKIPPED` fails too. You are done when it prints that all checks passed. A line with no step names its own command (`sync`, an install line): run that command.

### Vite plugins

`plugins: [tanstackRouter({ target: 'react', autoCodeSplitting: true }), react(), tailwindcss(), basalt()]`, with `tanstackRouter` from `@tanstack/router-plugin/vite`, `tailwindcss` from `@tailwindcss/vite` and `basalt` from `basalt-ui/vite`. The router plugin goes first, and only at `app` with file routes. Below `app`, and at `app` with a route tree built in code (`addChildren`), the list is `[react(), tailwindcss(), basalt()]`. A TanStack Start host puts `tanstackStart({ router: { autoCodeSplitting: true } })` first instead. Keep every other plugin and option the config has. The reasons are in [vite](node_modules/basalt-ui/docs/vite.md).

### Stylesheet entry

The app has one entry, which its main module imports. It begins exactly like this, with paths relative to the entry file:

```css
@import 'basalt-ui/tailwind.css';
@import './tokens.css';
@import './basalt.tokens.css';
@import '../.basalt/sources.css';
```

`tailwind.css` already brings `tailwindcss`, the shipped tokens and the fonts, so import none of them again. The sources path ends at the Vite root. The app's own rules follow the imports. Outside Vite, list your own Tailwind sources.

### Viewport

`index.html` carries `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`: the safe-area insets need `viewport-fit=cover`, and the page never locks zoom.

### Router entry

`app` profile. Every entry mounts `BasaltProvider` from `basalt-ui/router` once. An app that builds its route tree in code keeps it; under a declared root it needs one `createRouter` call that spreads `routerDefaults().options` and sets `defaultPendingComponent`, `defaultErrorComponent` and `defaultNotFoundComponent` (the shapes are in the `route-pending`, `route-error` and `route-missing` seeds of `node_modules/basalt-ui/agent/templates/`), and the `Register` interface. A file-routed app builds its router from `routerDefaults` and declares `Register` ([basalt-provider](node_modules/basalt-ui/docs/basalt-provider.md)). The seeds are in `node_modules/basalt-ui/agent/templates/`: `main.tpl` for the entry, `__root.tpl` and `_app.tpl` for the routes. Mount the frame once in the `_app` layout route ([app-shell recipe](recipes.md)) and declare `NAV` once with [defineNav](node_modules/basalt-ui/docs/define-nav.md). Gate an authenticated app in the `beforeLoad` of the `_app` layout route, never in the root's, since `login` sits outside `_app` and loaders fire before any gate component renders. A TanStack Start host is `init --profile app --start`. The app owns `@tanstack/react-start` (`bun add` it) and reads `window` and storage only in effects or behind `ClientOnly`.

### Lint script

Something runs `basalt-ui lint`, for example `"lint": "<what it ran> && basalt-ui lint"` in `package.json`, lefthook or `make check`. `basalt-ui lint` runs oxlint itself, so `init` turns create-vite's bare `oxlint` script into it; `eslint .` gains it after.

### Formatter and test lane

`init` writes `.oxfmtrc.json` (the package's `configs/oxfmt.json` plus the managed paths), a `format` script and, with oxfmt installed, formats what it wrote; a Prettier repo keeps Prettier. With the `_app` layout it also writes the pages lane: `playwright.config.ts`, `e2e/app.spec.ts` (`quality.axe`, `expectShellInvariants` on `/`) and a `test` script. Run the `install the pages lane` line it prints once (it downloads a browser), then `test`; add routes as the app grows ([testing](testing.md)).

### Gate

`package.json` needs a `check` script. `init` writes lint, then build, and keeps yours; `"check": "make check"` calls another gate.

### Build order

A file-routed app's `build` runs Vite before `tsc`: `vite build && tsc -b`. `tsc` reads the route tree that the router plugin writes, so a `tsc` that runs first fails on every new route.

### Translations

Only with two or more manifest `locales`. `init --profile app --locales en,de` wires the catalogue itself (Lingui, a `.po` per language, `LocalizedProvider`) and starts `check` with `lingui extract --clean && lingui compile --strict`; an app without it follows the [localise-app recipe](recipes.md). Every catalogue holds every message, and each `BasaltProvider` takes `locale={…}` from one source.

### Astro integration

`integrations: [react(), basaltAstro()]`, with `basaltAstro` from `basalt-ui/astro` placed after `react()`. It owns Tailwind, the sources sheet and the head scripts, so a site adds none of them by hand.

### 2.x install

Every `package.json` that declares `basalt-ui`, a workspace root included, takes the same 3.x version, or drops the entry: one 2.x copy at the root loads the presets from there. `init --profile <profile>` replaces a 2.x manifest.

### 2.x file

`init` removed every 2.x agent file nobody edited, so this one holds your edit. Move what still applies into `AGENTS.md` outside the basalt block, or a rule of yours without a `basalt-` name. Then delete the file; where 3.x places one at that path, run `sync --force`, which overwrites every edited managed file.

### 2.x hook

Delete the hook that runs the `guard-hook` verb from `.claude/settings.json` or `settings.local.json`; where it does more, cut only the call. `init` drops one that only calls the guard.

### 2.x command

`check-theme` is gone. In each file named, call `basalt-ui lint` through the same bin, delete a lefthook `check-theme` command and a script that only ran it.

### 2.x lint config

Delete the named `basalt-ui/configs/…` entry from `extends` (`./.oxlintrc.basalt.json` replaces it) and any rule setting for a 2.x rule id.

### 2.x config

Delete the named keys of `basalt` in `package.json`: only the 2.x guard read them. An exemption still needed is a line waiver, or a `bespoke` directory in `.basalt/manifest.json`.

### Scheme selectors

3.x sets `data-theme` on `<html>`; `auto` is no attribute. `[data-mantine-color-scheme='dark']` becomes `[data-theme='dark']`; delete a rule that only set `color-scheme`, which the tokens set.

### DESIGN.md

It holds the app's deltas on the shipped rules: at most 150 lines, no color value, no 2.x library. Rewrite a 2.x one from `node_modules/basalt-ui/agent/templates/DESIGN.md.tpl`, keeping identity, series dictionary and reasoned deviations. `init` seeds it only where the file is gone.

## 3. After doctor passes

Fill in `DESIGN.md` (identity, series dictionary, deviations), then run `bun run check` and fix each finding at its source. In CI, `sync --check`, `doctor` and `tokens:css --out <file> --check` each fail on a stale file.
