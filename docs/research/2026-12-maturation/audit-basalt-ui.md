# Audit: dogfooding basalt-ui in apps/room and apps/site

Commit 6987e004168d3c338615364a3f420142e5ce7e18 (branch maturation-2026-12). Basalt-ui is read at 3.20.0 (the lockfile pin, bun.lock:1401; installed copy in the clean worktree /tmp/fpp-mat-wt) and, where marked "master", at /Users/jkrumm/SourceRoot/basalt-ui HEAD cc482c61c, which is 44 commits past the tag v3.20.0. npm latest is 3.20.0 (`agw web package npm basalt-ui`), so everything marked "master" is unreleased.

What I ran: rg, grep, sed, cat, wc, python3 (JSON reads) over the repo, the snapshot folder and /Users/jkrumm/SourceRoot/basalt-ui; `factory issue list|show --repo basalt-ui`; `agw web package npm basalt-ui`; in the clean worktree /tmp/fpp-mat-wt: `basalt-ui parts --json`, `basalt-ui lint`, `sync --check`, `doctor` (read-only); oxlint 1.96.0 on a scratch file in /tmp/ox-audit. Nothing was built, tested or written in the repo; this file is the only write. No live production or beta figure was taken, so there is no audit-basalt-ui-live.md. Host load was 30 to 34 during every timing below.

Something seems wrong (flagged, not worked around): the main checkout's installed basalt-ui is 3.18.0 (`readlink -f node_modules/basalt-ui` gives node_modules/.bun/basalt-ui@3.18.0+ae2e007d8a04daa9, same for apps/room, apps/site, packages/table) while apps/room/package.json, apps/site/package.json, bun.lock:1401 and .basalt/manifest.json say 3.20.0. `bun install --frozen-lockfile` was not run after the bump there. Doctor check 2 (install-parity) would fail on that tree (not run there). Every statement below about "installed 3.20.0" is from the worktree.

## 1. Summary, ranked by simplification against risk

1. The upstream loop is open on the consumer side: this repo filed Issues that basalt-ui shipped, and v9 kept its own copies. Issue 4498 (pseudo-locale, text overflow check; `basalt-ui/testing`, shipped 2026-12-03, packages/basalt-ui/CHANGELOG.md:395) and Issue 4802 (SiteDataTable linked and dated cells, 3.4.0). Four deletions follow (F1 to F4).
2. F1 pseudo-locale swap, S, about 146 lines out. F2 comparison table onto SiteDataTable, S, 45 lines out. F3 two stale waivers on placeholder screens, S, look question. F4 overflow check onto `quality.textOverflow`, M, about 120 lines out and the Checkbox friction ends.
3. Released-later wins that this repo filed, all on master and not released: RichTooltip (5994) replaces BarTip and BarTipPanel (151 lines), Sheet rests (6027) replaces the h-dvh hack and rests.ts comment, and the doctor will force removing the `upstream:6027` mark. Gated on a release. F5, F6.
4. `Alert floating` (5889, in installed 3.20.0) replaces two hand-written opaque backdrops (room-shell.tsx:402, phone-frame.tsx:67). It changes radius and shadow, so it waits for the owner's third room verdict (F7).
5. Upstream friction with numbers: the managed oxlint preset is 247,918 bytes and shrinks to 108,937 (-56 %) when its identical overrides are merged; 57 % of a check-fast log is one hotkeys warning; `basalt-ui doctor` took 14 to 17 s (U1, U2, U5).
6. The "shot cannot render a named state" claim (development.md:120, factory-not-met.txt) is not borne out by shot's source; it needs one real attempt before anything is filed (D3).
7. A defect, not a deletion: Calm mode never reaches basalt-ui's `data-motion="reduced"` (D1).

## 2. Answers

### Q1. Waivers and basalt-ui allows in apps/room and apps/site

Stylelint disables in apps/room and apps/site: none (`rg "stylelint-disable"`). Manifest allowances: `deepRender: []`, `authoredContent: []`, `ejected: {}`, no .basalt/baseline.json, .basalt/budget.json `adopted: 0`. `bespoke` lists four roots, all outside both apps (arena/entries/table-fable*, packages/table/src). .basalt/record.txt holds seams only for room (7 hand-frame, 2 frame-body, 3 frame-region) and site (3 frame-body, 2 frame-region): sanctioned ladder steps, not waivers.

