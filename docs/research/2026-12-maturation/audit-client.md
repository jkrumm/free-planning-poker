# Audit: room-client and the state and shell wiring of apps/room

Cycle: 2026-12 maturation (README.md in this folder). Commit audited: `6987e004168d3c338615364a3f420142e5ce7e18`. The checkout stands at `167d69cf`, which adds only `docs/research/2026-12-maturation/` (`git diff --stat 6987e004 HEAD -- packages apps` is empty), so every `file:line` below holds for the audited commit.

Scope: `packages/room-client` (src and test), `apps/room/src` (`features/`, `shell/` without `shell/panel-rail`, `own-view.ts`, `prefs.ts`, `table-entry.ts`, `main.tsx`, `app-env.tsx`, `basalt-root.tsx`, `router.ts`, `routes/`, `i18n.ts`), `apps/room/test/`, and the rule copies in `packages/table/src` (logic only, not its look).

**What I ran.** Reading and `rg` over the tree; `git diff --stat`, `git log`; the snapshot files (`measure-base.txt`, `fallow-base/dc.json`, `du.json`, `check-fast-base-1.log`, `check-fast-base-2.log`, `factory-ideas-14d.txt`, `factory-not-met.txt`) and `docs/v9/evidence/room-maturity.md`. One tool run outside the repo: the repo's own `babel-plugin-react-compiler` 1.0.0 and `@babel/core` (from `apps/room/node_modules`) run by a script in `/tmp/fpp-audit-compile/` over copies of six source files, the same transform `src/shell/use-room-clock.test.ts` runs. No build, test, edit or git state change in the repository. No live production or beta figure was taken, so there is no `audit-client-live.md`.

## 1. Summary, ranked by simplification gained against risk

| # | Finding | Change | Size | Risk |
|-|-|-|-|-|
| F1 | The table's clock ticks every 250 ms for the whole length of a round timer, and the docked table draws nothing from it (`table-stage.tsx:40-41`) | tick only while `round.countdown !== null` | S | low |
| F2 | `spreadOf` (`features/round/round.rules.ts:19-27`) is `summarize(round).ends` written again | delete it, read `summarize` | S | low |
| F3 | Three extension points of the feature registry have no production user: `route` with the route `/room/$slug/$page` and the router context `features`; the header slot `menu`; `FeatureCommand.enabled` | delete each | M, S, S | low |
| F4 | `tableView` (`own-view.ts:9-19`) re-implements room-core's `withOwnVote` and moves a changed own vote to the end of `votes`, unlike the server | make it `withOwnVote`; drop the re-export in `table-entry.ts:34` | S | low |
| F5 | Eight copies of room-core's `currentRound`/`ownSeat` selectors (client.ts three times, room-shell, room-settings, table.tsx twice, feel.ts) | call the selectors | S | low |
| F6 | `CONNECTING` (`shell/use-room.ts:10-26`) is the client's `INITIAL` (`client.ts:151-167`) field for field; `isRecord` is written twice in room-client | one constant, one helper | S | low |
| F7 | Defect: the felt counts `round.votes.length` of `players.length` (`packages/table/src/table.tsx:658`) while the round bar counts `roundStatus` voters, which leave out a gone player without a card | report; the fix makes the table read `roundStatus` | S | owner: changes a number on screen |
| F8 | Every `fx` frame sets the client state twice (arrival and expiry, `client.ts:622,625`): two renders of the whole room per reaction; an expiry timer of an effect already cut by `EFFECTS_MAX` still sets the state | report the cost; the stale timer is a defect | S | low |
| F9 | Two heartbeats: the client pings every 15 s (`backoff.ts:15`), the runtime every 25 s and judges a socket dead after 60 s (`room-core/src/runtime/limits.ts:22-23`) | owner's call (changes detection time) | S | behaviour change |
| F10 | The simulator world and the fake WebSocket over its network are written twice (`apps/room/test/harness.tsx:60-195`, `packages/room-client/test/sim-harness.ts:38-130`; fallow clone groups of 16 and 8 lines); `memoryStorage` twice | one copy | M | low |
| F11 | apps/room render tests re-prove room-core rules that room-core tests already hold (burst merge, quiet time, the 600 ms key chain, the 20 s missing line, a pause started by others) | trim to the wiring, or move down | M | low |
| F12 | `pendingVote`, `pending` and `seq` of `RoomClientState` are read by no app code, only by tests; `pendingVote` duplicates what `ownVote` already carries | drop `pendingVote` from the public state (two pull requests) | M | contract text |
| F13 | Test-only seams in production code: `useMaybeAppEnv` and `usePrefsOf(null)` exist for one test (`errors.test.tsx:91`); exports nobody imports (fallow, confirmed) | delete | S | low |
| F14 | The idea "locked-screen.tsx:16 reads timers.now() in render, the compiler caches it" is refuted: the compiler gives `useSecondsUntil` 0 memo slots | no change | none | none |

The largest simplification is F3 plus F2, F4, F5, F6 (code and concepts deleted, behaviour kept); the largest runtime gain is F1 (a whole-table render four times a second for minutes) and the F8 report. F7 and F9 change what a person sees or when a dead socket is noticed, so they are the owner's.

## 2. Answers to the questions

### Q1. What `client.ts` owns; duplicated or dead states; retry paths the server already decides

`createRoomClient` (`client.ts:175-1002`) owns, in this order of the file:

