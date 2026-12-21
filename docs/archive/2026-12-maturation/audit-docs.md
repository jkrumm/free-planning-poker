# Audit: the agent surface and the documents of the cycle's scope

Commit 6987e004168d3c338615364a3f420142e5ce7e18, checkout on branch maturation-2026-12. Read-only audit. Stance: remove mechanisms, add none; every delete or merge keeps behaviour. Sizes are bytes from the files as read; "est." marks my own estimate of what a cut saves.

## What I ran

Reads only: `cat`, `wc -c`, `rg`, `grep`, `git ls-files`, `git ls-tree origin/v1`, `git diff --stat origin/v1 HEAD -- <docs>`, `git log`, `ls`, `find` in /Users/jkrumm/SourceRoot/free-planning-poker, plus JavaScript in the REPL that read the files, the snapshot files in /Users/jkrumm/maturation-snapshots/fpp-2026-12/ (measure-base.txt, factory-closed-issues.json, factory-not-met.txt, factory-ideas-14d.txt, check-fast-base-1.log) and computed section sizes, path existence and counts. I ran no build, test, install or deploy, and changed nothing in the repo except this report. I took no live production or beta figure, so there is no audit-docs-live.md.

## 1. Summary, ranked by simplification against risk

|#|Finding|Gain|Risk|Size|
|-|-|-|-|-|
|1|ARCHITECTURE.md specifies features that are not built (PWA, embed, webhook relay, tracker connections); the owner cut PWA and embed from launch on 2026-12-03|about 6.4 kB of the 81.8 kB file, and a wrong picture of the product|low: the same design is in STRATEGY.md and research r04, r17, r19, r26|S|
|2|v1 reference documents duplicate the branch `v1`: otel-migration/ (7 files), server-reference.md, analytics-reference.md|142.5 kB out of the tree|low: `origin/v1` holds them (server-reference.md byte-identical, the others differ by banner lines)|S|
|3|docs/observability.md and docs/error-handling-patterns.md contradict rule telemetry.md (they teach the `extra` bag, `recordError` below a boundary, and "put the context into the message")|14.0 kB and a trap for the next telemetry row|low, with one five-line fold first|S|
|4|apps/room/AGENTS.md is 11,937 B against 8,000: one layout bullet is 2,524 B and copies UX.md and layout.ts|about 3.9 kB|low|S|
|5|ENGINEERING.md repeats development.md, the rules and the root file (CI, local checks, targets, row shipping, finished setup rows, a closed basalt-ui needs table, the freeze procedure)|about 13 kB of 31.8 kB|low|M|
|6|development.md holds measurement logs, a version table with drift (lefthook, Vite, rolldown plugin) and a CI table that misses two jobs|about 8 to 10 kB of 41.5 kB|low|M|
|7|Three evidence files nothing loads: plan-site.md, plan-table.md, room-translations.md|54.1 kB|none found|S|
|8|ARCHITECTURE.md: three copies of the repo map (stale: "Eleven modules", the tree has 14), a closed bake-off table in present tense, a protocol summary of protocol.md|about 8 kB|low|M|
|9|.claude/rules and nested AGENTS: four dead path globs, the same fact in rule and nested file (ws against transport, db against migrations, protocol against room-core), "The check" and "Why" sections that restate scripts|about 3 to 4 kB of 28.3 kB|low|S|
|10|docs/README.md, the first page: 65 rows, 4.5 kB of them per-file rows of research, evidence and v1 files that `ls` or a sub-index already gives|7.7 kB to about 3 kB|low|S|
|11|docs/v9/PLAN.md stage tables (12.1 kB) repeat the plan rows and say "80 rows"; the plan folder says it wins|12.1 kB|medium: open row v9-plan-launch edits Stage 4|M, after that row|
|12|docs/plan/v9/done/ (100 rows, 386,064 B): out of the reading path already, but 5 files are unreferenced and rows cite files that no longer exist|up to 386 kB|unknown: whether `factory plan check` needs the done ids of open rows' `needs`|M, conditional|

Q4 in one line: documents were seldom the cause. Of 100 closed Issues, 3 of 4 stalls were light-seat rows that were bigger than their facts said, 3 of 3 regressions were the beta host's tunnel ingress outside the repo, and the 34 not-met lines are mostly plan-row premises that code had overtaken (9) and timing gates that cannot be proven on a loaded host (8). Details in section 2.

## 2. Answers

### Q1. Always-loaded and on-reach files

Measured budgets: root AGENTS.md 9,287 B (limit 12,000, basalt block included); apps/room/AGENTS.md 11,937 B (limit 8,000); every other nested file and every rule is under 8,000 (largest: tests.md 4,132 B, db/AGENTS.md 4,978 B). Rules are all `paths:`-scoped, none always-on.

Lines a general model follows unprompted, or a script already enforces (writing-for-agents.md: "A check a script can make goes to the script; one line names it"):

