# Maturation cycle, 2026-12: the room's core

Archived 2026-12-21 with its review: the measured result is `review.md` in this folder. Paths below are as the cycle ran them; the folder was `docs/research/2026-12-maturation/` until then.

**Verdict.** The core is sound: room-core is pure, a vote costs the reducer 3 to 5 µs, no projection runs per recipient, there is no circular import, and duplication inside the cycle's scope is small (691 lines in 25 clone groups). What has accreted sits around it:

- **The gate costs more than the code it guards.** `make check-fast` took 44 s on a quiet mini against a 30 s target and 76 to 92 s at load 31 to 34; its unit step alone 26 s against 15 s. A coverage floor that holds 4 % of a file's lines, a doctor that takes 10 to 17 s, and a load-scaled 3 s file gate that turned check-fast red three times in two days on untouched files carry most of the friction.
- **Rules are written twice.** `isRecord` six times, room-core's current-round and own-seat lookups eight times outside it and eleven inside, "every active player voted" twice, a pseudo-locale and an overflow check the repo asked basalt-ui for and kept anyway.
- **The server does more per write than it needs.** A transaction around every snapshot UPDATE, a nested transaction per queue change, five statements per history read where three do, a Zod check on every outgoing frame that costs a third of a vote and cannot catch the leak it is there for; two address maps that grow for the life of the process; no HTTP request is traced.
- **The documents carry v1 and things never built.** 142.5 kB of v1 reference on master, an ARCHITECTURE.md that specifies a PWA, an embed and webhooks the owner cut, and apps/room/AGENTS.md at 11,937 bytes against 8,000.

This cycle removes mechanisms. Its exceptions are named: seven defect rows (kind `bug`) add the code a defect needs, and one row adds a read (step times). Rows: 55 in `docs/plan/v9/v9-mat-*.yaml`. Upstream: 8 Issues on basalt-ui and basalt-server. The owner was away; every choice he would have made is in "The owner's calls" with its revert.

## The target