| Concern | Where | Notes |
|-|-|-|
| state and its listeners | 187-193, 254-293 (`set`, `ownVoteOf`, `publishPending`, `failPending`) | every `set` recomputes `ownVote` and notifies all listeners, also when nothing changed (`set({})` at 795) |
| storage (seat token, recent rooms) | 180-182, 297-330 | a second `createLocalStore` beside the app's own (`main.tsx:100`); the store keeps no memory and its migrations are idempotent (`storage.ts:219-270`), so the two instances agree; harmless |
| socket and generation | 334-459 | `generation` makes a stale socket's events no-ops |
| the multitab lock | 395-423 | 10 s give-up shares `WAITS.connectTimeoutMs` with the connect timeout (404, 438) |
| keepalive | 461-471, 447-453, 605-606 | client ping every 15 s, dead after 8 s of silence; answers the server's ping |
| backoff and close codes | 479-574 | `closed()` is the one switch; `backoff.ts` holds the waits |
| frames | 578-628 | `receive` checks only the fields the client reads |
| welcome, own vote, resume | 630-711, 764-812 | `confirmed`, `learn`, `adoptOwn`, `ownCard`, `settleVote`, `held` |
| events | 713-749 | `evolveView`, gap in `seq` drops the socket |
| commands, outbox and ids | 751-844 | ids are `<session>-<counter>`; votes wait, the rest is refused `offline` |
| entry: lookup, changed-hands | 846-888, 957-983 | |
| presence (away) | 898-934 | |
| effects | 615-628 | one timer per effect |

Bots are `src/bots.ts` (a separate entry, `package.json` exports `./bots`), not in the browser bundle.

Duplicated or dead state:

- `pendingVote` (state, `client.ts:77`) and `latestVote` (local, 215) both name the latest vote command; `ownVote` (79) is derived from `pendingVote` and `confirmed`. No app file reads `pendingVote`, `pending` or `seq` (`rg` over `apps/room/src` and `packages/table/src`, destructuring included, finds only `use-room.ts:15`, the copied initial state). Tests read them: `client.test.ts:102,779-843,1205`, `sim.test.ts:34-36,127,135`. `seq` and `pending` are the simulator's convergence oracle (`sim.test.ts:34`) and stay; `pendingVote` is F12.
- `build` looks dead but is read: `features/errors/connection.tsx:9,16` sends it with the connection telemetry.
- `CONNECTING` in `use-room.ts:10-26` repeats `INITIAL` (F6). `isRecord` is written at `client.ts:169` and `lookup.ts:13` (F6).
- Three copies of "the current round" inside the client: `client.ts:260`, `681`, `707`, while the client already imports `@fpp/room-core/view` (F5).
- `started`, `halted` and `disposed` are three booleans of one phase; merging them would be a rewrite, not a delete, so no proposal.

Retry and reconnect paths that another layer decides:

- **Liveness twice (F9).** The runtime pings seated sockets every 25 s and closes one silent for 60 s (`runtime.ts:537-542`, `limits.ts:22-23`); Bun's own pings are off so the runtime decides (`apps/api/src/ws/edge.ts:33-36`). The client keeps its own 15 s ping and 8 s deadline (`backoff.ts:15-17`, `client.ts:462-471`). Without the client's ping, a silence deadline of 25 s plus 8 s against the server's pings would still find a dead socket, later (up to 33 s instead of up to 23 s). That is a change of behaviour, so it is the owner's call, not a proposal.
- **The own vote is asserted again** after a welcome of the same round that lacks it (`client.ts:705-710`). The server says when a vote was taken back (`welcome.cleared`, 653); the assert covers a vote the server lost without saying so (a drain or a restore that did not keep it). Whether the runtime can still lose a seated vote is the server audit's question; until it answers, this stays. Unverified.
- Everything else is the client's own job (backoff, the lock, visibility and online signals), and each close code leads to one branch of `closed()` with no loop (4004 and 4005 on a socket that never had a seat end in `gone` or `locked`, `client.ts:529,537-564`).

### Q2. Room rules re-derived instead of taken from room-core

| Copy | Of | Same result? |
|-|-|-|
| `apps/room/src/features/round/round.rules.ts:19-27` `spreadOf` | `summarize(round).ends` (`room-core/src/summarize.ts:57-61,75`) | yes: both take the deck's cards that some vote names, lowest and highest by deck place; `round-phone.tsx:116` already reads `summarize(round).ends` for the same words (F2) |
| `apps/room/src/own-view.ts:9-19` `tableView` | `withOwnVote` (`room-core/src/view.ts:23-38`) | same seats and cards; order differs: tableView moves a changed own vote to the end, `withOwnVote` and the server (`poker.evolve.ts:51-61`) replace it in place (F4) |
| `packages/table/src/table.tsx:658` progress `round.votes.length` of `players.length` | `roundStatus(view).voted` and `.voters.length` (`view.ts:101-125`) | no: `voters` leaves out a gone player without a card, `players` counts every player seat (F7, defect) |
| `packages/table/src/table.tsx:671` `disabled={round.votes.length === 0}` | `roundStatus(view, now).canReveal`, computed three lines above (668) | yes in a voting round: only players vote and a switch to spectator drops the vote (`poker.evolve.ts` `dropVote`) |
| `apps/room/src/features/round/feature.tsx:119` reset: `!view.topics.some(topic => topic.final?.round === round.id)` | `roundStatus(...).canRevote` (`view.ts:122`, active topic only) | equal while the revealed round's topic is the active one, which `topic.decided` keeps (`kernel.evolve.ts:113-119`); a topic closed or moved while its round is revealed is unverified |
| `client.ts:260,681,707`, `packages/table/src/table.tsx:210`, `packages/table/src/feel.ts:33`, `apps/room/src/features/settings/room-settings.tsx:26` | `currentRound` (`view.ts:42-46`) | yes; `currentRound` throws where a view lacks its current round, which the protocol never sends (F5) |
| `apps/room/src/shell/room-shell.tsx:241`, `packages/table/src/table.tsx:334` | `ownSeat` (`view.ts:48-49`) | yes (F5) |
| `apps/room/src/shell/people-rail.tsx:85-95` | `seatStatus` plus the shown view's own card | partly: the row keeps vote state and presence apart on purpose, so only its `card` (86) and its per-row `tableView` (87) repeat work; see Q3 |
| `packages/table/src/feel.ts:60` `isConsensus(distribution(...))` and `table.tsx:232` `summarize(round).consensus` | one rule, `isConsensus` | both call room-core's rule; two computations of one value in the table, not a copy of the rule |