- Root AGENTS.md:38, the room-core purity list (no `node:*`, `fetch`, timers, `Math.random`), is the same list as pure-core.md bullet 3, development.md:135 and scripts/boundaries.ts, which fails the build on it. One line plus a pointer is enough.
- Root :55 "the end-to-end suite holds at most 12 tests": e2e/suite/cap.ts fails check-fast above `JOURNEY_CAP`; tests.md:24 says it again.
- Root :41 "Add no visible string outside the message catalogue ... all six languages": packages/i18n/scripts/messages.ts and `react/jsx-no-literals` fail check-fast; strings.md and room AGENTS:30 say it twice more.
- Root :36 "Start no dev server" is right and stays; room AGENTS:42 ("No dev server (`bun run dev` is the owner's)"), development.md:151 and ENGINEERING.md:228 repeat it.
- Root :63 "oxfmt skips Markdown; write tables with the minimal separator" repeats development.md:16 and the owner's global formatting rule.
- Root Validate row 1 (`bun install --frozen-lockfile` after a pull) and the commit-header sentence (commitlint enforces the header, the global attribution rule the footer) change no behaviour.
- room AGENTS:34 (lint is basalt-ui's preset, a waiver ends in "-- why") repeats root :42 and upstream-first.md.
- room AGENTS:46 lists the "three cuts" of the overflow check. packages/test-kit/src/overflow.ts:2-11 states the same three cuts and points back to "apps/room/AGENTS.md, Proving a screen": each file defers to the other.
- room AGENTS:28 (2,524 B) gives layout breakpoints, pixel sizes and component names. I checked the constants against the code: 1100 (`WIDE_PX`), 700 (`REGULAR_PX`), 800 (`ASIDE_PX`), 932 (`SIDE_PX`) in apps/room/src/shell/layout.ts:6-16 and 880 (`TABLE_MAX_PX`) in table-stage.tsx:98 are correct, and UX.md:82-97 (Layout by size) holds the same table. The facts are right, in three places. What a model would not assume is the rule "layout follows the room's container, never the viewport" and the clip rule; the rest is readable from layout.ts.

Same fact in two places (each pair verified by reading both):

- ws/AGENTS.md:6, 8-11 and transport.md:17-19: one timer in the folder; `maxPayloadLength` 64 KB with the 1009 reason; Bun's 256 KB backpressure; `encode` validates outgoing frames; the SIGTERM drain.
- db/AGENTS.md:16 and migrations.md:18 and tests.md:17: "nothing newer than PostgreSQL 16" (three places, plus ENGINEERING.md:187 and development.md:49).
- db/AGENTS.md (UNLOGGED hand edit) and migrations.md:20; db/AGENTS.md:14 and migrations.md:21 ("no row deletes rounds or votes"; db/AGENTS adds the snapshot sweep and the removed queue topic, migrations.md says visitor_day is "the one scheduled deletion", which is inconsistent with db/AGENTS.md:14, which lists three; apps/api/src/jobs/expiry.ts:2-3 calls visitor_day "the schema's one scheduled deletion" and sweeps snapshots too).
- protocol.md rule (items 1-3) and room-core/AGENTS.md "A new command or event touches types.ts, schema.ts, names.ts, ... protocol.md".
- Elysia only in `src/http` and `src/ws`, Effect only in `src/app`, `src/db`, `src/jobs`: root :37, transport.md:15, effect.md:14, ENGINEERING.md:118, development.md:25 and :137, ARCHITECTURE.md:51, :72, :315, scripts/boundaries.ts (the enforcer).
- `Install by version, never by npm tag`: root :40, transport.md, ENGINEERING.md:107, development.md:27.
- "The check" sections of the nine non-basalt rules total 4,520 B and "Why" sections 1,658 B (22 % of 28,264 B). The check sections list the script that already fails the build.

Stale against code:

- Four dead path globs, confirmed with `git ls-files`: protocol.md:4 `packages/room-core/src/**/*.schema.ts` (no such file), telemetry.md:5-6 `apps/*/src/**/instrument*` and `apps/*/src/**/*.events.ts` (none), migrations.md:6 `**/migrations/**` (none; drizzle's folder is `apps/api/drizzle`, covered by line 4).
- Root :13, the `apps/api` row names the adapter folders `ws, db, app, jobs`; boundaries.toml also classes `apps/api/src/core/**` as adapter.
- db/AGENTS.md:10 "migration 0003" while the migrations are timestamp folders; the one it means is `20261122170514_jsonb_unwrap_strings`.
- room-core/AGENTS.md "Where things are" lists no `keys.ts`, `summarize.ts` or `state.ts` (all exist in packages/room-core/src); it is a directory listing, which the guide says goes. Same for the tables of room-client (827 B) and telemetry (1,441 B) AGENTS; the second column holds the constraints worth keeping (no Zod in `/types`, `scripts/sim.ts` outside `src` because it reads argv).
- packages/room-core/test/sim.test.ts:2 cites `docs/plan.yaml`, a 20-byte stub (`version: 1, rows: []`); the rows live in docs/plan/v9/. Open rows v9-plan-launch:11 and :21 do the same, and docs/plan/v9/plan.md:19 carries a sentence to compensate.
- Checked and correct: the 12 and 180 kB and 300 kB budgets exist in the Makefile (size-room); Elysia 2.0.0-rc.5, drizzle 1.0.0-rc.6, Effect 4.2.0, basalt-server 1.13.0, basalt-ui 3.20.0 match package.json; the `@opentelemetry/api` peer range of sdk-trace-base 2.12.0 is ">=1.3.0 <1.10.0" while the package pins 1.10.0 (telemetry/AGENTS.md is right, but it is a to-do ("remove the warning when sdk-trace-base 3 clears") the install prints anyway); the three drain step names and `STOP_BUDGET_MS`/`DRAIN_DEADLINE_MS` exist in apps/api/src/main.ts.
- Unverified: room-core/AGENTS "properties.test.ts is the second most expensive file (about 3 s)": the JUnit file of the baseline worktree is gone, so I could not read per-file times.

### Q2. The documents

History in the reading path:

- ARCHITECTURE.md:296-306 is a bake-off written as "to be measured" (candidate table "Against, to be measured"), then its outcome with dates and p99 figures. The row is done and docs/v9/evidence/transport.md holds the numbers.
- ARCHITECTURE.md:65 "Versions as read on 2026-11-18", :91 "basalt-ui 3.0.0 was not published on 2026-11-18 ... Stage 1 therefore built everything that has no look", :568 "The importer (stage 3) carries".
- development.md:41 (2,955 B) is a measurement log (2026-11-30, 12-01, 12-09, an incident of 2026-12-08, 722 and 1,434 tests; the baseline run has 1,610); :105 (2,939 B) mixes a 319-case figure, a 667-case figure, an incident of 2026-12-04 and run ids; :79-86 is a coverage timing table with 729 tests; :205-212 times a cache on 2026-11-21. These are records, not rules, and the numbers disagree with each other and with room-maturity.md.
- ENGINEERING.md:5-32 (2,623 B) is the v1 freeze procedure of a finished row ("The row v9-freeze-v1 does the freeze in this order"); :198-213 (1,576 B) is the setup row "before the first feature"; :252-260 is a table of what basalt-ui lacked "from a reading of its master on 2026-11-20", "all five closed done before 3.0.0 was published".
- ENGINEERING.md:40-45 and development.md:55-62: the same six targets, once with the row names that meet them.

Stale sections (verified):

- PWA and embed (ARCHITECTURE.md:50, :80, :419-431, :488, :508-509). The repo has no `vite-plugin-pwa` (not in any package.json), no service worker, no `Service-Worker-Allowed` or `frame-ancestors https:` (apps/api/src/http/spa.ts:37 sends `frame-ancestors 'none'` always) and no embed handling in apps/room/src; `rg embed` hits only an address test and the protocol's optional `hello.embed` field. The owner's verdict of 2026-12-03 cut both (PLAN.md:87, :146, :152; UX.md:180-181, :212 say "after launch"). STRATEGY.md:76 still says the embedded room ships with 9.0.0, and :60, :182, :243 describe it as specified product.
- Webhook relay, tracker connections, forge shells (ARCHITECTURE.md:495-532, 4,425 B): "Webhook delivery, when it is built", the 22-tool path table, the post-launch order, browser-held connections. No `webhook` or `outbox` table exists (db/schema.ts has 8 tables, none of them); the section itself says "Not created yet" (:353). STRATEGY.md:207-228 summarises it and research r17, r19, r26 hold the detail (`rg -c` finds `postMessage` in r04 and r17, "Standard Webhooks" in r17, "device flow" in r26).
- ARCHITECTURE.md:45 "Eleven modules"; boundaries.toml has 14 (adds test-kit, load, infra, and e2e imports `@fpp/table`, which the ARCHITECTURE row says it does not: "none at runtime"). Root AGENTS.md:5-24 holds the same table, correct; boundaries.toml is the source.
- development.md Toolchain versions drift against package.json: lefthook 2.2.2 (package.json 2.2.4), Vite 8.3.8 (8.4.0), @rolldown/plugin-babel 0.3.1 (0.3.2). ARCHITECTURE.md:84 fast-check 4.10 (4.11.0). All the others I checked match. A table of versions is "readable from the code"; two of 28 rows are already wrong.
- development.md:188-201 CI job table lists 7 jobs; .github/workflows/ci.yml has 10 (adds `arena` and `polish`). ENGINEERING.md:146-156 lists `polish` but not `arena`, with expected minutes. Two tables, two different gaps.
- ENGINEERING.md:95 "Files are kebab-case ... `room.reducer.ts`, `room.project.ts`, `room.ports.ts`, as v1's server does": no such file in v9 (kernel.decide.ts, runtime/ports.ts).
- development.md:57 "Unit tier 15 s", :57 "check-fast 30 s": targets, labelled as such at :53, and room-maturity.md records them missed (unit 25.6 to 26.9 s). The two baseline runs of this cycle took 92 s and 76 s at load 31 to 34 (unit step 60.1 s and 47.4 s, 1,610 tests). The doc is honest; the figures are not what a lead experiences.
- ARCHITECTURE.md:383-393 (HTTP API) lists CSV column names, escaping rules and the `/stats` field set (5,093 B); apps/api/src/http/history.format.ts, stats.ts and their tests are the source.

Overlap by topic (the same topic in 3 or more documents):

- Check tiers and budgets: root Validate, development.md Check tiers and Budgets, ENGINEERING.md Targets and Local checks, tests.md.
- CI jobs: development.md:188, ENGINEERING.md:142, ci.yml.
- Repo map and boundaries: root, ARCHITECTURE.md:43, development.md:130, ENGINEERING.md:111-130, boundaries.toml.
- Protocol: ARCHITECTURE.md:241-283 (4,538 B, "this section is the summary"), protocol.md (28,718 B; protocol.test.ts holds it equal to the schemas and fixtures), the protocol rule. The rule tells a lead to correct the summary "where they differ": double maintenance by design.
- Result contract: ARCHITECTURE.md:466-482, protocol.md:323, packages/room-core/src/protocol/types.ts:112 (which cites ARCHITECTURE "Built for what comes next", so that heading must stay).
- Code patterns: ENGINEERING.md:52-80 (3,289 B) restates pure-core.md, effect.md, telemetry.md, strings.md.
- basalt-ui: root :42, upstream-first.md, ENGINEERING.md:241-265, ARCHITECTURE.md:89-95.

The reader's first page, docs/README.md (7,680 B, 65 rows): research rows 2,317 B duplicate docs/v9/research/README.md (27 runs with status); evidence rows 1,253 B; v1 rows 909 B. It lists 11 of the 19 evidence files; room-review, room-verdict, room-verdict-2, plan-site, plan-table, room-translations, stats-rollups, table-pick and glossary-i18n.md are not listed, though code cites table-pick (about 8 files), stats-rollups (rollups.ts) and the strings rule cites glossary-i18n. The page never says where a task starts; the root AGENTS.md does.

Code comments cite document headings. The set a document edit must keep (from `rg` over code): ARCHITECTURE.md `Measurement` (10), `HTTP API` (8), `Topology` (7), `Server` and its bold paragraphs ("the port table", "the jobs", "Ownership and handoff", "Races"), `Data model`, `Client`, `Protocol`, `Testing`, `Room model: the lock`, `Built for what comes next`; UX.md `Flows, A round`, `Decks and facilitation: Topics`, `Layout by size`, `Insights`, `The table arena`; development.md `Check tiers`, `Image`; ENGINEERING.md `Targets`, `Files and names`, `Code patterns`, `The development loop`, `What a script enforces`, `Working with basalt-ui`, `Migrations`; protocol.md `Rejection reasons`, `Close codes`.

### Q3. docs/plan/v9/done/ and docs/v9/evidence/

- done/: 100 files, 386,064 B (616 kB on disk), largest v9-room-rail.yaml 11,592 B. Nothing loads them except `factory plan check`. Outside done/ and docs/plan, 95 of the 100 row ids are cited in docs and code comments as provenance ("row v9-edge-routing"); five ids are cited nowhere. Done rows keep premises that code overtook: Issue 5844 and 5845 acceptance lines name apps/room/test/room.test.tsx, "no longer exists (render tests live per feature)"; Issue 5842 shipped a not-met line for the same reason. The open rows' `needs:` list done ids (v9-cutover-runbook needs v9-budgets, v9-readme, v9-site-data, v9-site-landing-i18n; v9-plan-launch needs v9-site-parity), so deletion hinges on how the factory resolves a done id: unverified.
- Evidence with live referrers (keep): budgets.md (Makefile, scripts/budgets/*, apps/room/scripts/budget.ts), transport.md (ws code and tests), load.md (load/*), import-rehearsal.md (import-v1/AGENTS.md, Makefile), stats-rollups.md (db/rollups.ts), table-pick.md (packages/table, DESIGN.md, apps/room), room-maturity.md (e2e/polish/maturity.e2e.ts, development.md), room-polish.md (Makefile, e2e), site-parity.md, edge-routing.md, room-verdict-2.md (open rows v9-room-verdict-3, plan.md, a test comment).
- Evidence nothing loads: plan-site.md (18,800 B, zero referrers), room-translations.md (23,725 B, zero referrers), plan-table.md (11,546 B, one done row). 54,071 B. room-review.md (14,615 B) and room-verdict.md (9,457 B) are owner verdict records cited by PLAN.md:87 and done rows: keep until PLAN.md is cut.
- docs/v9/evidence/landing-i18n/ (5 files, 66 kB) belongs to apps/site: out of scope.

### Q4. Where leads lost time to a document that was wrong or silent

Facts from factory-closed-issues.json (100 Issues, 2026-12-07 to 2026-12-09, 289 dollars, 4,569 working minutes):

- Timeline kinds: 4 stalled, 3 regressed, 3 moved_up, 8 deferred, 98 shipped.
- The 3 moves up are the 3 non-account stalls: Issues 5971 (a light-seat row on a test over 3 s: "runtime graceMs is a hard-coded 3 s ... not injectable"), 5821 (outage test still 26.62 s against a 20 s requirement) and 5767 ("six requested replacements remain across five source files"). Each row's facts called the work mechanical; the code was not. The fourth stall is an account window (6084). Time on the light seat before the move up: 0, 2 and 19 minutes. The fix belongs to row filing, not to a document.
- The 3 regressions (6083 once, 6082 twice) are monitor alerts "FPP - Server - HTTP is down" and a failing "Deploy fpp-api to the beta host" after a tunnel ingress config write by another session (the note on 6083 says the wildcard domains were replaced). Outside this repo; no document in scope could have prevented it.
- Not-met lines: 34 lines across 30 Issues. By cause: premise of a plan row overtaken by code or wrong (9: 5842 twice, 6000 "Premise ... does not hold on master", 5836 "50vw" row gives 624 px not 640, 5824 "265 cases, not 270 to 290", 5825 and 5704 literal `rg` outputs that print more, 5823 seed 2035 already red on master); timing and gate figures that need a quiet host (8: 5982, 5978, 5984, 5566, 5676, 5580, 5824 171 s against 150 s, 5571); things an agent cannot run (4: 5622 `make parity` needs `secrets-run` the repo denies, 5814 `make check` not run locally by the repo's own rule, 5714, 6074); outside the repo or the owner's (6084, 6082, 5847, 6053).
- 6074: the design reviewer "failed closed ... because basalt-ui shot cannot render a named state (docs/development.md:118 [now :120])". upstream-first.md and ENGINEERING.md:247 say every interface row runs the reviewer before review; development.md:120 says the tool cannot do what the rule needs. The documents contradict each other on one step. This is the only Issue of the 100 that names the reviewer.
- Ideas (14 lines in 14 days): 11 are product or owner decisions, 1 is a code defect found by reading (6083, `locked-screen.tsx:16` reads `timers.now()` in render under the React Compiler), 1 is a throughput record of a `bun` at 109,568 MiB outside the test guard (6131: development.md:41 says "every bun test process is bounded"; a non-test bun is not). None asks for a document.
- Large Issue 5605 (115 working minutes, "545 kB loads before the first seat") and the memory note "check-fast skips it" show the one gate a lead can pass locally and fail in CI: `make size-room` runs in `make build` (Makefile:149), not in check-fast. room AGENTS:38-39 says "run by `make build`" and root :52 does not list it. That statement is true; it is the one line to keep when trimming.

Conclusion: cutting documents will not recover lead time directly. It removes wrong guidance (finding 1, 3, 6), halves what a lead loads on reach (4, 5), and takes out the sources of stale plan-row premises (11, 12).

## 3. Findings, one pull request each

### F1. ARCHITECTURE.md: features that are not built

- What is there: lines 50 and 80 name PWA and embed mode as parts of apps/room; 419-431 (1,970 B) specify the service worker and an embed message protocol with a table; 484-494 (1,953 B) table rows for embedding, webhooks, tracker; 495-532 (4,425 B) webhook delivery, the 22-tool path table, the post-launch order, browser-held connections. Evidence it is unbuilt: no `vite-plugin-pwa` in any package.json, `rg serviceWorker|sw.js|Service-Worker-Allowed|postMessage` in apps and packages finds nothing, spa.ts:37 sends `frame-ancestors 'none'`, no webhook or outbox table in db/schema.ts. PLAN.md:87 records the owner's cut.
- The change: delete the PWA and Embed paragraphs and the two repo-map and stack mentions; in "Built for what comes next" keep the lead paragraph, the result-contract block with its table of what is fixed now (it is cited by room-core/src/protocol/types.ts:112 and apps/api/src/app/history.ts:2), and drop everything after it from "Webhook delivery, when it is built" to the end of the section. Update STRATEGY.md:60, :76, :182, :243 only where they say the embedded room or PWA ships with 9.0.0 (one clause each).
- Must not change: invariants 1-18 (the owner's); the heading names above; the optional `hello.embed` field in the protocol (it exists in code and fixtures); the hold on the result contract shape.
- Risk and size: low, S. About 6.4 kB (est.). The design is not lost: STRATEGY.md:207-228 and research r04, r17, r19, r26 hold it.
- Test: documents have no behaviour test. Oracle: `make check-fast` (public scan, protocol drift test reads protocol.md only, `factory plan check`) stays green, and `rg -n 'Webhook delivery|Service-Worker-Allowed|targetOrigin' docs/v9/ARCHITECTURE.md` is empty while `rg -n 'Built for what comes next' packages apps docs` still resolves to an existing heading.

### F2. Remove the v1 reference documents (otel-migration/, server-reference.md, analytics-reference.md)

- What is there: docs/otel-migration/ 117,405 B (7 files), server-reference.md 11,704 B, analytics-reference.md 13,418 B, listed at README.md:69-78 as "v1, for reference". `git ls-tree -r origin/v1 -- docs` lists the same paths; `git diff --stat origin/v1 HEAD -- docs/otel-migration docs/observability.md docs/server-reference.md docs/analytics-reference.md` shows server-reference.md unchanged and the others with 44 insertions and 116 deletions over 10 files (banner and wording edits; error-handling-patterns.md accounts for 82 of the deletions). server-reference.md:3 says it was "moved verbatim from apps/server/AGENTS.md" and points at files that do not exist in v9 (`apps/server/AGENTS.md`, `message.handler.ts`, `.claude/rules/observability.md`). No live code or rule reads them: `rg -l` outside the files themselves finds README.md and observability.md only.
- The change: delete the 9 files, delete README.md rows 69-78 and fold them into one line saying v1's documents are read with `git show origin/v1:docs/<path>` (root AGENTS.md already tells a lead to read v1 that way).
- Must not change: anything on the branch `v1`; docs/observability.md (F3). Note: observability.md:3 and :113 and server-reference.md:176 point at otel-migration/05-observability-v2.md; if F2 ships before F3, observability.md (itself marked v1 in README) holds dangling pointers until F3 deletes it. The `v9-v1-archive` and `v9-v1-remove` rows delete data in the vps repo, not this branch: `v1` stays.
- Risk and size: low, S. 142.5 kB (est. 29 % of the 497,943 B reading path the baseline measures).
- Test: `rg -n 'otel-migration|server-reference|analytics-reference' --glob '!node_modules' .` returns only plan rows and docs/v9/research, none of them a link a check follows; `make check-fast` green; `git ls-tree -r origin/v1 -- docs/otel-migration | wc -l` is 7.

### F3. observability.md and error-handling-patterns.md contradict the v9 rule

- What is there: observability.md:190 "Always pass component/action/extra" and :250-270 a tRPC mutation example; telemetry.md:18 "No untyped extra bag", and ARCHITECTURE.md:397 "An error is its type and stack frames, never its message". error-handling-patterns.md:24 "Put the context into the message" while packages/telemetry/AGENTS.md says "never its message"; its header (:3) points at "the severity tree" in ENGINEERING.md, Code patterns, which holds only the words "with its severity tree"; its example (:15-19) catches `value.trim().length > 50` (which cannot throw) and records it below a boundary, which telemetry.md:18 forbids ("Code below a boundary never catches to log"). observability.md:3 opens "Read this before changing logging, Logdy, telemetry names, recordError": a lead on a telemetry row is told to read v1's setup first, and the rule's own Why section has to say "describes v1's setup, not this one". The severity tree (observability.md:161-168, five lines) is the only place the v9 `SEVERITIES` are explained (packages/telemetry/src/names.ts:56 "the severity tree of docs/observability.md carries over").
- The change: first, in the same PR, put those five lines into the comment of `SEVERITIES` in names.ts (a comment, no logic; it is the one code-file touch, and it should be reviewed on its own), then delete both documents, the README rows and ENGINEERING.md:69 ("Carried over from v1 ... (docs/observability.md)") and telemetry.md's last sentence of Why.
- Must not change: the `recordError(error, { component, action }, severity)` signature; the content test.
- Risk and size: low, S. 14,031 B.
- Test: `bun test packages/telemetry apps/api/test/telemetry` as before (unchanged); `rg -n 'observability.md|error-handling-patterns' --glob '!node_modules' .` finds only plan rows.
- Caveat: the five-line tree includes "Validation/business error? medium", which sits against "business conflicts are never captured". Whoever moves it decides which wording is v9's; I did not decide it. Unverified: whether v9 code uses all four severities.

### F4. apps/room/AGENTS.md from 11,937 B to 8,000

- What is there (section bytes): the layout bullet at line 28 is 2,524 B; "Proving a screen" (line 46) 1,712 B; the lint bullet (34) 274 B; the dev-server sentence (42) 181 B; "Where things are" (7-16) about 1,570 B.
- The change: replace line 28 with the rule and the pointer ("Layout follows the room's container, never the viewport; breakpoints are the constants of `src/shell/layout.ts`, the table by size is UX.md Layout by size; the frame clips, because a part wider than the screen widens a mobile browser's viewport"): about 500 B, saving about 2,000. Cut line 46's "three cuts" sentence (the overflow.ts header holds it) and the CI job narration that development.md:105-107 holds: about 800 B. Drop lines 34 and 42 (root and upstream-first.md hold them): 455 B. Reduce the Where-things table to rows that carry a constraint (`table-entry.ts` is the one module that imports a table, `routeTree.gen.ts` is committed and generated, `lobby` is no feature): about 700 B. Total about 3,950 B (est.).
- Must not change: the heading "Proving a screen" (overflow.ts:9-10 cites it, so keep a line there or change the comment in the same PR); the 180 kB and 300 kB lines with "run by `make build`"; the toast and `registerDom` test traps; the room's look (this audit proposes no change to it; the layout numbers stay in layout.ts).
- Risk and size: low, S.
- Test: `wc -c apps/room/AGENTS.md` at most 8,000; the writing-for-agents "Prove it" step 2 (one real room task, put back what the shorter text no longer carried); the marker method for anything moved; `bun test apps/room/test/rules.test.ts` (reads e2e/TESTIDS.md, unaffected) as sanity.

### F5. ENGINEERING.md: merge into development.md, the rules and the root file

- What is there: v1 freeze procedure :16-30 (about 2.0 kB; the table at :9-14 is the part still true), "Ready for agents" :198-213 (1,576 B, a finished setup row), the basalt-ui needs table :252-260 (2,260 B, "all five closed done"), CI :142-177 (4,753 B, duplicates development.md:188-212 and ci.yml), Local checks :132-140 (1,174 B), How a row ships :230-239 (652 B, root Deploy says it), the check table :111-130 (3,001 B, the script is the enforcer; development.md:130-139 says it again).
- The change: delete those blocks; keep the headings code cites (Targets, Code patterns, Files and names, Migrations, What a script enforces, The development loop, Working with basalt-ui, Built for the factory) with a shortened body; make development.md's CI table the one copy and add the two missing jobs (`arena`, `polish`) to it, which is a correction. Fix :95 (no `room.reducer.ts`). Cut Targets (:36-48) to the figures development.md Budgets does not carry, or point at it.
- Must not change: its role as part of "the contract for every row" (root AGENTS.md:3 names ENGINEERING.md); the invariants; `ENGINEERING.md, Code patterns (Effect where I/O fails)` wording that effect.md cites.
- Risk and size: low, M (31.8 kB to about 19 kB, est.).
- Test: `make check-fast`; `rg -n 'ENGINEERING.md, [A-Z][A-Za-z ]+' --glob '!node_modules' -o .` lists the cited headings and each must still exist (`rg -n '^## |^### ' docs/v9/ENGINEERING.md`).

### F6. development.md: records out, drift out

- What is there: Toolchain (7,409 B, 28 rows with a version column that package.json owns; three drifted: lefthook, Vite, rolldown plugin); line 41 (2,955 B) a measurement log; Coverage "Time" table :79-86 (422 B, 729 tests) and cache table :205-212 (775 B); line 105 (2,939 B) measurement and incident narration; the CI table (7 of 10 jobs).
- The change: drop the Version column from the Toolchain table and keep the Note column where it explains a choice (TypeScript 6 for the site, the RC drizzle, Elysia by owner ruling); delete line 41 except its two sentences that change behaviour (the unit tier runs 2 workers and why; the memory guard at 2048 MiB and its override) and the "load 10 to 31" caveat; delete the two timing tables; reduce 105 to the rules (container, shards, workers, caps) without the run ids; add `arena` and `polish` to the CI table. Estimated saving 8 to 10 kB.
- Must not change: headings Check tiers and Image (cited by comments); the coverage-floor rule and `bunfig.toml` key warning; the public scan section; the 3 s gate; every command.
- Risk and size: low, M.
- Test: `make check-fast` (tool pins compare package.json to basalt-config; unchanged); a script of the table's remaining rows against package.json is the proof the drift is gone: `rg -n 'lefthook|Vite' docs/development.md`.

### F7. Evidence that nothing loads

- What is there: plan-site.md 18,800 B, room-translations.md 23,725 B (zero referrers outside themselves per `rg -l`), plan-table.md 11,546 B (only done row v9-plan-table.yaml names it).
- The change: delete the three files. They are correction-row work products and a translation review whose result is in the catalogues.
- Must not change: room-verdict-2.md, table-pick.md, room-maturity.md, budgets.md, load.md and the rest with live referrers; room-review.md and room-verdict.md (owner verdicts).
- Risk and size: none found, S. 54,071 B.
- Test: `rg -n 'plan-site.md|plan-table.md|room-translations.md' --glob '!node_modules' .` then shows only done rows (F12 handles them); `make check-fast` green.

### F8. ARCHITECTURE.md: copies of what the tree or a check already holds

- What is there: Repo map :43-61 (2,855 B, stale, third copy after root and boundaries.toml); Server bake-off :296-306 (1,475 B for the candidate table and prose, the outcome paragraph is worth one sentence); Protocol :241-283 (4,538 B) summary of protocol.md; basalt-ui :89-95 (1,306 B, history of an unpublished 3.0.0, which published on 2026-12-02); HTTP API CSV columns and escaping :391-392 (the fields live in history.format.ts and its tests).
- The change: Repo map becomes the sentence "boundaries.toml is the map; `@fpp/room-core` is the deep module, every other module an adapter around it" (keep :61); delete the bake-off table and move its outcome to one sentence with the pointer to evidence/transport.md; reduce Protocol to a 6-line summary and a pointer, and delete the sentence "is corrected where they differ" in protocol.md rule item 3; cut the basalt-ui paragraph to its last two sentences. Drop the Version column of the Stack table and its date line (:65). Estimated 8 kB.
- Must not change: invariants; the bold paragraph names cited from code (the port table, the jobs, Ownership and handoff, Races); the heading names in section Q2.
- Risk and size: low to medium (it edits a contract document), M. Order after F1.
- Test: `bun test packages/room-core/test/protocol.test.ts` (reads protocol.md, not ARCHITECTURE.md; stays green); `rg -n 'ARCHITECTURE.md, (Protocol|Server|Repo map)' --glob '!node_modules' .` each still resolves.

### F9. Rules and nested files: dead globs and duplicate facts

- What is there: the four dead globs (Q1); ws/AGENTS.md lines 6 and 8-11 duplicate transport.md; db/AGENTS.md duplicates migrations.md and tests.md on PostgreSQL 16, UNLOGGED and deletion; room-core/AGENTS.md duplicates the protocol rule; the root file duplicates pure-core, tests and strings.
- The change: delete the four globs; keep each fact in one file (the nested AGENTS for what only that folder needs, the rule for the kind of file): drop ws lines duplicated in transport.md, migrations.md:18 and :20-21 duplicated by db/AGENTS.md, tests.md:17's Postgres 16 clause; reduce the nine rules' "The check" to one line naming the script; the room-core, room-client and telemetry "Where things are" tables to rows with a constraint; root :38, :41 and :55 to one pointer line each. Estimated 3 to 4 kB of 28,264 B plus 1 kB from the root file.
- Must not change: the hard guardrails (no dev server, pure core, ports and databases from the OS, never edit a merged migration, no hidden vote in telemetry); every rule's `paths:` that matches a file; the `## The rule` sections.
- Risk and size: low, S. Split by file if the review wants it; each file reverts alone.
- Test: `git ls-files` against each remaining glob shows at least one file; `wc -c` before and after in the commit message; one real task of each kind (a ws change, a migration, a protocol change) read through the shorter text, per writing-for-agents "Prove it".

### F10. docs/README.md as the first page

- What is there: 65 rows; research rows 2,317 B duplicate docs/v9/research/README.md; evidence rows 1,253 B; v1 rows 909 B; site rows 417 B (out of scope, leave).
- The change: one row for v9/research/README.md, one row for evidence/ ("one file per measured claim; code that depends on one names it"), the v1 line from F2, and the four documents a lead starts with (ARCHITECTURE, UX, protocol, development) first. Result about 3 kB.
- Must not change: the site rows; the pointer to docs/plan/v9/.
- Risk and size: low, S. Ship after F2, F3, F7.
- Test: every remaining path in README exists (the path-existence script I ran flags none on the current page); `make check-fast`.

### F11. docs/v9/PLAN.md stage tables

- What is there: stages 1-4 tables 12,090 B list rows by name; PLAN.md:3 says "80 rows" while docs/plan/v9 holds 100 done and 10 open; docs/plan/v9/plan.md:16 says "this folder wins over docs/v9/PLAN.md". The rows' own why/what/needs hold the same. Row v9-plan-launch (open, edits "docs/v9/PLAN.md section Stage 4" at its line 11, 17, 21) and comments in e2e/parity/run.ts:2 and apps/site/src/data/next.ts:1 cite PLAN.md.
- The change: after v9-plan-launch ships, delete the four stage sections, keep Rules, Seats and After launch; drop PLAN.md and STRATEGY.md from the root AGENTS.md:3 "the contract" list (they are the decision record).
- Must not change: STRATEGY.md (owner rulings by date); GATE-1.md (a closed gate).
- Risk and size: medium (an open row edits it), M. Not before v9-plan-launch.
- Test: `factory plan check` inside `make check-fast`; `rg -n 'PLAN.md' --glob '!node_modules' .` resolves.

### F12. docs/plan/v9/done/ (conditional)

- What is there: 386,064 B, rows cite files that are gone, 5 ids unreferenced, rg noise in every search.
- The change: delete the done rows whose id no open row's `needs` names, keep the rest until the cutover rows close. Do this only after `factory plan check` is proven to resolve a done id from the closed Issue (unverified).
- Risk and size: medium until that is shown, M. 95 provenance citations in documents and comments name row ids; they stay readable (the Issue holds the row) but no longer resolve to a file.
- Test: `factory plan check` and `make check-fast` with the files removed in a scratch worktree before the PR.

## 4. Order in which each ships alone

1. F9 (dead globs and rule duplicates): touches only agent files, no dependency.
2. F4 (room AGENTS to 8,000).
3. F1 (ARCHITECTURE unbuilt features).
4. F2 (v1 reference documents, with README rows).
5. F3 (observability, error-handling, one comment in names.ts).
6. F7 (unloaded evidence).
7. F5 (ENGINEERING.md), then F6 (development.md): F5 first, because F5 moves the CI table into development.md and F6 completes it.
8. F8 (ARCHITECTURE copies), after F1.
9. F10 (README), after F2, F3, F7 so its rows are final.
10. F11, after row v9-plan-launch ships.
11. F12, only after the factory check on done ids.

Each is a documents-only change except F3's one comment line. No PR here depends on another's text; F5 and F6 share one table, so merge F5 first. The oracle is the same for all: `make check-fast` (public scan, `factory plan check`, protocol drift test), a `rg` that shows no dangling pointer to a deleted name, and `wc -c` before and after in the commit message. No unit test reads a document except packages/room-core/test/protocol.test.ts (protocol.md), apps/room/test/rules.test.ts (e2e/TESTIDS.md) and apps/site/scripts/readme.test.ts (root README), so a documents change cannot break behaviour; the real risk is a pointer that no longer resolves.

## 5. Could not check

- Per-file unit times (the JUnit file of the baseline worktree is gone): room-core/AGENTS "properties.test.ts about 3 s" and "second most expensive file" unverified.
- Whether `factory plan check` or the factory's `needs` resolution needs the done rows or the `docs/plan.yaml` stub: I did not run the factory CLI. Unverified; it decides F12 and the stub's removal.
- The pixel and behaviour claims of room AGENTS:28 beyond the five constants I checked (rail pushing from 1280 px, the phone frame sizes, the 44 px taps): panel-rail is out of scope, the look is the owner's third verdict.
- The 13.8 kB figure for the OpenTelemetry web SDK (telemetry/AGENTS.md) and the oxlint hit counts in development.md:15 (211, 44, 14): not re-measured.
- Whether the severity tree's four levels are all used in v9 code (F3).
- The effect of shorter agent files on agent behaviour: the writing-for-agents "Prove it" step 2 and 3 (a real task and the marker test) need a session, which a read-only audit does not run.
- I took no live production or beta figure.
