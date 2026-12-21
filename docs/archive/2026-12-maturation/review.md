# Review of the 2026-12 maturation cycle

**Verdict.** The cycle removed code and held what it removed: net source over the rows' commits is -406 lines against the target of -400 (met by 6), every duplicated rule it named is down to one, the server does the statements and the vote cost it set out to cut, and the API's HTTP requests are traced. It missed its two time targets and let three budgets grow back. `make check-fast` takes 39 to 41 s at the end commit against 44 s before (target 30 s), and 152 to 174 s on master today, because the unit step went from 32 s to 135 to 160 s for 14 % more tests (second-round row `v9-mat-r2-unit-step`). The room's `AGENTS.md`, the reading path of the documents and CI's polish job were each under their target when their row shipped and are over it again. Of the 31 targets: 24 met, 3 met and grown back, 2 partly, 2 missed. Six rows go to a second round.

## What was measured, and how

| Point | Commit | Date |
|-|-|-|
| Baseline | `6987e004168d` | 2026-12-09 18:42 UTC |
| End | `d6ebe7ce`, the commit that moved `v9-mat-bar-tips` to done | 2026-12-11 21:08 +01:00 |
| Now | `fd53c9f3`, master | 2026-12-20 22:24 +01:00 |

The end commit is the last commit of the last v9-mat row that closed before this row started: `v9-mat-bar-tips` closed 2026-12-11 20:46 UTC (`factory plan show free-planning-poker --all`, then `factory issue show <id> --format json`). All 55 rows are closed, so no row is reported "in the state it is in": 53 shipped, `v9-mat-hotkey-noise` closed without code and `v9-mat-memory-guard-upstream` was dropped. `v9-mat-bar-tips` is a 56th row that `v9-mat-tips-and-rests` added.

Numbers in the table come from these commands. Rows 1 and 2 are host-bound; the host was the mini (12 cores) with the 1-minute load printed beside each run.

- **Tree numbers** (`measure.sh` on an export of each commit; outputs kept beside this file as `measure-<commit>.txt`, fallow 3.38.1): `out=$(mktemp -d) && git archive <commit> | tar -x -C "$out" && (cd "$out" && bun install --frozen-lockfile --ignore-scripts) && bash docs/archive/2026-12-maturation/measure.sh "$out"`. The baseline run reproduces the README's table to the digit.
- **check-fast** (cf-live): `git worktree add --detach <dir> <commit>`, `bun install --frozen-lockfile`, `make check-fast` twice, `sysctl -n vm.loadavg` before each; the unit step is its `Ran N tests across M files. [s]` line. Step lines are in `check-fast-steps.txt`. The end commit needs Bun 1.4.4, its pin: under the mini's Bun 1.5.0 it fails three tooltip tests (two runs, 38 s, rc 2), and later commits (`45825c20`, `c0f87579`) make those tests pass on Bun 1.5.0. Bun 1.4.4 came from `npm i bun@1.4.4` in a scratch folder on PATH.
- **Vote cost** (row 19): the bench of `~/maturation-snapshots/fpp-2026-12/audit-server-bench.ts`, paths pointed at each export, with one stub added (`telemetry.scope`, a port the later rows added): `bun bench-<tree>.ts`, six alternating runs per tree, 30 seats, 6,000 votes, `usPerVote`.
- **Server tier** (rows 16 to 18, 20): `factory slot run -- make test-server` on master: 122 pass, 0 fail, 22 files.

## The table

Rows follow the README's target table. "Held by" is the README's holder.