Not copies: `use-round-voice.ts:25` and `funnel.ts:47` call `isConsensus`; `use-keyed-vote.ts:61-64` calls `cardForKeys`; `presence-notices.tsx:26` and `use-round-voice.ts:55` call `noticesBetween`; `feel.ts:50` calls `cuesBetween`; no app file calls `project` (the client keeps the view with `evolveView`, `client.ts:719`). Inside room-core, `notices.ts` writes `currentRound` again as `roundOf` (out of this audit's area; noted for the room-core audit).

### Q3. How a server event reaches a component; subscriptions; work per event; compiler hazards

The path: `ws.onmessage` (`client.ts:447`) → `receive` (578) → `applyEvent` (713): `evolveView`, then `set` (265) → the client's listeners, which are two per room: `roomStore`'s own watcher (`use-room.ts:104-107`: `note()` for the tab marks and `funnel.view`) and `useSyncExternalStore` in `useRoom` (`use-room.ts:148`), called once, by `RoomShell` (`room-shell.tsx:99`). `RoomShell` renders and builds a new `RoomContextValue` object every render (`room-shell.tsx:237-277`); the value holds `state`, so every `useRoomContext()` consumer renders again. 47 source files call `useRoomContext()` (49 name it, its definition and a comment in `feature.ts` included; `rg -l`). There is no store, selector or second context in between: one snapshot, one context. Preferences run beside it (`prefs.ts`, one `useSyncExternalStore` in `RoomShell` and one in `BasaltRoot`).

Duplicate subscriptions:

- `env.watchSystem` is subscribed by seven `useSyncExternalStore` calls (`room-shell.tsx:110,113`, `table-stage.tsx:48,49`, `sheets.tsx:147`, `topics/panel.tsx:43`, `panel-rail/rail.tsx:17`), each registering three media queries and a resize listener (`main.tsx:133-145`): 28 listeners with all mounted. Cheap per resize; merging pairs needs a combined snapshot, which is a new mechanism, so no proposal.
- No duplicate client subscription: `useRoom` is called once.

Work per event at 30 seats (by reading; nothing measured, see section 5): `evolveView` (linear in seats), `ownVoteOf` (one `find`), `funnel.view` walks every round of the session on every state change (`funnel.ts:40-61`), `note()`; then one render of the room: the table (`useMarks`, `useFeel` running `cuesBetween`, roughly seats² comparisons in `arrived`/`departed`), the round bar (`roundStatus(tableView(...))`), `PresenceNotices` (`noticesBetween`), and, with the People panel open, 30 rows each calling `tableView` (a copy of every round) and `seatStatus` (`people-rail.tsx:87`), seats × rounds work where one call would do. State changes that are not events render the same room: each reaction or poke twice (F8), each pending change, each close.

React Compiler hazards. Bun runs the component tests without the compiler, so a cached clock read passes every happy-dom test (`use-room-clock.test.ts` exists for that reason). I ran the compiler over every non-test file of `apps/room/src` and `packages/table/src` that reads `.now()`:

| File | Compiler result | Clock read |
|-|-|-|
| `shell/use-room-clock.ts` | skipped (`'use no memo'`, line 8); without the directive it compiles with 10 memo slots and caches the return value on `[everyMs, now, timers]`: the hazard its test guards | render |
| `features/access/locked-screen.tsx` | `useSecondsUntil`: compiled, 0 memo slots; `LockedScreen` bails out offline on a Lingui tagged template (in the build the Lingui macro runs first, so it compiles there) | `timers.now() < until` is a hook argument, not cached: the idea in `factory-ideas-14d.txt:2` does not hold (F14) |
| `features/presence/presence-notices.tsx:25` | compiled | inside `useEffect` |
| `features/summary/use-export.ts:49` | compiled | inside the export handler |
| `features/round/missing-seats.tsx:74` | bails offline (tagged template) | inside `onClick` |

No clock read in render remains outside `useRoomClock`.

### Q4. Timers and clocks

One open room, wide layout, a voting round without a timer, page visible, nobody throwing reactions:

| Owner | Timer | Period | Where |
|-|-|-|-|
| client | ping chain | 15 s, re-armed | `client.ts:462-471` |
| client | pong deadline | 8 s after each ping, cleared by any frame | `client.ts:466,450` |
| client | stable reset of the backoff | once, 60 s after each welcome | `client.ts:641` |
| room | round bar clock | 1 s chain (`useRoomClock(1000)`) | `round-bar.tsx:34` |

So two to three pending timeouts at rest. They grow with: a round timer or countdown (the bar goes to 250 ms and the table starts its own 250 ms chain, `table-stage.tsx:40-41`: two 250 ms chains with one cause, eight renders a second of which the table's four draw nothing while only the timer runs, F1); each reaction or poke (one 4 s timeout each, `client.ts:623`, not cancelled when `EFFECTS_MAX` cuts the effect, F8); a hidden page (30 s away timer, 908); a loss (3 s loss timer, backoff timer, 10 s connect timer per socket, 10 s lock give-up); a passing notice (6 s, `room-shell.tsx:158`); a reveal (the funnel's 300 ms, `use-room.ts:64`); an open Topics or Insights panel (two and three re-reads after each change of the history, `use-summary.ts:42`, `use-insights.ts:102`); key typing (600 ms, `use-keyed-vote.ts:71`); a poke from the missing line (2 s, `missing-seats.tsx:22`); the locked screen during a pause (1 s). On the phone the strip runs its own 1 s or 250 ms chain (`round-phone.tsx:47`) and `RoundMissing` another 1 s chain while the people sheet is open (240).

Timers that share a cause: the bar's and the table's 250 ms chains (`round.countdown`/`round.timerEndsAt`); the connect timeout and the lock give-up (`WAITS.connectTimeoutMs`); the ping chain and the stale check on `onVisible` (`heard`, `client.ts:929`); the summary's and the insights' re-reads after a reveal or a decision (two keys of the same change, `use-summary.ts:26-32` and `use-insights.ts:26-34`; only one of the two panels is open at a time on the rail, unverified on the phone sheet).

Clock injection: the client takes `ports.timers` (`ports.ts:29-34`), the room reads it through `AppEnv.ports` everywhere it schedules, and `main.tsx` (the shell) is the one place that names `Date.now` and `window.setTimeout` (`main.tsx:30-31,42-44,100,115`), as the rules require. One exception outside the scope's code but in its render path: `packages/table/src/celebration.tsx:48` calls the global `setTimeout`, so the harness's clock does not move it (the table's look is out of scope; noted only). The table's `now` is the room's clock (`useRoomClock`, device clock plus `clockOffset`); the client's own times (`welcomedAt`, `pausedUntil`, effect `at`) are on the device clock, and each reader keeps the two apart correctly (`table-stage.tsx:45-46` adds the offset; `presence-notices.tsx:25-28` compares device to device; `locked-screen.tsx` compares `pausedUntil` with the room clock, which equals the device clock there because no welcome happened or `forgetSeat` reset the offset, `client.ts:302`).

### Q5. Shell wiring

- `main.tsx` reads the window once and builds `AppEnv`: every one of its 20 members has a reader outside `main.tsx` and `app-env.tsx` (`rg` per member: `createClient` 1, `share` 1, `coarsePointer` 1, `windowWidth` 1, `prefersDark` 1, the rest 2 to 25). `createClient` exists for the interface harness (`app-env.tsx:21`). No setting here is unset.
- `app-env.tsx`: `useMaybeAppEnv` (81) has one caller, `basalt-root.tsx:28`, and the null case exists only for `features/errors/errors.test.tsx:91`, which mounts `BasaltRoot` without an `AppEnvProvider`; the app (`main.tsx:164-166`) and the interface harness (`test/ui/main.tsx:51-53`) always provide one (F13).
- `basalt-root.tsx`, `i18n.ts`, `router.ts`: each holds one job; no pass-through.
- `table-entry.ts` passes `tableView` through from `own-view.ts` (34) and re-exports the type `TableSize`, which nobody imports (33; fallow, confirmed by `rg`) (F4, F13).
- `prefs.ts`: `readPrefs` is an alias of `snapshotOf` (42) used by `prefs-fields.ts`; harmless.
- Routes: `/room`, `/room/new`, `/room/$slug` and its index are used. `/room/$slug/$page` (`routes/room.$slug.$page.tsx`) serves a feature's `route`, and no feature under `src/features` declares one (`rg "route:" src/features` finds only a JSON key in `feedback/panel.tsx:39`); its only user is `test/sample-features/sample/feature.tsx:33` (F3). Without it, `/room/<slug>/<x>` still ends on the root not-found page (`router.ts:31-33`, `notFoundMode: 'root'`), which is what it shows today for every path.
- Settings nobody sets: the header slot `menu` (`feature.ts:13`), rendered at `bar.tsx:171` and `phone-frame.tsx:186`, while the two header items use `invite` and `switcher` (`access/feature.tsx:16`, `home/feature.tsx:11`); `FeatureCommand.enabled` (`feature.ts:59`), mapped by `palette.tsx:68-75`, set by no command of any feature or of the sample.
- Finished rollouts: the 250 ms table tick for the round timer outlived the move of the timer to the round dock (comment `table-stage.tsx:27`; `tableMessages` sends no `timer`, `table-entry.ts:92-167`, and the contract draws no timer without it, `packages/table/src/contract.ts:193-196`) (F1).

### Q6. Tests proved twice, and tests that can move down

| Behaviour | Tiers that prove it |
|-|-|
| no other seat's value before the reveal (invariant 4) | room-core properties; `sim.test.ts:21` (100 seeds, every caught-up view equals `project`); `sim.test.ts:105`; `apps/room/src/shell/shell.test.tsx:13`; the e2e privacy check |
| a lost connection resumes the same seat with its vote | `client.test.ts:826,838`; `sim.test.ts:158`; `shell-registry.test.tsx:170` (the returning name) |
| changed-hands before any socket | `client.test.ts:714`; `address-names.test.tsx:172` (adds the screen) |
| 4005 pause says until when, refuses nothing | `client.test.ts:577`; `access.test.tsx:56` (adds the countdown screen) and `access.test.tsx:78` (a pause other seats started) |
| one poke per 2 s leaves | `sim.test.ts:68`; `round-nudges.test.tsx:13` |
| the 20 s missing line | room-core `status.test.ts:77`; `round-nudges.test.tsx:13` |
| joins in one burst are one notice | room-core `notices.test.ts:116,136,141`; `presence.test.tsx:88` |
| nothing in the quiet time after one's own welcome | `notices.test.ts:122`; `presence.test.tsx:71,107` |
| a second digit within 600 ms | room-core `keys.test.ts:68`; `round-keys.test.tsx:52` |
| the spread along the deck | `summarize.test.ts`; `round.rules.test.ts:27` (goes with F2) |
| the clock offset | `client.test.ts:289`; `shell/clock.test.tsx:12` (adds that the bar uses it) |

Two harnesses build the same world: `apps/room/test/harness.tsx:74-159` and `packages/room-client/test/sim-harness.ts:74-130` (store row, checker, network, runtime), and the same fake socket (`harness.tsx:164-195`, `sim-harness.ts:38-59`); `memoryStorage` is in `harness.tsx:60-68` and `room-client/test/support.ts` (F10).

Can move down without losing what they hold:

- `access.test.tsx:78` ("a pause other people started says so, even for the right password"): what it adds over `access.test.tsx:56` is a runtime and client fact (`pausedUntil !== null`, `codeRefused === false` for a third device); a `sim.test.ts` case on the client says it without a DOM. The screen's words stay proven by `access.test.tsx:56`.
- `presence.test.tsx:88` and `:107`: the burst and the quiet time are `mergeNotice` and `noticesBetween`, proven in `notices.test.ts`; the render test needs one case that a notice becomes one toast with its key (`presence.test.tsx:71` already is that case).
- `round-keys.test.tsx:52`: the 600 ms chain is `KEY_CHAIN_MS` (`keys.test.ts:68`); the render test needs only that a typed value votes (`round-keys.test.tsx:14`).
- `round.rules.test.ts:27`: goes with `spreadOf` (F2).

Stay where they are (the DOM or the shell is what they prove): `shell.test.tsx:13` (the app's one full round through the harness), `access.test.tsx:56`, `address-names.test.tsx:172`, `clock.test.tsx`, `round.test.tsx:13` (the reveal gate).

Test times per file could not be read (section 5); the room-client tier is cheap already (`sim.test.ts` 100 seeds in 0.63 s, `room-maturity.md:14`), so the gain of moving a test down is the happy-dom render file it leaves, about one harness world per case.

## 3. Findings in detail

### F1. The table ticks for a timer it does not draw

- **There:** `useTable` sets `counting = round.countdown !== null || round.timerEndsAt !== null` and `useRoomClock(counting ? 250 : null)` (`apps/room/src/shell/table-stage.tsx:39-41`). The docked table reads `now` for the countdown (`packages/table/src/table.tsx:352-353`), the round timer only through `messages.timer` (356-359), which `tableMessages` never sends (`apps/room/src/table-entry.ts:92-167`), `roundStatus(view, now).everyoneVoted` (668, independent of `now`) and `useFeel`'s quiet time (`feel.ts:50`), which gets a fresh `now` on every render because `useRoomClock(null)` reads the clock each render (`use-room-clock.ts:24`). So while a round timer runs without a countdown, the whole table renders four times a second and `useFeel`'s effect runs `cuesBetween` each time (its dependencies include `now`, `feel.ts:58`), with no visible change.
- **Change:** `counting = round !== null && round.countdown !== null`; fix the comment at line 27.
- **Must not change:** the countdown's seconds and ring; the timer reaching zero starts the countdown through the server's event, which renders the table anyway.
- **Risk, size:** low, S.
- **Proof:** `apps/room/src/features/round/round-timer.test.tsx:13`, `round-keys-commands-escape.test.tsx:14`, the interface cases `timer` and `auto-reveal` (`test/ui/cases.ts:106-107,120-121`) unchanged.

### F2. `spreadOf` is `summarize().ends`

- **There:** `features/round/round.rules.ts:19-27`, used once (`use-round-voice.ts:21`), tested at `round.rules.test.ts:27-29`. `summarize` computes the same pair (`room-core/src/summarize.ts:57-61,75`) and the phone's outcome already uses it (`round-phone.tsx:116`).
- **Change:** `use-round-voice.ts` reads `summarize(round)` (`ends` and `consensus`, which also replaces its own `isConsensus(distribution(...))` on line 25); delete `spreadOf` and its test case.
- **Must not change:** the live region's four sentences.
- **Risk, size:** low, S.
- **Proof:** first a pull request that changes only `round.rules.test.ts:27` to assert `summarize(round).ends` for the same rounds (green on today's code), then the deletion; `round.test.tsx` and `presence.test.tsx` unchanged.

### F3. Extension points without a user

- **There:** (a) `FeatureRoute` (`shell/feature.ts:42-47,95`), its claim in `registry.ts:28-32`, the route file `routes/room.$slug.$page.tsx`, the router context `features` (`router.ts:15,23`, `routes/__root.tsx:6-9`, the generated `routeTree.gen.ts`), the sample's `route` (`test/sample-features/sample/feature.tsx:33`) and the `page` key of `shell-registry.test.tsx:17-99`; no production feature declares a route. (b) `HeaderSlot` `menu` (`feature.ts:13`), `<Slot slot="menu" />` at `bar.tsx:171` and `phone-frame.tsx:186`; no feature uses it. (c) `FeatureCommand.enabled` (`feature.ts:59`) and its mapping in `palette.tsx:68-75`; no command sets it.
- **Change:** one pull request each: delete the type member, the shell code that reads it, the sample's use, and the AGENTS.md words (`apps/room/AGENTS.md` lines 11 and 20 name `$page` and "a page under /room/<slug>/<path>"; the nested file is 11,937 B against its 8,000 B budget, `measure-base.txt`).
- **Must not change:** every production screen; `/room/<slug>/<anything>` still ends on the not-found page (`notFoundMode: 'root'`, `router.ts:33`); the registry still refuses two features that claim one id, screen or command.
- **Risk, size:** (a) low, M: the route tree is generated by `vite build` and committed, so the pull request regenerates it, and `openSeat(world, { features })` keeps handing its registry to `FeaturesProvider` (`test/harness.tsx:466`) while its `createAppRouter({ features })` (`test/harness.tsx:453-455`) loses the option. (b) and (c) low, S; (b) also drops `menu` from `apps/room/AGENTS.md:20`.
- **Proof:** `shell-registry.test.tsx:17` without the `page` key (a test-only pull request first, which removes the `page` assertion), then the code deletion with all render tests green; `make size-room` reports the entry not larger.

### F4. `tableView` is `withOwnVote`

- **There:** `own-view.ts:9-19` filters the own vote out and appends it; room-core's `withOwnVote` (`view.ts:23-38`) replaces it in place or appends it, as the server does (`poker.evolve.ts:51-61`) and as the client does once the event is in (`client.ts:786`). The two disagree only on the order of `votes` while a changed vote is pending; the table keys `useMarks` on that order (`packages/table/src/memory.ts:46`) but its `dealt` set is computed by seat (62-64), so nothing on screen depends on it (read, not run). `tableView` is re-exported by `table-entry.ts:34` for `table-stage.tsx:16`.
- **Change:** `tableView(view, ownVote)` returns `view` for `null`, else `withOwnVote(view, ownVote.round, card)` with `card = findCard(round.deck, ownVote.card)`; import it from `own-view.ts` in `table-stage.tsx`; drop the re-export. A label the deck does not hold (today written as a hidden `null` card) cannot be voted from the hand (`findCard` covers the deck and the special cards, `decks.ts:138-143`); the new code keeps the view unchanged then (unverified that it never happens).
- **Must not change:** the own card shown at once, pending; the round bar's and the people list's counts.
- **Risk, size:** low, S.
- **Proof:** `client.test.ts:795` and `:980` (the client's half), `shell.test.tsx:13`, `round-keys-commands-votes.test.tsx`, `settings.test.tsx:54`.

### F5. Selector copies

- **There:** `client.ts:260,681,707`; `apps/room/src/shell/room-shell.tsx:241`; `apps/room/src/features/settings/room-settings.tsx:26`; `packages/table/src/table.tsx:210,334`; `packages/table/src/feel.ts:33`.
- **Change:** `currentRound(view)` and `ownSeat(view)` from `@fpp/room-core/view` (room-client already imports that entry; the client's bundle test keeps it under 12 kB, `bundle.test.ts`; today 8,132 B gzipped, `check-fast-base-2.log:27`).
- **Must not change:** the client tolerates a view without a current round today (`?.`); `currentRound` throws. Every `View` has its current round (`project` builds it; the 100 seeds compare against it), so the client may call it; where in doubt keep the `find` in the client only.
- **Risk, size:** low, S; one pull request for the client, one for the room, one for the table.
- **Proof:** `client.test.ts`, `sim.test.ts` (100 seeds), `packages/table/src/table.test.tsx`, the room's render tests.

### F6. One initial state, one `isRecord`

- **There:** `use-room.ts:10-26` and `client.ts:151-167` hold the same fifteen fields and values; `client.ts:169` and `lookup.ts:13` the same guard.
- **Change:** export the client's initial state from `@fpp/room-client` (`index.ts`) and use it in `use-room.ts`; `lookup.ts` imports the guard (or the client does).
- **Must not change:** what `getSnapshot` answers before the first subscriber.
- **Risk, size:** low, S.
- **Proof:** `tsc`, `shell.test.tsx`, `lookup.test.ts`.

### F7. Defect: the felt and the bar count differently

- **There:** `packages/table/src/table.tsx:658` says `round.votes.length` of `players.length` (every player seat, `seating` at 60-61); the round bar and the phone strip say `roundStatus`'s `voted` of `voters.length` (`round-bar.tsx:35-38`, `round-phone.tsx:52-53`), which leaves out a player whose presence is `gone` and who has no card (`view.ts:103-106`). With one gone player, the felt reads "3 of 5 players voted" and the bar "3 of 4". Confirmed by reading, not reproduced. Line 671 repeats `canReveal` (equal, see Q2).
- **Change (defect, owner's call because a number on screen changes):** the table reads `roundStatus(view, now)` once and uses `voted`, `voters.length` and `canReveal`.
- **Risk, size:** low, S; the table's scenarios and screenshots with a gone player may move.
- **Proof:** a failing case in `packages/table/src/table.test.tsx` with a gone player first.

### F8. Effects render the whole room twice each

- **There:** `arrived` sets the state when an `fx` frame comes (`client.ts:622`) and its timer sets it again 4 s later (625). Each `set` renders `RoomShell` and every context consumer (Q3). At the rate limit (`LIMITS.fxIntervalMs` 2 s per seat, `protocol/names.ts:145`) 30 seats can cause up to 15 arrivals and 15 expiries a second: up to 30 renders of the 30-seat room a second. Not measured. The expiry timer of an effect already cut by `slice(-EFFECTS_MAX)` (622) still runs and sets an unchanged list (a new state object, a render for nothing): a small defect; the fix is to not `set` when the filter removes nothing, or to clear the timer of a cut effect.
- **Change:** report only (keeping effects out of the room's snapshot would be a new subscription, a new mechanism).
- **Proof for the defect fix:** a `client.test.ts` case with 51 effects in 4 s that counts listener calls.

### F9. Two heartbeats

- **There:** client `WAITS.pingEveryMs` 15 s and `pongWithinMs` 8 s (`backoff.ts:14-17`, `client.ts:462-471`); runtime `pingIntervalMs` 25 s and `silenceMs` 60 s (`room-core/src/runtime/limits.ts:22-23`, `runtime.ts:537-542`). At 30 seats the client pings add 120 pings and 120 pongs a minute per room on top of the server's 72 pings and 72 pongs.
- **Change (owner's call):** drop the client's ping and treat 33 s without any frame as a dead socket (the server's 25 s plus the 8 s). Detection of a dead socket moves from at most 23 s to at most 33 s; the `reconnecting` word comes 3 s after that (`backoff.ts:11`). Not an invariant of `docs/v9/ARCHITECTURE.md`, but a behaviour change, so not in the proposal list.

### F10. One simulator world for both harnesses

- **There:** `apps/room/test/harness.tsx:60-195` and `packages/room-client/test/sim-harness.ts:38-130` (fallow `du.json`: clone groups `harness.tsx:95-110`/`sim-harness.ts:90-102` and `harness.tsx:175-182`/`sim-harness.ts:47-54`; `harness.tsx:64-71` with `test/ui/fixtures.ts:115-122`). Both already import every part from `@fpp/room-core/sim`.
- **Change:** the world (store row, checker, network, runtime) and the socket over the network move into `@fpp/room-core/sim` once; each harness keeps only what it adds (apps/room: `line`, `cut`, `rename`, `act`; room-client: bots, the trace, `watched`).
- **Must not change:** seeds replay the same traces (`bun run sim --seed <n>`); the room-core purity check passes (`/sim` may hold a seeded clock, `pure-core.md`).
- **Risk, size:** low, M.
- **Proof:** `sim.test.ts` with the same 100 seeds and seed 1 a pure function of its seed (`sim.test.ts:58`), all render tests green.

### F11. Render tests that re-prove rules

See Q6. **Change:** a test-only pull request per file: drop the cases (or the assertions) that only vary a room-core rule, after naming the room-core test that holds each; move `access.test.tsx:78` into `sim.test.ts` as a client case. **Must not change:** each render file keeps one case that shows the rule's result on screen. **Risk, size:** low, M. **Proof:** the room-core and room-client tests named in Q6 stay green; coverage floor (`bunfig.toml`) holds.

### F12. `pendingVote` is a second name for the optimism

- **There:** `RoomClientState.pendingVote` (`client.ts:77`) feeds `ownVote` (254-263) and is read by tests only (Q1). `packages/room-client/AGENTS.md` ("The one optimism is `pendingVote` and `ownVote` in the state") names it.
- **Change:** pull request 1: tests read `ownVote` (`{ card, pending: true }`) instead of `pendingVote` (`client.test.ts:779,784,835,843`, `sim.test.ts:127,135`), green on today's code. Pull request 2: `pendingVote` becomes a local of the client; AGENTS.md names `ownVote` alone.
- **Must not change:** `ownVote` for a pending vote, a pending clear (`null`) and an acknowledged one.
- **Risk, size:** low, M (two pull requests).

### F13. Test-only seams and unused exports

- `useMaybeAppEnv` (`app-env.tsx:81`) and `usePrefsOf`'s `null` branch (`prefs.ts:54-59`) serve `errors.test.tsx:91` alone. Change: that test wraps `BasaltRoot` in an `AppEnvProvider` whose `store` is a `createLocalStore` over a memory storage (test pull request first), then `BasaltRoot` uses `useAppEnv` and `usePrefs`. S.
- fallow's unused exports in scope, each confirmed by `rg` as read only in its own file: `address/booking.tsx:14` `LOOKUP_AFTER_MS`, `home/create-card.tsx:14` `NAME_CHECK_MS`, `home/recent-rooms.ts:7,9` `REFRESH_MS`, `PARALLEL`, `insights/use-insights.ts:12,26` `REREAD_MS`, `historyKey`, `shell/layout.ts:6-7` `WIDE_PX`, `REGULAR_PX` (a comment in `panel-rail/panel-store.ts:30` names it), `test/sample-features/sample/feature.tsx:44` `SampleSeat`, `test/ui/cases.ts:194` `RAIL_STATES`; types `table-entry.ts:33` `TableSize`, `routes/__root.tsx:7` `RouterContext` (used in its file). Change: drop the `export` keyword (and `SampleSeat` whole). S. fallow's three unused files under `test/ui` (`fixtures.ts`, `main.tsx`, `run.ts`) are entries of the interface harness (`run.ts` is the CLI, `test/ui/paths.ts:1`): false positives.
- **Proof:** `tsc`, `make check-fast`.

### F14. The locked screen's clock (no change)

`useSecondsUntil` (`features/access/locked-screen.tsx:14-18`) compiled with the build's compiler gives `memoSlots: 0`: nothing caches `timers.now() < until`. The countdown cannot freeze from the compiler, and the tick does not outlive the pause either: each 1 s tick renders the hook again, the condition turns false and `useRoomClock`'s effect stops (`use-room-clock.ts:12-21`). Recommendation: close the idea; if a guard is wanted, the existing `use-room-clock.test.ts` pattern applied to this file is the place, not a code change.

## 4. Proposals in an order where each ships alone

Each line is one pull request; each reverts alone. A line marked "tests first" is a test-only pull request that passes on today's code, followed by the code pull request.

1. F1: the table ticks only for a countdown (`table-stage.tsx`).
2. F6: one initial client state (`@fpp/room-client` export, `use-room.ts`) and one `isRecord`.
3. F5a: `currentRound` in `client.ts`.
4. F5b: `currentRound`/`ownSeat` in `room-shell.tsx` and `room-settings.tsx`.
5. F5c: `currentRound`/`ownSeat` in `packages/table` (`table.tsx`, `feel.ts`); logic only, no look.
6. F4: `tableView` is `withOwnVote`; `table-stage.tsx` imports it from `own-view.ts`; `table-entry.ts` drops the re-exports of `tableView` and `TableSize`.
7. F2, tests first: `round.rules.test.ts` asserts `summarize().ends`; then delete `spreadOf`.
8. F3b: delete the header slot `menu`.
9. F3c: delete `FeatureCommand.enabled`.
10. F3a, tests first: `shell-registry.test.tsx` drops `page` and the sample its `route`; then delete `FeatureRoute`, `routes/room.$slug.$page.tsx`, the router context `features`, regenerate `routeTree.gen.ts`, update `apps/room/AGENTS.md`.
11. F13a: drop unused `export` keywords and `SampleSeat`.
12. F13b, tests first: `errors.test.tsx` provides an `AppEnv`; then delete `useMaybeAppEnv` and `usePrefsOf`.
13. F12, tests first: tests read `ownVote`; then `pendingVote` leaves the public state, AGENTS.md updated.
14. F10: one simulator world and socket in `@fpp/room-core/sim` for both harnesses.
15. F11: one test-only pull request per render file named in Q6 (`presence.test.tsx`, `round-keys.test.tsx`, `access.test.tsx:78` into `sim.test.ts`).
16. People list: compute the shown view once in `PeopleList` and pass each row its `voted`/card (`people-rail.tsx:77-95`), S; proof `settings-room.test.tsx:108`, `shell.test.tsx:13` (`seat-vote` texts).

Reported, not proposed (they change behaviour or need new code): F7 (felt count, defect), F8 (effect renders; the stale expiry is a defect), F9 (one heartbeat), the reset command's `canRevote` copy (`round/feature.tsx:119`, equivalence unverified for a topic closed while its round is revealed), the own-vote re-assert (`client.ts:705-710`, a question for the server audit).

## 5. Could not check

- **Per-file and per-test times.** The brief names `/tmp/fpp-mat-wt/coverage/unit-junit.xml`; the folder holds only `lcov.info` and a temp file, and the snapshot logs print no per-file times (`check-fast-base-2.log:2349-2350`). So the cost of each apps/room render file, and the gain of F11, are not stated in seconds.
- **Render cost at 30 seats** (Q3, F8): no profile was run (no dev server, no browser by contract). The numbers in F8 are rates derived from the limits, not measured frame times.
- **Compiled output of components with Lingui tagged templates** (`LockedScreen`, `MissingSeats`): offline, the compiler bails on them because the Lingui macro did not run first; in the build it runs first. The clock reads in those files are in a hook argument and an `onClick`, which the compiler never caches, so the conclusion holds; the exact compiled output is unverified.
- **F7 on screen**: whether a gone player's seat stays in `view.seats` long enough to show the mismatch was read from `notices.ts:70-77` (both cases exist), not reproduced.
- **F4 order effect**: that the felt draws nothing different when a pending changed vote moves in `votes` is read from `memory.ts:41-72`, not run.
- **The summary and insights re-reads on the phone**: whether both panels can be mounted at once in the Room sheet was not checked.
- **Whether the runtime can lose a seated vote** across a drain or restore (the reason for the client's re-assert): server audit.