|Where|Rule|Reason as written|Needed against installed 3.20.0|Filed upstream|
|-|-|-|-|-|
|apps/room/src/features/lobby/not-found.tsx:14|basalt/primitive-bypass (raw h1)|plain room until v9-room-shell replaces this screen; no basalt-ui gap|No. `BarTitle` from basalt-ui/page is already used (phone-frame.tsx:3). Reason is stale: v9-room-shell is done (docs/plan/v9/done/v9-room-shell.yaml) and the screen was never replaced|Says "no gap": correct, nothing to file|
|apps/room/src/features/lobby/new-room-page.tsx:38|basalt/primitive-bypass (raw button)|same|No. `Button` is imported in 38 room files|same|
|apps/room/src/features/round/topic-title.tsx:88|jsx-a11y/no-autofocus|the person asked to edit this field|Yes: oxlint 1.96.0 flags autoFocus (scratch run, a.tsx:6)|Not a basalt rule; none|
|apps/room/src/features/access/locked-screen.tsx:51|jsx-a11y/no-autofocus|the password is the one thing this screen asks for|Yes, same|none|
|apps/room/src/shell/join.tsx:59|jsx-a11y/no-autofocus|the name is the one thing this screen asks for|Yes, same|none|
|apps/room/src/shell/join.tsx:57, people-rail.tsx:208, features/settings/profile-settings.tsx:47|jsx-a11y/autocomplete-valid|`nickname` is a WHATWG autofill name the rule's token list lacks|Yes. oxlint 1.96.0 rejects `nickname` and `given-name`, accepts `name` (scratch run, a.tsx:2 and :4). The gap is oxlint's, not basalt-ui's|Not filed anywhere; three copies of one waiver (see U7)|
|apps/room/src/shell/panel-rail/rail-panel.tsx:78|jsx-a11y/no-static-element-interactions|Escape bubbles from the controls inside|Out of scope (rail rows)|n/a|
|apps/room/src/routeTree.gen.ts:1|eslint-disable|generated file|Also in .oxlintrc.json ignorePatterns; harmless|n/a|
|apps/site/test/schema.ts:101,103; apps/site/test/umami.site.test.ts:43; packages/test-kit/src/overflow.ts:15|typescript/no-base-to-string, no-implied-eval, unicorn/consistent-function-scoping|test and in-page-function reasons|Yes (base oxlint config, not basalt-ui)|n/a|

Doctor check 15 passes at 3.20.0 ("no waiver is stale"). Two comments carry `upstream:` marks: rests.ts:13 (6027) and rail-panel.tsx:103 (5979); both Issues are closed on master and unreleased, so check 15 fails on the next bump until they are deleted. That is a feature: it forces F6.

### Q2. Hand-built parts against what basalt-ui ships