| Area | Today | After the cycle | Held by | Row |
|-|-|-|-|-|
| `make check-fast`, mini at load ≤ 10 | 44 s | ≤ 30 s | the factory's throughput loop on the slot `free-planning-poker check-fast`; per-step seconds in the log | v9-mat-doctor-to-check |
| Unit step, mini at load ≤ 10 | 26 s | ≤ 20 s (the owner's 15 s needs half the CPU at 2 workers: his call) | the unit step's line in the log | v9-mat-coverage-ci-only |
| Local reds of the load-scaled 3 s file gate | 3 Issues in 2 days | 0; the gate holds in CI | scripts/unit-times.test.ts | v9-mat-unit-times-ci-gate |
| Unit-time ceilings (EXEMPT) | 1 | 0 | the EXEMPT table, which only goes down | v9-mat-table-floor-split |
| Hotkey warnings in a check-fast log | 1,740 lines, 57 % of the log | 0, or filed upstream with a reproduction | snapshot, no holder | v9-mat-hotkey-noise |
| CI's polish job (the critical path) | 301 s | ≤ 260 s | snapshot, no holder | v9-mat-polish-thumb-pr |
| memoryStorage and registerDom copies | 3 and 2 | 1 each | fallow dupes, snapshot | v9-mat-test-helpers-once |
| Simulator world and fake socket in test harnesses | 2 | 1 | fallow dupes, snapshot | v9-mat-sim-world-once |
| room-core entry exports nobody imports | 31 | 0 | tsc over the workspace | v9-mat-core-entries |
| `isRecord` definitions | 6 | 1 | snapshot, no holder | v9-mat-is-record-once |
| Room rules written twice inside room-core (all-voted; current round and active topic) | 2 and 11 | 1 each | snapshot, no holder | v9-mat-core-rules-once |
| Copies of room-core's rules in room-client and apps/room | 8 | 0 | snapshot, no holder | v9-mat-rules-callers-room |
| Copies of room-core's rules and types in packages/table | 5 | 0 | snapshot, no holder | v9-mat-rules-callers-table |
| Feature-registry extension points with no user | 3 | 0 | snapshot, no holder | v9-mat-feature-registry |
| Whole-table renders per second during a round timer | 4 | 0 outside a countdown | the row's test | v9-mat-table-clock |
| Statements per plain snapshot write | 3 | 1 | a server test counts them | v9-mat-snapshot-write |
| SAVEPOINT pairs per queue change | 1 | 0 | a server test | v9-mat-queue-tx |
| Statements per history read | 5 | 3 | a server test | v9-mat-history-reads |
| Server time per vote (the server audit's bench) | about 14 µs | ≤ 10 µs | snapshot, no holder | v9-mat-frame-check |
| Maps that grow for the process's life | 2 | 0 | a server test | v9-mat-address-maps |
| Unbounded hello waits during an outage | 1 | 0 | a runtime test | v9-mat-hello-wait |
| HTTP Server spans of fpp-api on the beta host | 0 in 24 h | every request; exceptions recorded once | the row's test; the upkeep plan's weekly review | v9-mat-request-spans |
| Load evidence on the API as it runs | predates the Effect port | rerun, 30 seats included | docs/v9/evidence/load.md | v9-mat-load-rerun |
| Telemetry names nothing emits or reads | 5 | 0 | the telemetry tests | v9-mat-telemetry-names |
| Pseudo-locale copy of basalt-ui/testing | 146 lines | 0 | `make ui-test` | v9-mat-basalt-ui-pseudo |
| Copies kept because basalt-server lacked a part | outage classifier 28 lines, memory facade 125, no-console override 6, memory guard 52 | 0 after the releases | the gated rows | v9-mat-outage-classifier, v9-mat-memory-facade, v9-mat-entry-no-console, v9-mat-memory-guard-upstream |
| Copies kept because basalt-ui lacked a part | BarTip 151 and rests.ts | 0 after the releases | the gated rows | v9-mat-tips-and-rests |
| Calm mode reaching basalt-ui's motion | no | yes | a component test | v9-mat-calm-motion |
| apps/room/AGENTS.md | 11,937 B | ≤ 8,000 B | snapshot, no holder | v9-mat-room-agents |
| Markdown in the reading path (measure.sh `reading`) | 497,943 B | ≤ 330,000 B | snapshot, no holder | v9-mat-docs-index |
| Net source lines over the rows' commits | none yet | ≤ -400 | the review's read | v9-mat-review |

Sizes held by no test or check grew back within ten days in the first cycle; the rows above that say "snapshot, no holder" are expected to be checked only by the review.

## What the audits found

Eight read-only audits, one per area, each in this folder as `audit-<area>.md` with file and line for every finding: `core` (room-core), `client` (room-client and the room's state and shell), `server` (the WebSocket path, Postgres, jobs, load), `api-wiring` (Effect and basalt-server), `telemetry`, `tests`, `basalt-ui`, `docs`. Live figures they took stay in the snapshot folder outside the tree (`~/maturation-snapshots/fpp-2026-12/`), because this repository is public.

- **check-fast is CPU-bound in its unit step.** 94 to 103 s of user CPU at 2 workers (the 2048 MiB budget from the 57 GiB incident of 2026-12-08), so trimming alone cannot reach 15 s; the static steps add about 30 s, a third of it basalt-ui doctor (`audit-tests.md`).
- **The coverage floor holds nothing a reviewer would miss** (`lines = 0.04`, `functions = 0`), and the 3 s gate's load multiplier made the room's render tests split into more than 20 files.
- **room-core is clean on its hot path** and carries 31 entry exports nobody imports, which fallow misses because each name is used inside the package (`audit-core.md` P1). 13 words carry two or more meanings, worst "room name" and "left" (Q2): a second round.
- **The client and the room re-derive room-core's rules** (`audit-client.md` F2 to F6), the table re-renders four times a second for a whole round timer (F1), and a stale-reaction timer re-renders the room after it was cut (F8).
- **The outgoing Zod check cannot hold invariant 4**: the schemas are not strict and `encode` sends the original frame; both the core and the server audit confirmed a `poker.voted` frame with a card passes it.
- **The upstream loop was open on the consumer side**: basalt-ui shipped the pseudo-locale and text-overflow parts this repo asked for (Issue 4498) and v9 kept its copies (`audit-basalt-ui.md`). basalt-server's 1.13 Effect port is done here except the HTTP edge (no request spans, no `onError`; `audit-api-wiring.md` D1, D2).
- **Telemetry**: the deploy-handoff metric has no sample in 60 days though an alert reads it; the room-lifecycle tile cuts presence events at five series; the nightly is red by design (the reconnect layout shift), which hides any other red job (`audit-telemetry.md` D1 to D4: ClickStack configuration and the third verdict, not rows here).
- **Documents were seldom the cause of lost lead time**: of 100 closed Issues, the stalls were light-seat rows bigger than their facts, the regressions were the beta host's tunnel ingress, and most not-met lines were premises code had overtaken (`audit-docs.md` Q4).

## The program

Rows in `docs/plan/v9/`, one pull request each, filed at merge (`project.yaml` `plan: {filing: merge}`). A row waits only where it needs another row's output.

| Step | Rows | What moves |
|-|-|-|
| 1. Friction off the agents | v9-mat-step-times, -ignore-v1-leftovers, -coverage-ci-only, -doctor-to-check, -unit-times-ci-gate, -table-floor-split, -polish-thumb-pr, -hotkey-noise, -test-helpers-once, -sim-world-once, -room-tests-trim, -room-tests-merge | check-fast time and its false reds, CI's critical path |
| 2. One of each rule | -core-entries, -is-record-once, -core-rules-once, -rules-callers-room, -rules-callers-table, -own-view, -feature-registry, -pending-vote, -test-seams, -table-clock, -fx-timers, -api-leftovers, -api-test-only, -telemetry-names, -basalt-ui-pseudo, -shot-named-state, -calm-motion | copies, dead exports, renders |
| 3. The server | -snapshot-write, -queue-tx, -history-reads, -history-handler, -frame-check, -address-maps, -hello-wait, -request-spans, then -load-rerun | statements per write and read, vote cost, bounded memory, traces; v9-cutover-runbook needs -load-rerun |
| 4. After upstream releases | -basalt-server-bump, -outage-classifier, -memory-facade, -entry-no-console, -memory-guard-upstream, -tips-and-rests (also after v9-room-verdict-3), -felt-count (after v9-room-verdict-3) | copies deleted once the library holds the part |
| 5. Documents | -rules-trim, -room-agents, -v1-docs-out, -observability-truth, -evidence-unloaded, -architecture-trim, -engineering-dev, -docs-index | 497,943 to at most 330,000 bytes in the reading path |
| 6. Review | v9-mat-review (no earlier than 2026-12-21) | this table measured again, twice |

Seats: `{role: light, moveUp: true}` on 31 mechanical rows a check proves, `{role: lead}` on 24 (moveUp on the five with the most risk), none on opus.

### Upstream

Filed as signals (this session's token may not `factory issue new`; triage made each an Issue):

| Issue | Repo | What |
|-|-|-|
| issue_6255 | basalt-server | export the database-outage predicate from a module without Elysia, statement timeouts and DNS failures counted |
| issue_6256 | basalt-server | `recordingTelemetry` records metrics |
| issue_6257 | basalt-server | the lint preset's no-console exception names `src/index.ts`, init writes `src/main.ts` |
| issue_6258 | basalt-server | offer: the bun test memory guard as a preload in `basalt-server/test` |
| issue_6259 | basalt-ui | sync writes one identical lint override per parts root (247,918 B, 108,937 merged) |
| issue_6260 | basalt-ui | offer: `installDomShims` prints a happy-dom node as one line |
| issue_6261 | basalt-ui | doctor takes 10 to 17 s in a pre-push gate |
| issue_6262 | basalt-ui | `SiteField` takes `maxLength` and `minLength` |

Two more go upstream only if their row proves the cause: the hotkey warnings (v9-mat-hotkey-noise) and `basalt-ui shot` on a named state (v9-mat-shot-named-state). oxlint's `jsx-a11y/autocomplete-valid` refusing `nickname` is oxc's, not filed.

## Left for a second round

- The 13 words with two meanings (`audit-core.md` Q2): a language row needs the owner, since some are UI words.
- A split of `runtime.ts` (993 lines): it would need a new shared context.
- The pre-name-rules seat-name branches (`runtime.ts:704-706`, `project.ts:15-18`): after the cutover.
- `hello.lastSeq`, `hello.embed` and `hello.build`, sent or declared and never read: a protocol change.
- docs/v9/PLAN.md's stage tables (after v9-plan-launch) and `docs/plan/v9/done/` (386 kB) once the factory's need for done ids is known.
- The overflow check onto basalt-ui's `quality.textOverflow` (about 120 lines; weaker on plate names), `Alert floating` for two backdrops (a look change), the site's comparison table onto `SiteDataTable` (offered to the site-night plan).
- ClickStack: the handoff metric with no sample, the lifecycle tile's series limit, an alert for `fpp-room`.

## The owner's calls

Decided 2026-12-09 (this cycle, owner away). Each takes the recommended default and reverts with one commit.

| Choice | Default taken | Revert |
|-|-|-|
| basalt-ui doctor in check-fast (rule upstream-first.md) | moved to `make check`, so CI still runs it on every pull request (v9-mat-doctor-to-check) | move the line back |
| The coverage floor (AGENTS.md: a budget is never met by removing a check) | kept as CI's gate; local runs skip the instrumentation (v9-mat-coverage-ci-only) | pass `--coverage` unconditionally |
| The 3 s file gate on a loaded host | fails in CI, reports on the mini (v9-mat-unit-times-ci-gate) | drop the CI condition |
| The unit step's 15 s target | unchanged as his target; this cycle aims at 20 s at 2 workers | none needed |
| The outgoing frame check (rule transport.md) | deleted; the contract suite and room-core's property test hold the frames (v9-mat-frame-check) | restore `safeParse` and the rule's line |
| Calm mode and basalt-ui's motion | calm sets `data-motion="reduced"` (v9-mat-calm-motion) | drop the attribute |
| The felt's count against the bar's | filed after the third verdict, whose open choice 1 covers facts shown twice (v9-mat-felt-count) | delete the row |
| Two heartbeats (client 15 s, server 25 s) | both kept: one would change when a dead socket is noticed | none |
| The rollup's three unread metrics, the health probe's `SELECT 1` spans, the summary and insights panels each re-reading history | kept, not filed | none |
| Upstream filing without the owner's read-back | filed as signals, listed above | withdraw a signal's Issue (`factory issue withdraw`) |
| v9-cutover-runbook waits for the server rows | it needs v9-mat-load-rerun, which runs after them | remove the line from its `needs` |

## How the cycle ran

Baseline measured before reading (`measure.sh`, fallow 3.38.1, two timed `check-fast` runs in a clean worktree), the first cycle's research reused for the pass order (one category per pass, safest first; tests and code never change in one unreviewed step; gate on what a change introduces), eight audits in parallel (five on Opus for the architecture, state, server, Effect and test-budget judgment, three on Sonnet), each claim a row rests on opened at its cited lines before filing, then the target and the rows. Measured along the way: the main checkout held a stale `node_modules` (basalt-ui 3.18.0, basalt-server 1.9.0 against the lockfile) and untracked v1 build output that fails `check-fast`; both were cleaned locally.

## Frame

**Asked for** by the owner on 2026-12-09, word for word: "maybe you can queue lots of other work already that is pending e.g. server optimization and deep archticetural and system optimization throuhgout the core and implementation and doogfooding improvinments together up and down from absalt UI and basalt server etc." ... "run throhgout the night and build as much as possibl i will review and optimzei and decide then in the moring, We need to use remianing ME quota". `docs/plan/v9/plan.md` schedules this cycle after the second room verdict; its rows go before `v9-cutover-runbook`.

**Complaints and doubts**, word for word: none given beyond the request above.

**Scope.** `packages/room-core`, `packages/room-client`, `apps/api` (server performance, the WebSocket path, Postgres, jobs, Effect), `apps/room`'s state and shell wiring (not the look: the owner's room verdict owns it), `packages/telemetry`, the test tiers and the `check-fast`/`check` budgets, and dogfooding both ways with basalt-server (`apps/api`) and basalt-ui (`apps/room`, `apps/site`). Out: `apps/site`'s landing page, SEO and legal pages (`docs/plan/site-night/`, another sitting tonight), `packages/table`'s look.

**Other programs in this tree**, and who owns which numbers:

| Program | Owns | This cycle |
|-|-|-|
| `docs/plan/v9/` open rows (`v9-room-verdict-3` waits on the owner; `v9-rail-upstream`, `v9-rail-adopt`, launch and cutover rows) | the room's look, the rail's extraction, the launch | no row touches `apps/room/src/shell/panel-rail` or what the third verdict decides |
| `docs/plan/site-night/` | `apps/site`'s pages, SEO, legal | measures `apps/site` only as part of the tree total |
| `docs/plan/upkeep/` | faults users hit in production, read weekly | none of its rows are touched |

**Cost.** A cycle costs millions of tokens (the first one, software-factory 2026-11: 7 audits, 51 rows, 55 lead attempts and 71 lead-hours for 49 rows). The owner accepted the cost for tonight.

## Baseline

Commit `6987e004168d3c338615364a3f420142e5ce7e18`, measured 2026-12-09 18:42 UTC on an export of that commit (`measure.sh`, fallow 3.38.1 with `.fallowrc.jsonc` of that commit). Live numbers carry their host, load and time. This repository is public: live production figures stay in the snapshot folder outside the tree.

| Measure | Value | Command |
|-|-|-|
| TypeScript source lines, files | 50,828 in 458 files | size |
| TypeScript test lines, files | 35,537 in 297 files | size |
| Source and test lines in the cycle's scope (room-core, room-client, telemetry, api, room) | 27,730 source, 22,742 test | scope |
| Source lines by area, top three | apps/room 10,386; apps/api 7,292; packages/room-core 7,157 (arena entries 11,077, out of scope) | areas |
| Largest source files, top three | packages/table/src/table.tsx 1,062; packages/room-client/src/client.ts 1,002; packages/room-core/src/runtime/runtime.ts 993 | largest |
| Largest test files, top three | room-client/test/client.test.ts 1,335; room-core/test/runtime.test.ts 1,152; room-core/test/room.test.ts 866 | largest |
| fallow dead code | 98: 12 unused files, 49 unused exports, 29 unused types, 4 duplicate exports, 1 unused dependency, 1 unresolved import, 1 unlisted dependency, 1 dev dependency in production | fallow-dead |
| fallow duplication, whole project | 20.98 % (15,510 of 73,925 lines, 179 clone groups); most is arena entries copying each other | fallow-dupes |
| fallow duplication in scope, lines (groups) | room-core 43 (3), room-client 31 (3), telemetry 0, api 115 (5), room 502 (14) | fallow-dupes-scope |
| Circular imports | 0 | fallow-dead |
| fallow health | score 75.6 (B); 277 functions above threshold, 88 of them critical; largest cyclomatic 105 | fallow-health |
| Protocol names (room-core protocol/names.ts) | 29 | protocol |
| Port types, members | room-core runtime 11 types, 48 members; room-client 5 types, 28 members | ports |
| Effect in apps/api (non-test) | 1 service class, 7 tagged errors, 4 Layer calls, 22 files import effect | effect |
| HTTP routes | 12 | routes |
| Postgres | 8 tables, 4 migrations, 0 that drop | postgres |
| Jobs | 5: data-figures, expiry, import-v1, rollup, tables-open | jobs |
| Environment names | 12 FPP_/VITE_/PUBLIC_ names in code and config; 20 names parsed by the apps' env.ts | env |
| v1 importer (owed until the cutover) | 2,276 lines | importer |
| Test files by tier | unit 154, server 14, site 27, planted 1, end-to-end 22 | tiers |
| Unit-time ceilings (EXEMPT) | 1 (packages/table/src/table.test.tsx, 5 s) | exempt |
| check-fast steps | 16, then the factory files | steps |
| Makefile | 52 targets, 391 lines | makefile |
| Declared dependencies, top three | apps/room 39, apps/site 23, root 17 (apps/api 16) | deps |
| Agent surface | root AGENTS.md 9,287 B; all AGENTS.md 85,118 B; apps/room/AGENTS.md 11,937 B (nested budget 8,000); .claude/rules 56,054 B (28,264 not basalt's); .claude/skills 278,792 B | agents |
| Documents | 1,392,168 B of Markdown under docs/, 497,943 B outside plan, evidence and research; docs/v9/ARCHITECTURE.md 81,841 B, docs/development.md 41,518 B | docs |
| v9 plan rows | 10 open, 100 done | plan |
| `make check-fast`, wall | 92 s and 76 s (budget 60 s, target 30 s); mini, 12 cores, 1-minute load 34 and 31 | cf-live |
| Unit step | 60.1 s and 47.4 s for 1,610 tests in 154 files (target 15 s) | cf-live |
| The same at load 3 to 10 (docs/v9/evidence/room-maturity.md, `b6ac2f9`, 2026-12-09) | check-fast 44 s; unit step 26 s; slowest file table.test.tsx 3.2 s; ui-test 446 s on the mini, 144 and 117 s in CI; polish job 301 s; CI runner minutes per pull request 18.5 (lane app) and 26.2 (every lane); reconnect layout shift 0.00066 against 0 | maturity |
| The factory's record for this repository | the list is capped at 100 closed Issues, which covers 2026-12-07 22:09 to 2026-12-09 16:50 UTC (43 h, not a week): 3 moved up, 3 regressed, 1 refused ship, 4 stalls, 34 acceptance lines shipped not met, 103 lead sessions | factory |
| Live server figures (beta host) | not in git: the server audit reads ClickStack into the snapshot folder | none |

### Commands

Tags in the table resolve to the section of `measure.sh` with the same words (size, scope, areas, largest, protocol, ports, effect, routes, postgres, jobs, env, importer, tiers, exempt, steps, makefile, deps, agents, docs, plan, fallow-*). The script prints all of them:

```bash
out=$(mktemp -d) && git archive 6987e004168d | tar -x -C "$out" && (cd "$out" && bun install --frozen-lockfile --ignore-scripts) && bash docs/archive/2026-12-maturation/measure.sh "$out"
```

- **cf-live:** a clean worktree at the commit (`git worktree add --detach <dir> <commit>`, `bun install --frozen-lockfile`), then `make check-fast` twice with the wall clock and `sysctl -n vm.loadavg`; the unit step is its `Ran N tests across M files. [s]` line. The main checkout fails `check-fast`'s format step on untracked `apps/web/.next` left from v1, so it is not the place to measure.
- **factory:** `factory issue list --repo free-planning-poker --state closed --format json` (capped at 100), then `factory issue show <id> --format json` for each: timeline kinds `moved_up`, `regressed`, `stalled`; `shipping[].result`; `acceptance[].status == not_met` of the accepted ship.
- **maturity:** the table of `docs/v9/evidence/room-maturity.md`, which names each command.
