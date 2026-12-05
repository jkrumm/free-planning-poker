# Migrate a 2.x app to 3.x

The playbook for moving an app that imports basalt-ui 2.x to 3.x (shadcn, Base UI, Tailwind 4). You make every edit. The `migrate` verb lists the rows, which are the data, and the gates verify the result. The law stays in the `basalt-*` rules; each prohibition below carries its guard tag, and what nothing guards sits under `not guarded:`.

## Take a 3.x minor

For an app already on 3.x; the rest of this file is the move from 2.x. A minor can break, and its row names the version in `since`.

1. Pin `basalt-ui` exact. The installed version is your `--from`.
2. Read the "Breaking" group of each newer version's release notes, up to the target (`CHANGELOG.md`).
3. Install the target exact, then `basalt-ui sync`.
4. Run `./node_modules/.bin/basalt-ui migrate --from <old version> --profile <profile>`: only newer rows your app uses. A prop row's `at` is the import; the prop is on that component's tags there.
5. Apply each row ([Applying a row](#applying-a-row)).
6. Verify: `tsc`, `lint`, `doctor` and that command with `--check` pass. Commit the bump with its edits.

## The four shapes

Choose by how many files import basalt and whether the old app must stay deployable and fixable while the new one is built.

| Shape                             | Fits                                                                             | How                                                                                                                                                 | Cost                                                                                                                   |
| --------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| In-place PR                       | An app with no JS from basalt: static pages, tokens only                         | Swap the token and CSS files; `tokens:css` and `fonts:css` replace the 2.x sheets                                                                   | None at runtime; one small PR                                                                                          |
| One-PR cutover on a branch        | An app with roughly 6 to 27 basalt importers                                     | One commit per area of rows, one merge                                                                                                              | The PR is larger than the usual size limit by design; baselines regenerate in it; two runtimes never ship              |
| Sibling app on the default branch | An app with about 100 or more importers, or one that must stay fixable meanwhile | `<app>-v3` beside the old app, each with its own `basalt-ui` install, manifest and bin; routes move one Issue at a time; the old app stays deployed | Two installs and two gates until cutover; the cutover Issue deletes the old app and renames the new one                |
| In-document coexistence           | Nobody by default; refused unless every condition below holds                    | Both layers render in one document                                                                                                                  | About 27 KB more JS, one Escape closes two layers, `aria-hidden` over the other layer's portals, no shared query cache |

In-document is refused unless all six are in place before the first page moves: a layer statement in the app's `AGENTS.md`, one router and one `QueryClient` owned by 2.x, a scheme bridge so both layers read one stored scheme, one z-index scale, a scoped input floor, and an `npm:` alias for the second basalt-ui copy. A reason that fits none of the six is a reason to pick another shape.

In a sibling app, import nothing from the old app into the new one; the new app's preset holds the boundary at the import line. The old app reads the scheme it always read; the new one reads the same key, and the cutover PR is where the boot script changes.

## The playbook

1. Choose the shape, then put the app on the last 2.x release with its gate green.
2. Set up the 3.x install: a sibling app by [setup](setup.md), a branch by [From a 2.x install](#from-a-2x-install-to-a-3x-one).
3. List the rows: `./node_modules/.bin/basalt-ui migrate --from <version> --profile <profile>`. It reads the tree and never writes. `--json` gives the same report as data (`schema: 1`: `rows`, `tokens`, `storage`, `urls`, `attrs`, `rules`, `unmapped`, `unknownKeys`, `failures`, `lostClasses`, `movedBreakpoints`). Each row carries `at`, the `file:line` sites the census found.
4. Keep a ledger in the app, `MIGRATION.md` at its root. It has one line per row id: `<id>  done`, `<id>  waived: <why>` or `<id>  n/a: <why>`. Commit it with each area and delete it in the cutover PR; a port that a basalt-ui verdict will judge keeps it until the verdict has read it.
5. Work the areas in this order, because an earlier area's errors cascade into every later one: specifier moves and renames, tokens, wiring (vite, router, shell), removed exports, then components, controls and forms, charts, tables, content and state.
6. After each area, run `tsc`, `basalt-ui lint`, `basalt-ui doctor` and `./node_modules/.bin/basalt-ui migrate --from <version> --profile <profile> --check`, then commit the area. Run that check before every push: it exits 1 while a removed symbol is still imported, a legacy scheme selector remains, or a legacy storage or URL key has no row.
7. Done means `migrate --check` exits 0, `doctor` passes, lint and `tsc` are clean and the ledger has no open line. Regenerate each visual baseline once, in the cutover PR.

## From a 2.x install to a 3.x one

On the branch, in this order. The 2.x version is the `--from` of every `migrate` run.

1. On Vite 7, in the app package: `bun add --dev vite@^8 @vitejs/plugin-react@^6`.
2. Install one exact 3.x version in every `package.json` that declares basalt-ui (a workspace root too, or delete its entry).
3. At the repo root: `<app>/node_modules/.bin/basalt-ui init --profile <profile>`; with no `--root` it takes the 2.x `basalt.roots`. It removes each file 2.x placed that nobody edited (agent files, the seeded `.oxlintrc.json` and `DESIGN.md`), even with `.basalt/` deleted (then not `DESIGN.md`), drops its `guard-hook` entry, writes the 3.x manifest and prints `retired` or `kept`. Your lefthook, CI, scripts and sources stay.
4. Run the [doctor loop](setup.md#2-the-doctor-loop) until it passes; each line names its step.

The wiring lines need three files and no page: the Vite config (`basaltViteConfig` and `basaltAppPlugin` give way to the plugin list; keep your server, proxy and PWA options, by their rows), the stylesheet entry (your rules under the four imports) and the router (the 2.x router factory gives way to `createRouter`, by its row). A 2.x scaffold you never edited (`main.tsx`, `routes/__root.tsx`, `lib/nav.tsx`, `routeTree.gen.ts`) is not ported: delete it, restore create-vite's `vite.config.ts` and `main.tsx`, run `init` again. `doctor` reads text, so it passes while pages import 2.x; `tsc` and the build need the areas below.

## The sibling app

For an app too large for one step. The old app keeps its path and install; the new one is built in `<app>-v3` beside it, and both ship from the default branch.

**Declare both installs before `init`.**

| File                         | Key                                    | Effect                                                                                                                                 |
| ---------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Root `package.json`          | `"basalt": { "app": "<old app dir>" }` | Names the old app as the root-owned install, for the 2.x CLI and the 3.x one. Without it the root `sync --check` refuses two Vite apps |
| `<new app dir>/package.json` | `"basalt": { "sibling": true }`        | Makes it an install of its own. An undeclared second install is refused                                                                |

Then run `init` in the new app with its own bin. Its manifest, presets and AGENTS block stay in its directory; its rules, skills and reviewer go to the repo root as `basalt-v3-*`, so the old app's `basalt-*` files are untouched. It registers no hook, lefthook or CI file: add its `sync --check`, `doctor`, lint, `tsc`, build and test to the repo's own gate. The repo's root lint must skip the new app: its `oxlint` loads the old app's `basalt` plugin and fails on the new one's with "already registered", and an `ignorePatterns` entry in the root config does not help. Pass the flag in the root script, `oxlint --ignore-pattern '<new app dir>/**' …`; the new app lints through its own `basalt-ui lint`. It also registers no edit hook, and the root's hook belongs to the old app: while both run, nothing reports an off-law class in the new app at edit time, so run `basalt-ui lint --changed` there after each edit. In the root `AGENTS.md`, add one line above `<!-- basalt:begin -->` that scopes the managed block to the old app; a line inside the block counts as drift. Link the new app's files there too ([setup](setup.md#root-links)).

**Serve it under a path of the same origin**, such as `/v3/`: Vite `base: '/v3/'` and the router's `basepath: '/v3'`, so the API and the sign-in keep working.

**The old app's service worker must not answer that path.** Its scope is `/` and it answers every navigation there with the old `index.html`. Add the new path to the old app's `serviceWorker` option and deploy that before the new app is served. The list replaces the default, so keep the API entry:

```ts
serviceWorker: {
  workbox: {
    navigateFallbackDenylist: [/^\/api/, /^\/v3([/?]|$)/]
  }
}
```

A new app may run a worker of its own: its navigation fallback follows `base`. Prove it and the old app's list in a browser that already runs the old worker.

**A ported route's old copy is deleted in the step that ports it.** That step builds the route in the new app, removes it from the old one, and points the old nav, links and URL at the new path with a full document load (an anchor or a redirect: the two routers share nothing). No route lives twice, so a fix has one home. Logic with no framework import that both apps need moves to a workspace package in a step of its own.

**Cutover** is the last step, one commit: the new app takes the old one's directory and `/`. [Cut over](#cut-over) holds its commands.

## Cut over

From the repo root, on a clean tree. `<app>` is the old app's directory, `<app>-v3` the new one. Step 1 deletes the sibling's copy of this file; it stays at `node_modules/basalt-ui/agent/skills/basalt-app/references/migrate.md`. First, for each ejected primitive: keep a copy of its file, run `basalt-ui eject <name> --undo` in the new app, delete the file if it stays (an adopted or local eject), and commit before the next one (`--undo` refuses uncommitted changes). Step 6 ejects it again. A block that `add` installed becomes plain app code, which `sync` no longer merges.

1. Delete the old app and what the sibling placed, then move the new app:

   ```sh
   jq -r '.managed | keys[] | select(startswith("repo:")) | ltrimstr("repo:")' <app>-v3/.basalt/manifest.json | xargs rm -f
   git rm -rq <app> && rm -rf <app>
   git mv <app>-v3 <app>
   rm -rf <app>/node_modules <app>/.basalt <app>/.oxlintrc.json <app>/.oxlintrc.basalt.json <app>/.stylelintrc.basalt.json <app>/.oxfmtrc.json
   ```

   A setting of your own in one of those config files goes into the root file of the same name after step 3.

2. Edit what names the two apps. Remove the `basalt` key from the root `package.json` and from `<app>/package.json`. In the root `AGENTS.md` delete the scope line, the links to `<app>-v3` and the old block, `<!-- basalt:begin` through `<!-- basalt:end -->`. Drop `--ignore-pattern '<app>-v3/**'` from the root lint, rename every other `<app>-v3` (Makefile, CI, deploy), and take `base` and the router's `basepath` back to `/`.
3. Install and declare the one install. `--tokens-out` and `--extra` are the sibling manifest's first `tokens[].out` and its `extra` with `<app>/` in front (below, the defaults of a sibling's `init`), so no import moves. `--profile` is the sibling manifest's:

   ```sh
   bun install
   <app>/node_modules/.bin/basalt-ui init --profile app --root <app>/src --agents <app>/AGENTS.md --design <app>/DESIGN.md --tokens-out <app>/tokens.css --extra <app>/src/basalt.tokens.ts
   ```

4. Run the `to do:` line `init` prints: the root loads the lint config, so it needs those devDependencies (and `playwright`, for `basalt-ui shot`). Then run `./node_modules/.bin/basalt-ui sync`: the presets now resolve from the root.
5. Carry over what you had set in the sibling's manifest (`git show HEAD:<app>-v3/.basalt/manifest.json`): a further entry of `roots` or one with another profile, `viewports`, `locales`, `partialLocales`, `catalogs`, `wordModules`, `bespoke`, `deepRender`, `authoredContent`, `classPrefixes`, `harnesses`, `hook`, `report` and any further `tokens` row. Set them in `.basalt/manifest.json` with `<app>/` before each path, then run `sync` again. A sibling with a `.basalt/baseline.json` runs `basalt-ui lint --baseline` once.
6. Eject each primitive of the first step again. A name basalt ships: `basalt-ui eject <name> --reason "<why>"`, your edits below its header line. One of your own: put the file at `<app>/src/components/ui/<name>.tsx`, then `eject --adopt` that path with `--reason`. Your own, and any eject past the ceiling, adds `--raise` with the consumer the sibling's raise named (`git show HEAD:<app>-v3/.basalt/budget.json`); two roots or more add `--app <root>`.
7. Run the [doctor loop](setup.md#2-the-doctor-loop). It names the root links and each line of the old app's gate (scripts, lefthook, CI) still to change.

Keep a redirect from `/v3/`. From here run `basalt-ui` at the repo root, `shot` included (`--dist <app>/dist`).

## Applying a row

| Kind                                            | What you do at each `at` site                                                                                      |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `moved`, `renamed`                              | Change the import specifier or the name; `tsc` proves it                                                           |
| `renamed-prop`, `removed-prop`, `required-prop` | Edit the attribute on the component's own tag                                                                      |
| `replace`                                       | Swap in `to` and read `note`, which is the one-to-one map                                                          |
| `rewrite`                                       | Read `to`, `note` and `example` (before and after), apply the same change to the site, then run the row's `verify` |
| `removed`, `manual`                             | Read `note`, decide the site, and write it against the generated doc of the export                                 |
| `map`, `merged`, `valueShifts`                  | A value changed: map it as the row says and expect the visual change                                               |

The token rows (`areas/tokens.json`, 315 rows of 2.x token names) are mostly a name map: a `renamed` or `merged` row is a `from` and a `to`. Write a one-off replace from `migrate --json` (the rows whose `source` is `areas/tokens.json` and whose kind is `renamed` or `merged`), matching the longest name first and whole names only. Run it once over the app's source and do not commit it. The rows of other kinds in that area are applied one by one, like any other row.

A row that does not fit a site is never forced. Write the site by hand against `node_modules/basalt-ui/docs/<name>.md`; if a rule refuses the result, waive it on that line with a reason, and note the site in the ledger. A row that is wrong for every site is a defect in basalt-ui: log it where basalt-ui will read it (a port's `FRICTION.md`, else the note you hand the person), work around it and close its line as `waived: <why>`. Do not wait for a release.

## What compiles clean and behaves differently

- `valueShifts`: a token whose value moved on purpose (line heights close to the scale: 12, 13, 15, 16 and 18 px keep their size and lose the 1.55 ratio). It is a density change, not a defect; the baseline commit names each image and its row.
- Size names collide: 2.x `md` is 15 px and `lg` is 16 px, while 3.x `base` is 16 px and `md` is 15 px. Map by pixels, not by name.
- Classes that emit nothing: the theme clears Tailwind's names, so `sm:`, `rounded-lg` or `bg-blue-500` build green and draw nothing. `migrate` counts them; each ends rewritten (`@narrow:`, a theme name) or restored by `@import 'basalt-ui/bridge.css';` (colors are not). `md:` and `xl:` emit at 840px and 1200px.
- Storage and URL rows: a `storage` row names the legacy key and what reads it (`read-legacy` keeps an old value alive); a key with no row fails `--check`. Migrate the key in the cutover PR itself.
- Margin and padding in app code become `Inset`, `Section` and `Card` slots, because the app-spacing rule denies a margin outside a primitive.

- A row you cannot apply ends fixed by hand or waived with a reason on its line; it is never left open, and the ledger is never an exemption. [lint:waiver-needs-reason]

not guarded:

- Choose the shape before the first edit; a cutover that starts as imports-only edits ends as a sibling app by accident.
- Regenerate each visual baseline once, in the cutover PR, with the commit body naming every image and its `valueShifts` reason.
