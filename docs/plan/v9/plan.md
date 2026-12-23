---
product: free-planning-poker
title: "v9: Free Planning Poker rewritten as release 9.0.0 and cut over from v1"
name: Planning Poker v9
about: [free-planning-poker]
outcome: "Free Planning Poker runs as release 9.0.0, cut over from v1 in one reversible step, with v1 archived and removed."
concept: docs/v9/
chunks:
  Core rules: [core, presence, client, multitab, server, kick]
  Room: [room, ui]
  Table: [table]
  Rail to basalt-ui: [rail]
  Site: [site, umami, stats, vps, next, readme]
  API: [api]
  Tests: [tests, e2e]
  Launch and cutover: [v1, cutover, release, plan, budgets, selfhost, importer, load]
  Maturation: [mat]
---

The v9 rewrite, run by the factory (software-factory docs/plan.md). The concept is docs/v9/; this folder wins over docs/v9/PLAN.md.
Destination (docs/v9/STRATEGY.md): v1 stays in production from its branch until one reversible cutover to v9 on a quiet weekend.
One row per file, the key is the file name; done rows are under done/. Where a row's facts say docs/plan.yaml, read this folder.
Every row waits for v9-gate-1, the owner's verdict on the concept (an Issue filed by hand with checkpoint gate: no default verdict).
All four stages are written out (2026-11-21): stage 1 the spine, stage 2 the room around the table, stage 3 the site and the numbers, stage 4 the launch.
The arena's entries are not rows: the owner runs them in sessions of his own (ruling of 2026-11-20) or as factory Issues on several labs' seats (2026-12-03).
No row carries checkpoint: spec. The gates are v9-gate-1, v9-table-pick, v9-room-review (owner, 2026-12-02), v9-room-verdict, v9-room-verdict-2 (owner, 2026-12-08), v9-room-verdict-3 (owner, 2026-12-09), v9-room-verdict-4 (2026-12-10), v9-cutover-runbook, v9-cutover (owner, 2026-12-23: he coordinates the switch, no date is planned) and v9-v1-remove.
v9-plan-table, v9-plan-site and v9-plan-launch are correction rows: each fixes the facts of rows not yet started from what was measured.
Priority: no row carries prio; the order among plans is the slate's (`factory plan rank`). The owner's ruling of 2026-11-21 stands:
the rewrite ranks above the other projects, basalt-ui's Issues above it.
Seats, filed on every row: opus high where the logic is new and hard, other rows build on the design or production is at stake
(reason in why); the light seat with moveUp on eight small mechanical rows that a check proves (owner, 2026-11-21: file it, so the light rule's
keep-off words do not keep half of them off the seat; owner, 2026-11-22: moveUp, so a light lead that meets work bigger than
filed is moved up to the lead row, not stalled; it starts light and moves up on a second stall or refused ship, a regression on its first watch, or its own word); {role: lead} for the rest.

The room's maturity (owner's verdict on v9-room-verdict, 2026-12-08: changes): rows v9-core-*, v9-presence-*, v9-client-keepalive, v9-multitab, v9-server-clock, v9-kick-guard, v9-tests-*, v9-room-* (centre, avatars-out, result-expand, rail-model, rail, notices, topbar, key-badges, phone-dock, phone-sheet), v9-table-dock-part, a read row (v9-room-maturity-read) and the gate v9-room-verdict-2; v9-plan-launch waits for that gate. Rules move into room-core as pure functions; room-core stays free of Effect (invariant 9), Effect stays in the API (brain row be-effect-fpp). Every row is test-first: the failing test at the lowest tier comes first (owner, 2026-12-08). After the second verdict the orchestrator runs a maturation cycle over the room's core; its rows go before v9-cutover-runbook. The rail is built here and then moves into basalt-ui (v9-rail-upstream, v9-rail-adopt).
The owner's second verdict on the room (v9-room-verdict-2, 2026-12-09: changes) added thirteen rows from his fourteen notes (docs/v9/evidence/room-verdict-2.md, Verdict): v9-room-wide-bar, v9-room-tablet-layout, v9-room-kick-dialog, v9-room-seat-menu, v9-room-phone-fixes, v9-room-rail-feel, v9-room-name-rules, v9-room-ios-haptics, v9-presence-home-leave, v9-room-toasts-sounds, v9-room-poke-steady, v9-room-settings-honest and v9-room-result-responsive. A third verdict (v9-room-verdict-3, owner 2026-12-09) waits for all of them; v9-plan-launch waits for that verdict, and v9-rail-upstream for it and for v9-room-rail-feel. The owner releases himself: no row plans a release date.
The owner's third verdict on the room (v9-room-verdict-3, 2026-12-10: changes; docs/v9/evidence/room-verdict-3.md, Verdict) applied two small changes and added eight rows from his eleven notes and the open choices: v9-room-value-once, v9-room-votes-waiting, v9-room-layout (the one layout rule for every viewport, state and panel; opus), v9-room-spectator-switch, v9-room-phone-results, v9-room-quiet-cues, v9-room-panels-plain and v9-room-status-width. A fourth verdict (v9-room-verdict-4, gate) waits for them and for v9-mat-felt-count; v9-plan-launch waits for it, and v9-rail-upstream for v9-room-layout (the rail is accepted after his note 10).
The owner's fourth verdict (v9-room-verdict-4, 2026-12-14: looks good; docs/v9/evidence/room-verdict-4.md, Verdict) ends the room's loops: no fifth gate and no new room row. The date gate on v9-plan-launch went on 2026-12-22, when he asked to prepare the production rollout; the row now waits for plan launch's switch rows, and the go stays his: v9-cutover is a gate whose verdict starts the window (owner, 2026-12-23).
The maturation cycle over the room's core ran on 2026-12-09 (docs/archive/2026-12-maturation/README.md): eight read-only audits, a target with numbers, and the v9-mat-* rows (light with moveUp for the mechanical ones, lead for the rest, none on opus). Their stance is to remove mechanisms and add none; the exceptions are the defect rows (kind bug) and the reads. v9-cutover-runbook needs v9-mat-load-rerun, which runs after the server rows. Rows waiting on an upstream release name the basalt-ui or basalt-server Issue this cycle filed and a release gate; v9-mat-tips-and-rests and v9-mat-felt-count wait for v9-room-verdict-3. The owner was away: the cycle's choices and their reverts are in its README, section The owner's calls. Its review (v9-mat-review, 2026-12-21; docs/archive/2026-12-maturation/review.md) measured the target table again at the end commit and a week later: 24 of 31 targets met, 3 met and grown back, 2 partly, 2 missed. The folder is archived, and six second-round rows (v9-mat-r2-*) carry what the review found missed or grown back.
