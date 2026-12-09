# Maturation cycle, 2026-12: the room's core

Status: baseline committed (phases 1 and 2). The audits, the target and the rows follow in this file.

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
out=$(mktemp -d) && git archive 6987e004168d | tar -x -C "$out" && (cd "$out" && bun install --frozen-lockfile --ignore-scripts) && bash docs/research/2026-12-maturation/measure.sh "$out"
```

- **cf-live:** a clean worktree at the commit (`git worktree add --detach <dir> <commit>`, `bun install --frozen-lockfile`), then `make check-fast` twice with the wall clock and `sysctl -n vm.loadavg`; the unit step is its `Ran N tests across M files. [s]` line. The main checkout fails `check-fast`'s format step on untracked `apps/web/.next` left from v1, so it is not the place to measure.
- **factory:** `factory issue list --repo free-planning-poker --state closed --format json` (capped at 100), then `factory issue show <id> --format json` for each: timeline kinds `moved_up`, `regressed`, `stalled`; `shipping[].result`; `acceptance[].status == not_met` of the accepted ship.
- **maturity:** the table of `docs/v9/evidence/room-maturity.md`, which names each command.