| # | Measure | Before | Target and holder | End | Now | Result |
|-|-|-|-|-|-|-|
| 1 | `make check-fast`, mini at load 10 or less | 44 s (76 and 92 s at load 31 to 34) | 30 s; the factory's throughput loop | 41.0 and 39.3 s, load 4.8 to 6.6 | 152 and 174 s, load 9.0 to 4.4 | missed |
| 2 | Unit step | 26 s, 1,610 tests | 20 s; the step's log line | 32.5 and 31.7 s, 1,733 tests | 134.9 and 159.7 s, 1,973 tests | missed |
| 3 | Local reds of the load-scaled 3 s file gate | 3 Issues in 2 days | 0; scripts/unit-times.test.ts | 0 by construction: the gate fails only with CI set | 0 of the 100 latest closed Issues (2026-12-15 to 12-20) name it; no red in 2 runs | met |
| 4 | Unit-time ceilings (EXEMPT) | 1 | 0; the EXEMPT table | 0 | 0 | met |
| 5 | Hotkey warnings in a check-fast log | 1,740 lines | 0 or filed upstream; no holder | 670 | 670 | partly: -61 %, the row closed with no signal on record |
| 6 | CI polish job | 301 s | 260 s; no holder | 254 s at its ship (run 48437143413) | median 284 s of the last 25 pull-request runs, 266 to 307 s | met and grown back |
| 7 | memoryStorage and registerDom copies | 3 and 2 | 1 each; fallow dupes | 1 and 1 | 1 and 1 | met |
| 8 | Simulator world and fake socket in harnesses | 2 | 1; fallow dupes | 1 (room-core/src/sim/world.ts) | 1 | met |
| 9 | room-core entry exports nobody imports | 31 | 0; tsc | 0 of the audit's 31; 20 other names have no outside importer: 15 types, replayCommand and simulate (room-core's own script uses them), memoryIds, memorySecrets, SimSocket | the same 20 | met |
| 10 | `isRecord` definitions, packages | 6 | 1; no holder | 1 | 1 (4 more live in apps) | met |
| 11 | Room rules written twice in room-core (all-voted; round and topic lookups) | 2 and 11 | 1 each; no holder | 1 and 1 | 1 and 1 | met |
| 12 | Copies of the rules in room-client and apps/room | 8 | 0; no holder | 0 | 0 | met |
| 13 | Copies in packages/table | 5 | 0; no holder | 0 | 0 | met |
| 14 | Feature-registry extension points with no user | 3 | 0; no holder | 0 (16 matching lines to 0) | 0 | met |
| 15 | Whole-table renders per second in a round timer | 4 | 0 outside a countdown; the row's test | held | held (apps/room/src/shell/table-stage.test.ts passes in both unit runs) | met |
| 16 | Statements per plain snapshot write | 3 | 1; a server test | 1 | 1 (store.server.test.ts passes) | met |
| 17 | SAVEPOINT pairs per queue change | 1 | 0; a server test | 0 | 0 (topics.server.test.ts passes) | met |
| 18 | Statements per history read | 5 | 3; a server test | 3 | 3 (history.server.test.ts passes) | met |
| 19 | Server time per vote | 12.5 µs (median of 6) | 10 µs; no holder | 8.1 µs | 8.0 µs | met |
| 20 | Maps that grow for the process's life | 2 | 0; a server test | 0 | 0 (outage.server.test.ts passes) | met |
| 21 | Unbounded hello waits in an outage | 1 | 0; a runtime test | 0 | 0 (the unit step passes) | met |
| 22 | HTTP Server spans of fpp-api on the beta host in 24 h | 0 | every request; the row's test | spans present, no error status | spans present, no error status (count in the snapshot folder) | met; Traefik samples 0.1, so a tenth of requests, not every one |
| 23 | Load evidence on the API as it runs | predates the Effect port | rerun with 30 seats; docs/v9/evidence/load.md | six runs of 2026-12-10 at `ef8942d` | same | met; routes and an outage under load stay unmeasured, one 137 ms run is unexplained |
| 24 | Telemetry names nothing emits or reads | 5 | 0; the telemetry tests | 0 (13 matching lines to 0) | 0 | met |
| 25 | Pseudo-locale copy of basalt-ui/testing | 146 lines | 0; ui-test | 0 (pseudo.ts and pseudo.test.ts gone) | 0 | met |
| 26 | Copies kept because basalt-server lacked a part | 28, 125, 6 and 52 lines | 0 after the releases | 3 gone (outage classifier, memory facade, no-console override); the memory guard (49 lines) stays | same | partly: the guard row was dropped by the harvest rule |
| 27 | Copies kept because basalt-ui lacked a part | BarTip 151 lines and rests.ts | 0 after the releases | 0, two days after the rest (the follow-up row `v9-mat-bar-tips`, basalt-ui 3.25.0) | 0 | met |
| 28 | Calm mode reaching basalt-ui's motion | no | yes; a component test | yes | yes (apps/room/src/basalt-root.test.tsx) | met |
| 29 | apps/room/AGENTS.md | 11,937 B | 8,000 B; no holder | 7,925 B at its ship; 8,401 B at the end commit | 8,339 B | met and grown back |
| 30 | Markdown in the reading path | 497,943 B | 330,000 B; no holder | 329,139 B | 370,752 B | met and grown back |
| 31 | Net source lines over the rows' commits | none yet | -400; the review's read | -406 | not applicable | met, by 6 lines |