|Part|In this repo|basalt-ui|
|-|-|-|
|Dialogs (kick, reveal question)|shell/kick-dialog.tsx, features/round/reveal-dialog.tsx use `AlertDialog`|Shipped and used. Nothing hand-built|
|Sheets and drawers|shell/sheets.tsx uses `Sheet`. Hand pieces: rests.ts (restsOf, 23 lines), `grid h-dvh` at sheets.tsx:171, presentOf|3.20.0 has `snapPoints` only. Master (41c5ac40e, issue 6027, filed by this repo) adds `defaultSnapPoint`, `snapPoint`, `onSnapPointChange`, `peek`, `fill`, `bottomInset`. Gap closed on master|
|Toasts|`notify` and `ToastHost` (shell/toasts.ts:2, presence-notices.tsx:60)|Shipped and used. phone-frame.tsx:48-51 sets `--basalt-phone-bar-h` by hand; the variable is registered (src/tokens/part-vars.ts:39) and documented on Toast and Sheet, so this is the intended use|
|Overlay notices|room-shell.tsx:307-321 `Alert`; the wrapper paints the opaque backdrop (room-shell.tsx:402, phone-frame.tsx:67: `*:rounded-inset *:bg-background`; comment: "the tint of an alert is see-through")|`Alert floating` is exactly that, installed in 3.20.0 (CHANGELOG 3.20.0, Added; issue 5889 filed by this repo). Unused: `rg floating apps/room` has no hit|
|Status cards (8 render sites)|shell/status.tsx StatusCard = `Card` + `CardBand` + body (a recorded hand-frame seam)|`EmptyState` takes a string `cause`, an optional title and one action, and says "never when the data failed". Does not fit connection screens. No gap worth filing|
|Status chip and dot|`Status` (status.tsx, phone-frame.tsx:104 passes `''` plus an sr-only span)|`Status` doc: "a dot alone never ships". A dot-only form with a name is a small unfiled gap; not worth a mechanism|
|Bar tips (6 sites in scope plus rail.tsx:117, which is out of scope)|shell/bar-tip.tsx (28) and bar-tip-panel.tsx (123): hover 400 ms, focus, close 100 ms, no tip over an open panel|`RichTooltip` (title, description, shortcut, side, delay, disabled) is on master, unreleased (issue 5994, filed by this repo). Differences to check: delay default 600, the tip is not hoverable, no `data-testid` prop (the suite's `bar-tip` id), not deferrable|
|Key badges|`Kbd` (bar-tip-panel.tsx:118). Palette keys come from `defineCommands`|Shipped and used|
|Phone dock|shell/phone-frame.tsx (191) plus phone-frame.module.css|No part. basalt-ui's phone section bar belongs to `AppShell`, which the room does not use. Bespoke is right; do not file|
|Sounds and haptics|Not in apps/room: packages/table/src/sounds.ts (66), haptics.ts (15), feel.ts (62). Calm pref goes to the table only (table-entry.ts:176-177)|None. `rg -i "haptic|vibrat|AudioContext"` over src, docs and ROADMAP finds no part or plan. Not recommended as an offer: game feel, not design system|
|Site comparison table|apps/site/src/components/comparison-table.astro (45)|`SiteDataTable` cells take `SiteCell { value, href, source { href, label, date, dateLabel } }` and `rowHeader` columns (since 3.4.0, issue 4802, filed by this repo). apps/site/AGENTS.md:26 still says it is by hand "because its cells hold a dated, linked source": stale|
|Site contact form|pages/contact.astro raw form, 4 fields, raw button|`SiteForm`, `SiteField`, `SiteSubmit` exist, but `SiteField` has no `maxLength` or `minLength` (the page uses both). Gap first (U6)|
|Site roadmap|pages/roadmap.astro raw sections from lib/changelog.ts|`SiteChangelog` takes `{ version, date, href, summary, groups }` with ReactNode items. Leads are several paragraphs and `summary` is one; page look changes. Low value|
|Site docs search|components/docs/search-form.astro, scripts/docs-search.ts (65)|No search part in basalt-ui/static or elsewhere. Bespoke|

### Q3. Recorded friction, confirmed against basalt-ui

- **"basalt-ui shot cannot render a named state"** (factory-not-met.txt, row #6074; the line now sits at docs/development.md:120, not 118). Partly wrong in source. shot requires routes to start with `/` (src/cli/shot/index.ts:137) and keeps an existing query when it adds its own (capture.ts:178, `path.includes('?') ? '&' : '?'`), so `basalt-ui shot "/test/ui/?state=room--kick" --dist <harness build>` is a legal call; an open dialog is an anchor (types.ts OVERLAY_SLOTS). What shot does not do is baselines, names, a pseudo-locale and the overflow check, and Issue 4498 (closed, done) answered that on purpose: docs/testing.md:46-50 says a regression gate is Playwright Test in the app, and ships `quality.textOverflow` and `pseudoMessages` for it. development.md:120 says shot has no "pseudo-locale or text overflow check (basalt-ui Issue 4498)" and "the seam that goes when it can": both are stale, 4498 closed on 2026-12-03 as done and the checks are in `basalt-ui/testing`. The #6074 ship says "Nothing filed upstream". Not run: whether shot over the harness page yields metrics.json (needs the harness build and Chromium; D3). Do not file a second Issue before that.
- **Checkbox trips the overflow check.** Confirmed in source: checkbox.tsx:41 `after:absolute after:size-6 pointer-coarse:after:size-11`. fpp's check reads `scrollWidth > clientWidth` (overflow.ts), so an invisible hit area reads as text wider than its box. basalt-ui's `quality.textOverflow` reads the text's own client rects and says so (src/testing/quality.ts:675, "a decoration or an enlarged hit area overflows on purpose"). Not a basalt-ui defect; not filed upstream; ends with F4.
- **ScrollArea shifts screenshots.** Confirmed by design: scroll-area.tsx:22 and :24 `[scrollbar-gutter:stable]`, documented in the cva comment (lines 9-11), "content keeps one width whether or not the bar shows". Chromium on Linux draws a classic thin bar, so the gutter is real width. Not a defect; do not file. Related basalt-ui Issues 5979 and 5983 (named scroller roles) are closed on master and unreleased.
- **Filed by this repo and fixed on master, waiting for a release:** 5994 RichTooltip, 6027 Sheet rests, 6145 native-title lint, 5979 ScrollArea role, 5992 error toast axe, 6160 and 6165 menu and popover in a sheet at opacity 0, 5960 Button with a CSS-module class (all in packages/basalt-ui/.changes/unreleased, 22 fragments). Filed and released, used by nobody: 5889 Alert floating, 5436 calm mode attribute (`data-motion="reduced"`, CHANGELOG 3.17.0; only apps/arena/src/stage.tsx:62 uses it), 4802, 4498. Still open: 5848 PanelRail (queued; the rail rows own it).
- **Not found in the snapshots** beyond the above: no other basalt-ui friction line in factory-not-met.txt or factory-ideas-14d.txt. #6053 (basalt-server Effect port) and #6073 (iOS haptics) are not basalt-ui.

### Q4. Patterns v9 built that another consumer would want

|Pattern|basalt-ui has it?|Shape of an upstream Issue|
|-|-|-|
|packages/test-kit/src/dom-inspect.ts (49 lines; `util.inspect.custom` on happy-dom classes so a failed matcher prints one line)|No (`rg "inspect.custom" src` finds nothing; `installDomShims` in src/testing/dom-shims.ts:111 patches globals but not inspection)|U3. Incident of 2026-12-08: one `bun test` reached 57 GiB printing a React fibre graph from `expect(el).toBeNull()`. Add the print to `installDomShims()` for happy-dom|
|scripts/test-memory-guard.ts (52 lines; worker thread polls RSS, kills the process over a limit; test file exists, covered 44.8 % of lines)|No. Not basalt-ui's domain (a bun test preload): neither basalt-server nor basalt-config holds one|U4, to basalt-server/test (which already ships freePort and startTestDatabase), only if the owner wants it shared|
|Overflow check (packages/test-kit/src/overflow.ts, 185 lines)|Yes, `quality.textOverflow` (quality.ts:565-745) plus `quality.overflow` (document, five widths)|No Issue. Consumer swap (F4). Only the app cuts (plate names, one-line phone names) need `allow` selectors; they lose their "stands whole elsewhere" condition|
|Interface harness (axe, overflow, screenshots against baselines; run.ts, cases.ts, fixtures.ts)|Recipe only: docs/testing.md:46-100, written from this repo's Issue 4498. Pseudo-locale and overflow shipped; axe is `quality.axe` (needs the optional `@axe-core/playwright` peer; test/ui/axe.ts is 30 lines on bare axe-core, so no swap)|No Issue. The pinned-image runner (Docker stage and copy) is mini-specific|
|Lingui test cache (test/lingui-bun.ts 80, lingui-cache.ts 31, lingui-cache.test.ts 35)|No. Issue 4450 closed by documenting the limit; the alternative it named, "a bun preload that applies the Lingui macro transform", is what this is|Do not offer yet: needs Babel, @lingui/babel-plugin-lingui-macro and @lingui/conf as peers. Offer if a second consumer appears|
|Hotkey noise (see Q5)|n/a|U2|

### Q5. Managed files

Sizes (bytes): .oxlintrc.basalt.json 247,643 (7,766 lines), .stylelintrc.basalt.json 72,569 (652 lines), .oxlintrc.base.json 13,271, .basalt/hook.mjs 6,154, .basalt/manifest.json 7,374, .basalt/record.txt 3,921, five basalt-* rules 24,835 for the room (basalt-ui 6,560, page 5,725, state 3,355, charts 4,853, tokens 4,342), site rules 7,297 (tokens 4,342 and site 2,955), two reviewer agents 5,336, AGENTS.md block 1,449 of 9,287, skills 278,792 for all of .claude/skills (basalt SKILL.md bodies 30,176; basalt-design alone 204 KB on disk). 51 tracked files. The skills and rules are byte copies of node_modules/basalt-ui/agent (cmp of basalt-design/SKILL.md: same).

Load by agents: Claude Code loads the five room rules (24,835 bytes) on the first file touched under apps/room/src, 7,297 under apps/site/src; the charts rule (4,853) loads for every room file though the room draws one chart (Insights). Skills load by description until invoked. The big JSON is not loaded unless read, but every repo-wide search hits it (`rg primitive-bypass .oxlintrc.basalt.json` gives 11 lines).

Duplication inside the preset, measured: .oxlintrc.basalt.json has 14 overrides; four (arena/entries/table-fable, -chart, -dash, packages/table/src) are byte-identical apart from `files` at 23,396 characters each. Merging identical bodies into one override with a `files` array gives 8 overrides and 108,937 bytes instead of 247,918 (-56 %), same rules. .stylelintrc.basalt.json has 11 overrides in 4 distinct bodies (3 at about 5.1 KB, 3 at about 5.5 KB, 4 at about 5.3 KB).

Check time, one run each in the worktree at load 31 (the baseline logs ran at 31 to 34): `basalt-ui lint` 5.7 s, `sync --check` 0.75 s, `doctor` 17.3 s and 14.4 s on a repeat; oxlint on apps/room/src with the preset 1.6 s, so parsing the 247 KB file is not the cost. That is about 24 s for the one check-fast step "basalt-ui (lint, sync --check, doctor)" (Makefile:114) out of 76 to 92 s wall, with the unit step at 60.1 and 47.4 s. Doctor's output goes to /dev/null in that step. The cause inside doctor is unverified (check 8 spawns the edit hook through .claude/settings.json; hook.ts:151 and :240 call spawnSync). Under AGENTS.md "a missed budget is reported with its number, never met by removing a check": moving doctor out of check-fast is the owner's call, not proposed here.

Log noise from the preset's runtime (check-fast-base-1.log 111,731 bytes; -2.log the same counts): 1,740 lines `[hotkeys] '<key>' is already registered`, 64,148 bytes, 57 % of the log; 38 lines of motion's "You have Reduced Motion enabled", 7,486 bytes. The warning is @tanstack/hotkeys 0.39.0 dist/_registration.js:71 (warns unless NODE_ENV is production); basalt-ui's `useHotkeys` call (src/shell/commands/bindings.ts:105) passes no `conflictBehavior`, an option the engine has (hotkey-manager.d.ts:19). Why the room's tests register twice is unverified (several mounted shells in one document, or StrictMode).

## 3. Findings

### F1. Pseudo-locale from basalt-ui/testing (S)
- There: apps/room/test/ui/pseudo.ts (94) and pseudo.test.ts (52), used by test/ui/main.tsx:19. basalt-ui/testing `pseudoMessages(source, longest)` (src/testing/pseudo-locale.ts:122, shipped 2026-12-03, c111a15dc) has the same accent table, 1.4 growth, 10-letter words and padding formula.
- Change: import `pseudoMessages` in main.tsx, delete the two files, correct development.md:120 (drop "pseudo-locale or text overflow check" and the "goes when it can" clause). Keep fpp's own `pseudoBasaltMessages` unused (adopting it would restyle basalt's own labels in the pseudo shots).
- Must not change: the pseudo baselines (39 `--pseudo` PNGs) stay byte-identical.
- Differences, read not run: basalt's length count ignores rich-text tags (en.po holds no `<N>` msgid: `rg 'msgid .*<[0-9]+>'` finds none), handles function messages and returns `''` for an empty message, where fpp brackets it. Unverified side by side.
- Risk S. Proof: `make ui-test` with no baseline diff; the last test of checks.ui.ts (brackets and lengthens every message) stays as the oracle; pseudo.test.ts goes with its code in the same PR only after review of this exact diff.

### F2. Comparison table onto SiteDataTable (S)
- There: components/comparison-table.astro (45 lines), used by the vs pages; apps/site/AGENTS.md:26 states a reason that no longer holds.
- Change: columns topic (`rowHeader`), claim as `SiteCell { value, source { href, label, date, dateLabel } }`, ours, ahead; delete the component; fix AGENTS.md:26.
- Must not change: every claim, source link and date, the table caption, the 12 kB gzip page budget (test/budget.site.test.ts), no emitted script (test/scripts.site.test.ts).
- Differs: the date prints through basalt's `formatDay` instead of ISO text; the `<time datetime>` stays. Check test/whitespace.site.test.ts and vs.test.ts.
- Risk S to M (visible date format on content pages; not landing, SEO metadata or legal). Proof: `make site`.

### F3. Two stale waivers on placeholder screens (S, look)
- There: not-found.tsx:14 (raw h1) and new-room-page.tsx:38 (raw button); reason "until v9-room-shell replaces this screen" names a row that is done.
- Change: `BarTitle` (or `Heading` after the release) and `Button`; delete both waivers; run `basalt-ui lint --stats` so two record.txt lines go.
- Must not change: `data-testid`s back-to-rooms, new-failed, new-retry, new-creating.
- Look: three baselines move (lobby--not-found, lobby--new-failed, lobby--new-creating at 360 pseudo). Whether placeholders are "the room's look" is the owner's call.
- Risk S. Proof: `make ui-test STATES=lobby`, room tests for the lobby.

### F4. Overflow check onto quality.textOverflow (M)
- There: packages/test-kit/src/overflow.ts (185; used by the interface harness and e2e/polish) walks every element on `scrollWidth`.
- Change: call `quality.textOverflow(page, { allow })` for the generic part (about 120 lines), keep the 5-line sideways-scroll check of the document, express the two cuts as selectors (`[data-testid=phone-bar] h1`, `[data-testid=round] [data-cut]`, `seat-name` plates). Delete the hit-area, bottom-sheet and phone-felt exceptions (text rects make them unnecessary).
- Must not change: the planted-offender tests (checks.ui.ts: ellipsis, wide, off-screen), the 360 px sweep in es, fr, zh, pt-BR and the pseudo-locale, the polish suite's verdicts.
- Lost: the conditions on the plate-name cut ("whole name is the seat's accessible name and stands whole in the people list") cannot be expressed as an `allow` selector. That weakens a check on purpose: owner's call.
- Risk M. Proof: `make ui-test` and `make e2e-polish` both green with the same findings on the planted cases; run F1 first.

### F5. RichTooltip replaces BarTip and BarTipPanel (M, gated on the basalt-ui release)
- There: shell/bar-tip.tsx (28), bar-tip-panel.tsx (123), six call sites in scope (bar.tsx:26, :86, :144; invite-button.tsx:35; switcher.tsx:19; plus rail.tsx:117, which the rail rows own).
- Change after the release that carries 5994: `<RichTooltip title description shortcut side delay={400}>`; delete both files.
- Must not change: the `bar-tip` test id (e2e/TESTIDS.md; RichTooltip has no `data-testid` prop, so a part of this is upstream or a test change), the rule "never over the control's own open panel", the first-seat budget: BarTipPanel is a deferred chunk today and RichTooltip's wrapper is not (memory fpp-first-seat-budget-traps: 299.94 of 300 kB), so measure `make size-room` first.
- Order: after v9-rail-adopt, or the rail keeps a copy.
- Risk M. Proof: shell/bar.test.tsx (4 tests), the room--bar-tip baselines, size-room.

### F6. Sheet rests from basalt-ui (S, gated on the release)
- There: shell/rests.ts (23 lines, comment cites 6027), `grid h-dvh` at sheets.tsx:171 with its comment, `snapPoints` re-derived per open.
- Change: `fill` for the height, `snapPoint` and `onSnapPointChange` for the rest the sheet holds; delete the workaround and the comment; the doctor demands the `upstream:6027` mark go.
- Must not change: the result sheet rests (third where a third is at least 250 px, else half), the phone--* baselines, the touch drawer check.
- Risk S to M. Proof: shell/rests.test.ts, `make ui-test STATES=phone`.

### F7. Alert floating for overlay alerts (S, look)
- There: room-shell.tsx:402 and phone-frame.tsx:67 add `*:rounded-inset *:bg-background`; the connection screens Reconnecting and Draining and `passingNotice` are Alerts.
- Change: `floating` on those three, delete the two class fragments and their comments.
- Look: card radius and overlay shadow replace inset radius and no shadow; about 14 status baselines move. Hold for the owner's third verdict.
- Risk S. Proof: `make ui-test STATES=room--status`.

### U1 to U7: upstream Issues (no repo PR; minimal shapes)
- U1 sync writes one override per root: Title "sync emits identical lint overrides once per root". Repro: in a manifest with roots arena/entries/table-fable, -chart, -dash and packages/table/src (all `parts`), `basalt-ui sync`, then `python3 -c` merge of equal override bodies: 247,918 to 108,937 bytes (.oxlintrc.basalt.json), 11 to 4 bodies (.stylelintrc.basalt.json). Accept: one override with a `files` list per distinct body.
- U2 Duplicate hotkey registration warns once per mount: repro `grep -c "already registered" check-fast-base-1.log` = 1740 of a 111,731-byte log. Ask: `useHotkeys` passes `conflictBehavior: 'allow'` (or documents a scope), and the "Reduced Motion" console line of motion is silenced under `installDomShims`. Minimal repro (unverified): mount two roots with a `defineCommands` Mod+K in one happy-dom document.
- U3 dom-inspect into `installDomShims()` (see Q4).
- U4 memory guard preload (see Q4), to basalt-server/test.
- U5 Doctor takes 14 to 17 s: `cd <repo> && time ./node_modules/.bin/basalt-ui doctor` at load 31, output "All 15 checks passed." Ask which check dominates and whether check 8 (hook spawn) can reuse the lint process.
- U6 `SiteField` takes `maxLength` and `minLength`: repro apps/site/src/pages/contact.astro:24-66 uses maxlength and minlength on all four fields. Then the contact form moves onto SiteForm, SiteField, SiteSubmit (removes about 40 lines, changes the page's look).
- U7 oxlint jsx-a11y/autocomplete-valid rejects valid tokens: scratch file `<input autoComplete="nickname" />` and `given-name` with `oxlint -c .oxlintrc.json a.tsx` (1.96.0) prints "`nickname` is not a valid value for `autocomplete`". External (oxc); the owner decides whether to file there. The room keeps three waivers meanwhile.

### Defects that need new code (reported, not proposed)
- D1 Calm mode does not still basalt-ui. prefs.calm goes only to the table (table-entry.ts:176-177); `rg data-motion apps packages` finds apps/arena/src/stage.tsx:62 only. basalt-ui 3.17.0 shipped `data-motion="reduced"` for this (Issue 5436, filed by this repo, docs/motion.md:78, "put it on <html> for a whole app"). With calm on, menus, sheets, dialogs and toasts still animate. packages/table keeps its own `styles.still` (table.tsx:914), which the attribute makes unnecessary (out of scope: the table). One attribute on <html> plus deleting that class is a behaviour change, so the owner decides.
- D2 The stale 3.18.0 install above.
- D3 The reviewer path: run once `cd apps/room && vite build -c test/ui/vite.config.ts` then `basalt-ui shot "/test/ui/?state=room--kick" --dist <the build> --out shots-1` and see whether metrics.json appears. If it does, rewrite development.md:120 and give the design reviewer that command; nothing is filed upstream. If it fails, file with the output.

## 4. Order in which each ships alone

1. F1 (also corrects development.md:120).
2. F2 (also corrects apps/site/AGENTS.md:26).
3. F3 (owner: placeholders and look).
4. F4 (after F1; owner: weaker plate-name cut).
5. U1, U2, U3, U5 filed as signals (`factory signal file --from agent:free-planning-poker --repo basalt-ui`); U4 to basalt-server; U6 before its form PR; U7 the owner's call.
6. D3 attempt, D2 `bun install --frozen-lockfile` in the main checkout.
7. After the next basalt-ui release: bump PR (doctor check 15 forces the `upstream:6027` deletion), then F6, then F5 once the rail rows have landed.
8. F7 and D1 after the owner's third room verdict.

## 5. Could not check

- Whether F1 leaves every pseudo baseline byte-identical, and whether F4's findings equal today's: no test or build was run in the repo.
- Whether `basalt-ui shot` over the harness page works (D3), and which part of `doctor`'s 14 to 17 s dominates; timings are single runs at load 31, not repeated.
- Why the room's component tests register each hotkey twice (U2).
- Whether RichTooltip fits the first-seat budget, and the 22 unreleased fragments' effect on bundle sizes.
- Whether `pseudoBasaltMessages` would be wanted for the harness (it would change the pseudo shots).
- The 3.18.0 install: not diagnosed beyond the symlink target; doctor was not run in the main checkout.
- Edit-hook cost (`.basalt/hook.mjs` per edit): not measured.