The commands behind the rows:

| Rows | Command |
|-|-|
| 1, 2, 5 | `make check-fast` in a worktree of each commit, as above; row 5 is `grep -c 'already registered' <log>` (a failed run's log is not counted) |
| 3 | `factory issue list --repo free-planning-poker --state closed --format json`, then `factory issue show <id> --format json` for each of the 100; a search of timelines and ships for the gate (`unit-times`, "file limit"): no hit. `scripts/unit-times.ts` reads CI for its failure |
| 4 | measure.sh, section `unit-time ceilings` |
| 6 | `gh run list --workflow CI -L 150 --json databaseId,createdAt,headBranch,event`, then `gh run view <id> --json jobs` for each run whose polish job ran; the last 25 are 2026-12-19 to 12-20. Before: run 48351558145 at the baseline |
| 7, 8 | `rg -n 'function memoryStorage\|const memoryStorage\|function registerDom\|const registerDom' apps packages` (two lines at the end and now); `rg -n 'createRoomRuntime\(\|checker\(\{\|net\.connect\(' apps/room/test packages/room-client/test packages/room-core/src/sim` (none in either harness) |
| 9 | for each name an entry file of packages/room-core exports by a named clause, `rg -lw <name> apps packages e2e load arena scripts -g '!packages/room-core/**'`; the audit's 31 names (audit-core.md Q6) against the entries |
| 10 | `rg -n 'const isRecord\|function isRecord' apps packages scripts infra e2e load -g '!arena/**'`: 10 at the baseline, 5 at the end and now, one of them in packages |
| 11 to 13 | `rg -n 'function (roundOf\|activeTopic\|currentRound\|ownSeat\|allActiveVoted\|spreadOf)' packages apps -g '!**/*.test.*'`. Left on purpose: `poker.decide.ts:22` `currentRound` reads a RoomState, the view's reads a View; `insights.rules.ts` `roundOf` and `spreadOf` read parsed history; apps/api has two history helpers of the same names |
| 14, 24 | `rg -n 'FeatureRoute\|\$page' apps/room/src`; `rg -n 'pwa_installed\|embed_loaded\|COMMAND_OUTCOMES\|fpp\.build' apps packages docs/v9` |
| 15 to 18, 20, 21 | `make check-fast` (unit tier) and `factory slot run -- make test-server` on master: 122 pass, 0 fail |
| 19 | the bench above, medians of six: baseline 12.5, end 8.1, now 8.0 µs |
| 22 | ClickStack Traces source through `agw hdx query clickstack_table`, `ServiceName = 'fpp-api' AND SpanKind = 'Server'`, 24 h and 7 days, SQL where; the counts are in the snapshot folder because this repository is public |
| 23 | `docs/v9/evidence/load.md` and its ship (issue_6326) |
| 25 | `ls apps/room/test/ui/pseudo*` and the ship's ui-test line |
| 26, 27 | `wc -l scripts/test-memory-guard.ts`; `ls apps/room/src/shell/bar-tip* apps/room/src/shell/rests*`; the ships of the four rows |
| 28 | `rg -n 'data-motion' apps/room/src` |
| 29 | `wc -c apps/room/AGENTS.md` (measure.sh `nested AGENTS.md`) |
| 30 | measure.sh, section `documents`, value `reading` |
| 31 | the next section |

Rows 1 and 2 moved the wrong way after the end commit and not by the cycle's own rows: between d6ebe7ce and fd53c9f3 the unit tier grew from 1,733 tests in 164 files to 1,973 in 184 and the same render file that takes 2.0 to 3.3 s alone (`bun test apps/room/src/shell/rail.test.tsx`, both Bun versions) adds up to 19 s inside the step; the per-test times of all 184 files sum to 294 s over 2 workers. At the end commit the static steps took 8.5 s of the 41 (44 s and 18 s before: the basalt-ui doctor left check-fast), the unit step 32 s; the unit step itself was 26 s before for 1,610 tests, so the cycle did not shorten it. The cause of the jump is not read here.

## Net lines over the rows' commits

Method. The 53 shipped Issues list 193 commits in their accepted ships. The ships list the branch's commits from before the rebase: only 58 of the 193 are on master, and 48 are twins of another listed commit. `git patch-id --stable` on `git show` of each leaves 145 distinct changes, and each of the 145 resolves to one master commit by hash or by subject and author time (none unresolved). For each: `git show --no-renames --numstat --format= <sha>`. Classes by path:

- **source**: `.ts` and `.tsx` files that are not tests;
- **tests**: the test class of measure.sh (`test/`, `*.test.*`, `e2e/`, `load/`, test-kit), plus non-TypeScript files in those folders;
- **documents**: `.md` and `.mdx` outside docs/plan;
- **other**: Makefile, workflows, yaml, json, css, astro, shell;
- **out**: lockfiles, `*.gen.ts`, the i18n catalogues, `.d.ts`, images, snapshots, the basalt-managed files (`.basalt/`, `.claude/rules/basalt-*`, `.claude/skills/basalt-*`), counted as 9 files, +55 -100; and docs/plan (row moves and their issue lines), +1,291 -1,165, shown apart.

| Class | Files | Added | Removed | Net |
|-|-|-|-|-|
| Source | 114 | 702 | 1,108 | **-406** |
| Tests | 164 | 2,178 | 1,804 | +374 |
| Documents | 88 | 329 | 4,396 | -4,067 |
| Other | 21 | 54 | 43 | +11 |
| Generated, lockfiles, images (out) | 9 | 55 | 100 | -45 |
| docs/plan (apart) | 110 | 1,291 | 1,165 | +126 |

By row, source net (the rows that moved it):

| Row | Source | Tests |
|-|-|-|
| memory-facade | -150 | +32 |
| bar-tips | -148 | +11 |
| api-test-only | -114 | +111 |
| feature-registry | -58 | +4 |
| telemetry-names | -31 | -9 |
| outage-classifier | -28 | -2 |
| core-entries | -21 | 0 |
| history-handler | -18 | 0 |
| sim-world-once | +129 | -130 |
| address-maps | +22 | +77 |
| hello-wait | +21 | +56 |
| request-spans | +14 | +140 |

The target is met by 6 lines, and two rows (memory-facade and bar-tips) carry 298 of the 406. `v9-mat-sim-world-once` moved 129 lines from the harnesses into `room-core/src/sim`, so it adds source and removes the same amount of test code. Tests grew by 374 lines: each defect and each server row adds a red-first test (the row's rule), which the target did not count.

How the whole tree moved (measure.sh; the rows' commits are 406 lines of it):

| Measure | Baseline | End | Now |
|-|-|-|-|
| TypeScript source, lines (files) | 50,828 (458) | 52,343 (473) | 56,691 (506) |
| TypeScript test, lines (files) | 35,537 (297) | 38,987 (319) | 44,912 (353) |
| In the cycle's scope, source | 27,730 | 27,459 | 28,399 |
| In the cycle's scope, test | 22,742 | 24,292 | 26,096 |
| apps/site, source | 5,675 | 7,057 | 10,182 |
| Unit tests (files) | 1,610 (154) | 1,733 (164) | 1,973 (184) |

The scope's source fell 271 lines to the end commit (the rows' -406 and 135 lines of other work) and grew 940 after it. The site's landing, the lab pages and the analytics page are other programs; the tree total says little about this cycle.

## Rows dropped or changed, and acceptance lines shipped not met

| Row | What happened |
|-|-|
| v9-mat-memory-guard-upstream | Dropped 2026-12-09 21:15 (the harvest rule: a part is taken when two servers wrote it, and only one did). basalt-server Issue 6258 was dropped the same way. The 49-line guard stays |
| v9-mat-hotkey-noise | Closed done with no ship and no code: "Cause owner: basalt-ui", the warnings come from two basalt-ui shells mounted at once. No reproduction or signal is on record. A second-round row asks for it |
| v9-mat-tips-and-rests | Rests moved to the Sheet's own props; BarTip did not (first seat 304.81 kB against 300 kB). Follow-up row `v9-mat-bar-tips` and basalt-ui Issue 6788 (RichTooltip loads its popup on first hover) landed 2026-12-11 |
| v9-mat-outage-classifier | Two attempts: a stall, then a move up. `resilience.test.ts` changed (its fixtures became real SQL errors) |
| v9-mat-basalt-server-bump, v9-mat-test-helpers-once | A stall each (test-helpers-once also two deferrals) |
| v9-mat-table-clock | One refused ship (shipped before the land) |
| v9-mat-dom-inspect-upstream | Facts amended once; `-54` test lines |

Upstream: the eight Issues the cycle filed are all closed by 2026-12-10, seven done and one dropped (6258).

Acceptance lines shipped not met, 17 in 16 rows. Five say only "none": a ship put the word in the not-met slot (api-test-only, docs-index, evidence-unloaded, room-agents, table-floor-split). Twelve are real:

| Row | Line | Kind |
|-|-|-|
| doctor-to-check | check-fast at most 30 s at load 10 or less in three runs | load: runs took 66.4 s (load 26), 62.7 s (19), 458.9 s (19, queued); 53.8 s at load 12 later |
| coverage-ci-only | unit step at most 20 s at load 10 or less in three runs | load: 30 to 67 during its runs |
| outage-classifier | resilience.test.ts passes unchanged | fixtures had to change |
| tips-and-rests | BarTip and BarTipPanel on RichTooltip | first seat 304.81 kB; became bar-tips |
| bar-tips | design review of the tip popup | the shot board has no tooltip anchor; ui-test screenshots covered it |
| core-entries | master CI on the landed commit | still running at ship |
| test-helpers-once | unit-test count against a same-master baseline | moved 1,651 to 1,656 with other rows |
| fx-timers | verified on the live beta by a client session | covered by the client test and the 100-seed simulator |
| unit-times-ci-gate, entry-no-console, test-seams, tips-and-rests | deploy | `make deploy` is a no-op here; CI rolls the beta host |

## Targets no row owned

| Measure | Baseline | End | Now |
|-|-|-|-|
| fallow health score, functions above threshold, largest cyclomatic | 75.6, 277, 105 | 74.3, 286, 125 | 73.7, 286, 126 |
| fallow duplication, whole project | 20.98 % | 19.50 % | 17.69 % |
| fallow duplicated lines in scope, room and api | 502 and 115 | 447 and 41 | 447 and 42 |
| fallow dead-code findings | 98 | 98 | 97 |
| fallow circular imports | 0 | 0 | 1 (apps/site strings.frame.test.ts and strings.pages.test.ts) |
| Largest source files: table.tsx, runtime.ts, client.ts (lines) | 1,062, 993, 1,002 | 1,250, 1,010, 1,011 | 1,252, 1,019, 1,026 |
| Test lines in scope | 22,742 | 24,292 | 26,096 |
| Makefile targets, lines | 52, 391 | 55, 420 | 55, 431 |
| Declared dependencies, apps/api, root | 16, 17 | 16, 17 | 26, 14 |
| AGENTS.md, all, root | 85,118 B, 9,287 B | 90,989 B, 9,493 B | 101,724 B, 9,714 B |
| .claude/skills | 278,792 B | 303,998 B | 291,881 B |
| Markdown under docs, all | 1,392,168 B | 1,579,892 B | 1,661,759 B |
| The factory's record, last 100 closed Issues | 43 h: 3 moved up, 3 regressed, 4 stalls, 34 not met, 1 refused ship, 103 lead sessions | not read | 5.3 days (2026-12-15 to 12-20): 1, 2, 2, 47, 6, 171 |

measure.sh's `check-fast steps` line reads 16, 11 and 8: the static steps moved to another recipe, so it counts no steps any more. The reading path's growth since the end commit is 35,510 B of docs/design (another program) and 5,920 B of docs/development.md. The cycle's own research folder (about 320 kB of Markdown with this review) is in the "all" row from the end commit on and is outside the reading path by its location.

## Cost

| | |
|-|-|
| Rows, attempts | 55 rows, 56 lead sessions (one second attempt) |
| Lead time | 69.1 h of session time, 21.8 h working; the seats: 32 light rows 12.3 h working, 23 lead rows 9.5 h |
| Span | filed 2026-12-09 21:32 UTC; 11 rows closed that day, 42 on 12-10, 2 on 12-11 |
| Refusals, stalls, asks | 1 refused ship, 3 stalls, 1 move up, 0 owner asks, 0 errands |
| Tokens | 2.32 M output; list price about 46 USD, on the Max subscriptions |
| Against the first cycle | 56 attempts and 69 lead-hours for 55 rows; the first had 55 attempts and 71 lead-hours for 49 rows |

Sources: `factory issue show <id> --format json` for the 55 row Issues, `insights` and `sessions[].insights`. This review's own session is not in the figures.

## Second round

Every item of the README's "Left for a second round", checked on master, and every target the review found missed or grown back.

| Item | On master | Result |
|-|-|-|
| The 13 words with two meanings (audit-core.md Q2) | not changed; some are UI words | Declined: the owner's call, a language change |
| A split of runtime.ts | 1,019 lines (993 at the baseline); it would need a new shared context | Declined: adds a mechanism |
| Seat-name branches from before the name rules (`project.ts` readSeat and readNames, `runtime.ts`) | present; v9-cutover is open | Declined until the cutover |
| `hello.lastSeq`, `hello.embed`, `hello.build` | declared in packages/room-core/src/protocol/schema.ts:278-285 | Declined: a protocol change |
| docs/v9/PLAN.md stage tables, docs/plan/v9/done/ | PLAN.md 19,238 B; done/ 900 kB for 167 rows (386 kB at the baseline) | Declined: v9-plan-launch is open, and done/ is outside the reading path |
| Overflow check onto basalt-ui's quality.textOverflow | packages/test-kit/src/overflow.ts, 202 lines | Declined: the README's reason (weaker on plate names) stands; nothing new found |
| Alert floating for two backdrops | not touched | Declined: a look change |
| The site's comparison table onto SiteDataTable | SiteDataTable is in use in apps/site | Left to docs/plan/site-night |
| ClickStack: the handoff metric with no sample, the lifecycle tile's series limit, an alert for fpp-room | outside this repository | Not checked here; not a row of this repo |
| Row 5, hotkey warnings | 670 lines, no signal | Filed: `v9-mat-r2-hotkey-reproduction` |
| Rows 1 and 2, check-fast and the unit step | 152 to 174 s and 135 to 160 s | Filed: `v9-mat-r2-unit-step`. The owner's 15 s target stays his call |
| Row 6, polish job | median 284 s | Filed: `v9-mat-r2-polish-hold` |
| Row 29, apps/room/AGENTS.md | 8,339 B | Filed: `v9-mat-r2-room-agents-hold`, with one rule in scripts/boundaries.ts |
| Row 30, reading path | 370,752 B | Filed: `v9-mat-r2-development-md` (5,920 B); docs/design is the design sitting's |
| Row 10, isRecord in apps | 4 copies | Filed: `v9-mat-r2-is-record-apps` |
| Row 26, the memory guard | 49 lines | Declined: the harvest rule dropped the row, nothing new |

## What the procedure should change

Sent as a signal to dotfiles (skills/maturation-cycle). In short:

1. **A time target needs its conditions in the target, not in a row's acceptance.** Two rows shipped "not met" on a loaded host (load 19 to 67), and the end commit does not pass under the host's newer Bun. Put host-bound targets in the review only, give each row a count it controls, and have the review measure with the tool versions of the commit it measures.
2. **A size or time budget held by nothing grows back; a deleted copy holds itself.** Of the 10 targets labelled "snapshot, no holder", the three budgets (room AGENTS.md, the reading path, the polish job) grew back within 10 days, six deletions held and one target (hotkeys) was missed. A target that is a budget needs its check in the same row.
3. **Rows record master hashes and their own net lines.** 193 listed commits were 145 changes; the review rebuilt the map with `git patch-id`. The -400 target was met by 6 lines while tests grew by 374: state the class the target counts, and count tests apart.
4. **Name the end commit by date, and list late-added rows.** `v9-mat-bar-tips` came in as a follow-up of a not-met line and moved the end commit by 15 hours.
5. **Scope the review to the cycle's paths.** The whole tree moved with three other programs (apps/site grew 4,507 lines in 11 days).
6. **A row that closes because the cause is upstream ships the signal.** `v9-mat-hotkey-noise` closed with no code and no reproduction, and its target was neither met nor handed over.
7. **Check the Issues' not-met slot.** Five of 17 not-met lines are the word "none", which inflates the count (a factory form matter, signalled to software-factory).
8. **Keep what worked.** Every row carried the command that proves it, so 26 of the 31 targets re-measured by a command on an export; the others (rows 1, 2, 5, 6, 22) need the mini's load, CI or ClickStack.
