# The matured room, for the owner's second verdict (row v9-room-verdict-2)

Issue 5847, the owner's gate. The Spec below is revision 1; the verdict and what became of each note are [at the end](#verdict).

## Build

1. This page: where to try the room, a walk through the ten changed points with a shot of each at 1280 by 800 and on the phone (360 by 640), the maturity numbers as measured with their sources, what only you can try, three open choices and the rail question.
2. After your verdict: each note that is one small change is made in the feature that owns it, every other note becomes a row in `docs/plan/v9/`, and the verdict is recorded here and on Issue 5847. No feature beyond your notes.

**I wait for your verdict.** No default applies; the launch plan (`v9-plan-launch`) and the rail's extraction (`v9-rail-upstream`, `v9-rail-adopt`) wait on it.

## Decided

- Judged: master `c528c37`, which the beta host serves (`curl -s https://next.free-planning-poker.com/api/version` answers `{"version":"c528c37","commit":"c528c37"}`; `git rev-parse origin/master` is `c528c375`).
- `make verify` exit 0 (production and the beta host healthy). `make e2e-beta E2E_BASE_URL=https://next.free-planning-poker.com` exit 0: 3 passed in 6.0 s (the `@smoke` journeys: locked room, home, three seats vote).
- The prepared room with history is filled over the public protocol (the socket of `e2e/suite/socket.ts`), after `POST /api/rooms` booked its name: 5 scripted seats, 12 rounds (unanimous, re-voted and split ones, the split ones settled), 4 topics still queued, one session. The seats have since left, so the history is what is in it.
- Rooms with 5, 9 and 30 seats stay a socket's work: a seat is a live socket, so a crowd exists only while a process holds it. The walk below held 7 sockets and 2 browser pages (up to 16 seats with the later joiners) on the beta host while it was shot. The 5, 9 and 30 seat tables are the interface harness's fixtures (`make ui-shots`, 738 cases passed in 15.7 min, `rc=0`) and the polish suite's stage (`e2e/polish/stage.ts`), shown under point 1. A crowd room on the beta host is one command to raise on request.
- The walk shots are live: a Playwright script against the beta host (headless shell, 1280 by 800 and 360 by 640 with touch), one fresh room, in a host slot. The script is in no repository; its steps are the ten points below.

## Try it

- Beta host: <https://next.free-planning-poker.com>
- Prepared room, with history: <https://next.free-planning-poker.com/room/room-verdict-2> (take any name; Insights and Topics are in the rail, the Summary in Topics)

## The walk

Each shot is the beta host at the head above. A phone shot is 360 by 640.

### 1. The table centre's next step and the quiet Reset

Voting: progress, **Reveal cards**, and a quiet **Reset** under it (here 6 of 9 voted). After the reveal the centre shows the average and the next step stands in a row directly under the felt: Vote again, the cards to decide on, Next topic. Reveal is disabled with no vote in (the shot of the key R under point 5).

![Voting at 1280, with Reveal cards and Reset in the centre](https://img.jkrumm.com/misc/8ojlrkd92ou5bqhl.png)

![The centre up close: Reveal cards and the quiet Reset](https://img.jkrumm.com/misc/3kl8egk9bf2y8i9w.png)

![Revealed at 1280, with Vote again, Decide and Next topic under the felt](https://img.jkrumm.com/misc/w209c0i02jnqool5.png)

![Decided on 5 at 1280, with only Next topic left](https://img.jkrumm.com/misc/h3up96evlryrww8a.png)

![Voting on the phone: strip, boxed table, hand, action bar](https://img.jkrumm.com/misc/7i0sk3v29alce4tk.png)

![Revealed on the phone: Decide and Next topic in the dock](https://img.jkrumm.com/misc/7qukb9lvtnapw8dk.png)

Seat counts, from the interface harness (fixtures, 1280 and 360):

![9 seats voting, 1280](https://img.jkrumm.com/misc/1ac9la6zrsomop1x.png)

![30 seats voting, 1280](https://img.jkrumm.com/misc/6mr2jtc4ojbfngzg.png)

![9 seats voting, phone](https://img.jkrumm.com/misc/ejqde8ytscnj9a0e.png)

![30 seats voting, phone](https://img.jkrumm.com/misc/djx5is7fng5ihjxv.png)

Observation: after the reveal the next step is the row under the felt, and the harness baseline `round--revealed--1280--light` has it there too; the felt's centre holds the average. The row `v9-room-centre` decided "after the reveal the centre shows Vote again and Next topic only". Say whether the row under the felt is what you meant.

![The harness baseline of the revealed round, with the round bar below](https://img.jkrumm.com/misc/olcz55epzpvzuisn.png)

### 2. Avatars gone

The seats carry names only, in the table, the people list and the phone. The settings hold no avatar control: the text of the settings sheet contains no "avatar" (`/avatar/i.test(settingsSheet.innerText())` is false, measured by the walk).

![Settings in the rail at 1280, no avatar](https://img.jkrumm.com/misc/quz4ybus6dk5v6jt.png)

![Settings sheet on the phone, no avatar](https://img.jkrumm.com/misc/5q6iadlousoanz7a.png)

### 3. The result card's expand button and the phone's drawer

The button is the pair of arrows at the card's top right; expanded, the card lies over the felt's right edge.

![The result card expanded at 1280](https://img.jkrumm.com/misc/e59bohuohj9wxiwx.png)

![The Room sheet at its Result segment, opened from the strip](https://img.jkrumm.com/misc/oh2kvl8jc0krc8u7.png)

### 4. Notices, burst, kicked, the setting, away and reconnecting

A join shows "Late Larry joined" as a toast, a leave follows, three joins within the burst window fold into "Burst 1 and 2 others joined". The setting "Join and leave notices" is in the device settings, on by default. An away seat shows "away" dimmed (Chloe); a seat that lost its socket shows "reconnecting" dimmed (Dev, Late Larry). Kicked is under point 8.

![A join notice at 1280](https://img.jkrumm.com/misc/wb1sp0u0y51qmu4a.png)

![A leave notice at 1280](https://img.jkrumm.com/misc/0a31jpmhiaf0aw34.png)

![A burst of three joins as one notice at 1280](https://img.jkrumm.com/misc/ast0qn0afkqpzrpf.png)

![Away and reconnecting seats dimmed at 1280](https://img.jkrumm.com/misc/lvb7gqbp9b2qm32y.png)

![The device settings with the notices switch, and the View switch](https://img.jkrumm.com/misc/iupwvth87ug6rt2o.png)

![A join notice on the phone](https://img.jkrumm.com/misc/86e34jwd3hmce5k8.png)

![A burst notice on the phone](https://img.jkrumm.com/misc/z9bz3mt0rtevtwdi.png)

![The phone with away and reconnecting seats](https://img.jkrumm.com/misc/25lw9sjsizmon755.png)

### 5. Keys

Measured in the walk on a split round: `3` votes the 3; `1` then `3` within 600 ms votes the 13 (the pressed card is `13`); `q` votes ? and `c` the break card (one card pressed after each); Enter reveals (`data-state` is `revealed`); `R` after the reveal returns to voting; `N` moves to the next topic ("Search filters by tag"). The key badges stand under every card, and the keyboard help lists them. Not walked: Esc cancelling an automatic countdown (auto reveal stays off in the walk); the polish suite's keyboard test covers the keys.

![Key 3: the 3 is voted](https://img.jkrumm.com/misc/83nfde15edubebb1.png)

![Keys 1 then 3: the 13 is voted](https://img.jkrumm.com/misc/nr14evg39jwpc9u9.png)

![Key q: the question card](https://img.jkrumm.com/misc/onnzqjxfnikuo293.png)

![Key c: the break card](https://img.jkrumm.com/misc/bjuc4so43ni5qx5j.png)

![Enter: the cards are revealed](https://img.jkrumm.com/misc/8dxzg8uoc8ysfgrc.png)

![R after the reveal: a new round, cards cleared, Reveal disabled](https://img.jkrumm.com/misc/v7l07q6yzgjetcat.png)

![N: the next topic](https://img.jkrumm.com/misc/c41d3bbbxo11t2sr.png)

### 6. The icon rail

P, T, I and S open People, Topics, Insights and Settings; each pushes the table at 1280 px (`data-docking` is `push` for all four) and floats over it at 900 px (`float`). The backslash closes the open panel (the shot below is the state after it; the rail stays); Esc was pressed just before it in the walk and its own effect is not separated, so Esc is unverified here. `?` opens the keyboard help, which lists every key. `?panel=insights` in the address opens Insights on entry. A panel open at 1280 narrows the table to about a third of its width and the result card moves under it (see the shots).

![People, pushed at 1280](https://img.jkrumm.com/misc/gg1ungs5cy599te3.png)

![Topics, pushed at 1280](https://img.jkrumm.com/misc/7tt51zwbjp6m7hev.png)

![Insights, pushed at 1280](https://img.jkrumm.com/misc/5tb5i8zu7olri5pu.png)

![Settings, pushed at 1280](https://img.jkrumm.com/misc/3lfb8ftnscr0rjde.png)

![After the backslash: the panel closed, the rail stays](https://img.jkrumm.com/misc/jynqretatp4xpr2o.png)

![The ? panel: every key](https://img.jkrumm.com/misc/5uszxyzinombgnx1.png)

![Topics floating at 900 px](https://img.jkrumm.com/misc/94ht8zq2rk182e1j.png)

![?panel=insights opens Insights on entry](https://img.jkrumm.com/misc/u20ufrfayyjzl1ke.png)

![Topics with reduced motion](https://img.jkrumm.com/misc/htc4zauq26rdpmfc.png)

Motion does not show in a still. The reduced-motion context loads the same panel with `prefers-reduced-motion: reduce`; the push's spring and its fade-only variant are yours to feel.

### 7. The top bar's tooltips and the ? button

![The Invite tip: name and line](https://img.jkrumm.com/misc/l2uwf4mbffigcl0z.png)

![The ? tip with its key](https://img.jkrumm.com/misc/g4d3nmaba9h9sxiq.png)

![The ? menu: Shortcuts and Send feedback](https://img.jkrumm.com/misc/vmp1sk08via9dn7c.png)

![The ? sheet on the phone](https://img.jkrumm.com/misc/wf9atlv5qk1adynz.png)

### 8. Kick with confirmation and rejoin

![The removal question at 1280](https://img.jkrumm.com/misc/xs82oqfo1xlpn6je.png)

![The removed notice after confirming](https://img.jkrumm.com/misc/19b6l42bl09lbfzb.png)

![The kicked seat on its phone: the status screen with Take a seat again](https://img.jkrumm.com/misc/wd7kbesi0uw042jk.png)

![After Take a seat again: seated again](https://img.jkrumm.com/misc/3ojk6z1vliejb4wh.png)

### 9. The phone

Bar (home, name, Invite, status dot, ?), strip (topic, time, result), boxed table, hand and reactions, action bar (People count, the next step, the menu), the Room sheet with its segments at its half rest, the menu.

![The phone after a reload](https://img.jkrumm.com/misc/gnw1qy3s7rowpta0.png)

![The Room sheet, People](https://img.jkrumm.com/misc/xfhzgd1f1w0gf46c.png)

![The Room sheet, Topics](https://img.jkrumm.com/misc/ythfj78k6zoz7ouq.png)

![The Room sheet, Insights](https://img.jkrumm.com/misc/7l0qs5aid3w6kb9o.png)

![The action bar menu](https://img.jkrumm.com/misc/y6xas401dnz4ht2y.png)

### 10. A reload, a lost connection and two tabs of one seat

The shots: the page after a reload, after 6 s with the browser context offline, after it came back, and both pages of one seat. The maturity test (below, "Presence flicker", "Layout shift on a reconnect", "Own card across two tabs") measures the same three things with numbers.

![After a reload](https://img.jkrumm.com/misc/bgzcj4uu6ume5gzu.png)

![Six seconds offline](https://img.jkrumm.com/misc/vex84gqa1y2sgivk.png)

![Back online](https://img.jkrumm.com/misc/wypo39il92dyg7cz.png)

![First tab of one seat](https://img.jkrumm.com/misc/335qksm2brzwm24x.png)

![Second tab of the same seat](https://img.jkrumm.com/misc/1zzorrix14jr5e96.png)

## Numbers

Copied from [room-maturity.md](room-maturity.md): measured on 2026-12-09 on master at `b6ac2f9`; the commits after it up to the head judged here change a fix in `apps/room/src/features/access` (the invitation gives way once the cards are revealed), one test file and documents (`git diff --stat b6ac2f9..HEAD`). Targets are yours of 2026-12-08. A miss is reported, not fixed.

| Line | Target | Measured | Command | Verdict |
|-|-|-|-|-|
| `check-fast` | 30 s | 43.9, 44.3, 44.6 s | `make check-fast-steps` in `factory slot run`; `make check-fast` itself 44.8 s, exit 0 | **not met** |
| Unit step | 15 s | 25.6, 26.7, 26.9 s (1446 tests, 144 files) | the `Ran ...` line of those runs | **not met** |
| Slowest test file | 3 s | `packages/table/src/table.test.tsx` 3.0, 3.2, 3.2 s | `FACTORY_JUNIT_DIR=<dir>` on those runs, `<dir>/unit.xml` read with `parseJunit` of `scripts/unit-times.ts` | **not met** |
| Simulator, per seed | at most 50 ms | 13.0 ms CPU (10.7 s wall for 1000) | `bun run sim --seeds 1000`; `--seeds 200 --max-ms-per-seed 50` exits 0 | met |
| Room seeds in `check-fast` | 50 | 50 | `SEEDS` in `packages/room-core/test/sim.test.ts` | met |
| Client seeds per run | 100 | 100, in 0.63 s for the whole file | `bun test packages/room-client/test/sim.test.ts` | met |
| Property runs | 1000 | 1000 | `RUNS` in `packages/room-core/test/properties.test.ts` | met |
| Server tier | 20 s | 9.2, 12.2, 12.9 s (95 tests) | `make test-server` in `factory slot run` | met |
| Interface cases | about 280 | 289 | `make ui-test`; CI shards of 145 and 144 | met |
| Interface time | 150 s | CI jobs 144 and 117 s; 446 s on the mini | run 48223002346; `make ui-test` | met in CI, **not on the mini** |
| End-to-end journeys | at most 12, one job | 12, one job | `e2e/node_modules/.bin/playwright test -c e2e/suite/playwright.config.ts --list` | met |
| End-to-end time | 90 s | CI job 88 s (86 s in run 48221944117); 52 s on the mini | run 48223002346; `E2E_MODE=image make e2e` | met, 2 s to spare |
| CI runner minutes per pull request | none, a baseline | 18.5 min without site and arena (baseline 20); 26.2 min with every lane (baseline 27) | `gh run view <id> --json jobs` | below the baseline |
| Presence flicker on a reload | 0 | 0 changes on the other page, 0 on the own seat | `make e2e-polish POLISH=full E2E_ARGS='--grep maturity'` | met |
| Layout shift on a reconnect | 0 | `table` and `deck` moved 0 px; layout shift 0.00066 | the same | **not met** |
| Own card across two tabs | the same card | the same card, both ways | the same | met |

The polish subset of a pull request, `make e2e-polish`, passed: 25 tests, 3 skipped (the maturity ones), 399 s on the mini.

### Misses

- `check-fast`: about 44 s against 30 s.
- Unit step: about 26 s against 15 s. #605, merged just before this measurement, took the tier from 4 workers to 2 for the memory budget (`UNIT_WORKERS` in the `Makefile`); with 4, at `41540d3b`, it took 21 to 23 s.
- Slowest test file: `table.test.tsx` at up to 3.2 s against 3 s. The gate lets it pass with its ceiling of 5 s (`EXEMPT` in `scripts/unit-times.ts`).
- Interface suite on the mini: 446 s against 150 s. The CI job, which the target of `docs/development.md` names, is within it.
- Layout shift on a reconnect: 0.00066 against 0, the same in all five runs. When the status in the bar changes to its word for a lost connection, the group at the right of the bar widens from 196 to 251 px and moves its start 55 px left, and back on reconnect. The table and the hand do not move. The assertion stays red in the nightly until a row fixes it.

New in this Issue, each with its command:

|What|Result|Command|
|-|-|-|
|The beta host serves the head of master|`c528c37` = `c528c375`|`curl -s https://next.free-planning-poker.com/api/version`; `git rev-parse origin/master`|
|Probes|exit 0|`make verify`|
|Smoke tests on the beta host|3 passed, 6.0 s|`make e2e-beta E2E_BASE_URL=https://next.free-planning-poker.com`|
|Interface harness, every case|738 passed, 15.7 min, container peak 875 MiB|`make ui-shots`|

## Only you can try

1. **A locked room's link in Teams and Outlook** (asked again; no result was ever reported). Open <https://next.free-planning-poker.com/room/new>, lock the room in Settings with a generated password, press Invite. Paste the link into a Teams message and into an Outlook mail, send both, and open each from there on a device or private window that has not been in the room. Good: you are seated with no question. Bad: it asks for the password, which means the part after `#` was lost.
2. **A round with real colleagues**, three or more.
3. **The room on your phone**: join, vote, reveal with one thumb.
4. **A reload in the middle of a round**, and a second tab of your seat.

## Open choices

**1. The same facts stand twice or thrice** (asked again from the first verdict; no answer, no row). After the reveal the round bar keeps a plain tally ("3: 1 vote, 5: 3 votes") and a second row of final-value buttons, as the harness shot of point 1 shows. The Votes card shows card backs before the reveal. The average stands on the felt and in the result card, and "Decided: 5" stands on the strip, the felt and the dock on a phone.
- A: each once: drop the tally and the final-value row under the round bar, the Votes card before the reveal, and the average on the felt (the result card keeps it). **Recommended**: your rule for the table was "value once".
- B: drop only the tally and the final-value row.

**2. Settings still offers the View switch** (Automatic, Table, Grid), and the picked table draws no grid (visible in the shot under point 4).
- A: remove the switch for 9.0.0. **Recommended**: 4.7 % of v1's rounds had 10 to 16 voters, and the ring holds them (the 16-seat shots above).
- B: build the grid, as `UX.md` still describes.

**3. The five missed targets.** Four are test speeds (check-fast 44 s against 30, unit step 26 s against 15, slowest file 3.2 s against 3, interface suite 446 s on the mini against 150), one is a layout shift of 0.00066 on a reconnect where the status word widens the bar's right group by 55 px.
- A: one row for the layout shift (reserve the group's width), and move the speed targets to what was measured, because #605 took the unit tier from 4 to 2 workers for the memory budget. **Recommended**: the shift is the only miss a person sees.
- B: one row per miss.

**The rail** (People, Topics, Insights, Settings; push from 1280 px, float below; \, Esc, `?panel=`): accepted for extraction into basalt-ui as PanelRail? Answer **yes**, **yes after named notes**, or **no**. Recommendation: yes. What to weigh: with a panel open at 1280 the table narrows to about a third of its width and the result card moves under it; that is the room's layout, not the rail's.

## Verdict

2026-12-09, the owner, on revision 1 of this Spec: **changes**, fourteen notes. No open choice got a direct answer except the View switch, which his note 12 settles (remove it). His note 5 faults the rail, so the rail is not accepted yet: the row that fixes it, `v9-room-rail-feel`, is a need of `v9-rail-upstream`. The launch plan (`v9-plan-launch`) waits for the third verdict below, not for each row (his comment on revision 2). Pull requests are named on Issue 5847 when they merge.

|Note|What he said, short|What became of it|
|-|-|-|
|1|The bar is huge, ugly and far away on a tablet; use the full height; centre it with a maximum width|Row `v9-room-wide-bar` (the bar), `v9-room-tablet-layout` (the tablet's distance)|
|2|The kick confirmation is ugly|Row `v9-room-kick-dialog`|
|3|Reaction emoji without the text|Row `v9-room-seat-menu`|
|4|Phone: empty kick drawer; Reveal and Reset too far apart; panels in the menu; no CSV on a phone; names under cards?; bottom bar spacing|Rows `v9-room-seat-menu` (the empty drawer) and `v9-room-phone-fixes` (the rest; names under cards is a measurement, not a build)|
|5|Insights too high; a better tooltip than the HTML one, and a lint rule against it; the opening is jumpy|Row `v9-room-rail-feel` (also files the missing basalt-ui lint rule upstream)|
|6|The settings gear everywhere|**Applied** in this change: the rail and the bar's status-screen button draw the gear (`apps/room/src/shell/panel-rail/rail.tsx`, `bar.tsx`); test `rail.test.tsx`, baselines rewritten|
|7|v1's rules for names: cap, characters, first letter uppercase|Row `v9-room-name-rules` (v1's validator is 3 to 15 letters; the capital is not in it, the row reads v1 first)|
|8|iOS should vibrate|Row `v9-room-ios-haptics` (research first: iOS Safari has no Vibration API)|
|9|Home still shows the seat as reconnecting|Row `v9-presence-home-leave`|
|10|No toasts, no sounds, as in v1|Row `v9-room-toasts-sounds` (v1 defaulted sound on, v9 defaults it off; both exist)|
|11|A poke makes the UI jump|Row `v9-room-poke-steady`|
|12|Settings change nothing visible; the View switch is pointless; a reset would help|Row `v9-room-settings-honest` (removes the View switch: the answer to open choice 2)|
|13|The result view only looks good on a desktop|Row `v9-room-result-responsive`|
|14|On a tablet in landscape the table switches to the phone layout|Row `v9-room-tablet-layout`|

Still open, asked again in revision 2 of the Spec: choice 1 (facts shown twice or thrice), choice 3 (the five missed targets) and the rail question. Choice 1 reaches `v9-room-wide-bar` only as a bar that keeps its facts until he rules.

### Revision 2

2026-12-09, the owner: **looks good**, with four comments, each answered on the artifact:

|Comment|What became of it|
|-|-|
|"Yes one more third verdict … Don't plan on releasing, I will do that"|Row `v9-room-verdict-3` (a gate), after the thirteen rows. No launch and no release is planned: `v9-plan-launch` needs the third verdict, and the room's rows do not schedule a release|
|The rail: "communicate and optimise in basalt-ui and here"|`v9-room-rail-feel` fixes the room and files and fixes the basalt-ui side too; `v9-rail-upstream` needs it and the third verdict|
|`v9-plan-launch` waiting for all thirteen rows: "relax"|Dropped: it waits for `v9-room-verdict-3`, which waits for the rows|
|Names under cards on a phone: "measure and then decide on your own"|`v9-room-phone-fixes` measures at 30 seats and the lead decides|

## iOS haptics

Row `v9-room-ios-haptics` (note 8, "iOS should also support vibrations"). Researched 2026-12-09 with `agw research --depth deep` (28 citations, all grounded; the gaps are listed at the end).

**Verdict: works with limits for a finger on a rendered switch; does not exist for a card landing.** The tick this room fires comes from a server-confirmed change a few hundred milliseconds after the tap, never from a touch. No technique a page can drive from that moment ticks on an iPhone today, so nothing was built. The Vibration switch stays, its description now says what is true: not on iPhone.

### Findings

|Question|Finding|Confidence|
|-|-|-|
|`navigator.vibrate` on iOS Safari|Absent. WebKit has never shipped it and its standards position is "oppose" ([standards-positions #267](https://github.com/WebKit/standards-positions/issues/267), closed 2023-11-14; [W3C implementation report](https://www.w3.org/TR/vibration/) of 2026-04). caniuse lists no iOS version through 27.2 as supporting it.|high|
|The switch tick exists|`<input type="checkbox" switch>` came in Safari 17.4 (2024-03-05); Safari 18.0 (2024-09-16) added "a single tap is felt" when a person taps a switch on iPhone ([WebKit, Safari 18.0](https://webkit.org/blog/15865/webkit-features-in-safari-18-0/)).|high|
|Script can drive it|Closed in two steps. [Bug 285120](https://bugs.webkit.org/show_bug.cgi?id=285120), commit 288403@main (2025-01-03): a click triggers haptics only inside a user gesture; reports date its shipping to iOS 18.4. [Bug 309082](https://github.com/WebKit/WebKit/pull/65327), commit 313638@main (2026-05-21): a `label.click()` right after a gesture no longer ticks; `Element.click()` is always untrusted. Reports put this in iOS 26.5; Apple's 26.5 notes do not mention it.|high for the commits, medium for the iOS versions|
|A tick after a delay (WebSocket, `setTimeout`, `await`)|Before 26.5 it needed the click inside the gesture's activation window, which WebKit does not document; third-party READMEs say about 1 s, one issue reports a pattern collapsing after a server round trip ([web-haptics #41](https://github.com/lochie/web-haptics/issues/41)). From 26.5 no scripted click ticks at all: a physical-device test on an iOS 27 beta found no programmatic variant working, hidden or rendered, label or input, inside or outside the gesture ([Flarum PR 4957](https://github.com/flarum/framework/pull/4957), one tester).|medium|
|A hidden element|`display:none` ticked before 26.5 (web-haptics hides its switch). Since 26.5 only a real touch on a rendered switch ticks; one working overlay uses `opacity:0` sized over its button ([project-fathom](https://github.com/m1ckc3s/project-fathom), iOS 26.5, one author, who also claims that removing the control's look disables the tick).|medium-low|
|Libraries|[web-haptics](https://github.com/lochie/web-haptics) (programmatic path, broken since 26.5); [ios-haptics](https://www.npmjs.com/package/ios-haptics) and [vibration](https://www.npmjs.com/package/vibration) moved to a label the finger touches; Flarum removed its iOS path and feature-detects `navigator.vibrate` ("not expected to return").|medium|
|Could Apple remove the rest|The programmatic route was patched twice and the vibration API is opposed; the direct-touch tick is a documented feature with no sign of removal. iOS 27 reports contradict each other.|medium|
|PWA against a Safari tab|No source separates them; WebKit's gating mentions no display mode. Anecdotes say it works in Home Screen apps.|low|

### Why the one working shape is not built

A tick on iOS 26.5 and later is a finger on a rendered switch, so the only design is a transparent switch over each card's tap target. It would tick at touch time, before the server answers, not when the card lands. Against that:

- the filing's constraint is no visible element; this one is rendered, takes touches and has to be hidden from the accessibility tree while sitting under a button, a nested interactive control;
- a tap on the card toggles a checkbox whose state we would have to keep in step with the vote, and WebKit bug 321591 (August 2026) reports that a switch blocks scrolling and toggles when the touch ends anywhere;
- it relies on a side effect of a form control that Apple has twice narrowed, and no device test can show it still ticks.

The room already shows the landing. What is left is the owner's call, filed as an idea: **a touch-bound tick on the card itself**, if he wants an iPhone to feel the tap and accepts the costs above.

### What changed

- The Vibration description lost "Android only" and now reads "Not on iPhone." in all six languages and on the site's settings page. `hapticTick` is unchanged: it never throws, and on iOS it returns `false` because `navigator.vibrate` is absent.
- No test was added: no iOS path exists to test.

### Still open

The final behaviour on iOS 27; whether `aria-hidden`, `visibility:hidden` or off-screen switches tick; the length of WebKit's activation window; standalone against tab; whether a dispatched `MouseEvent` ticks (inferred not, from the untrusted-event rule).

## Name rules

Row `v9-room-name-rules` (note 7: "rules in the old app for usernames or room names that may break the rendering, a max length cap and only allowed some characters and always made the first letter in usernames uppercase"). Read from `origin/v1` and from v9 before the row. The owner's last point is not v1's username rule: a username kept its case (`username.validator.ts:11`). The capital letters are v1's *room id* (`form.tsx:141-142`, `.toUpperCase()` on a code of A-Z and 0-9) and its display (`interactions.tsx:248`). v9 applies the capital to seat names anyway, as a normalisation (Decided below).

### What v1 enforced, and what v9 enforces

|Rule|v1|v9 before the row|v9 now|
|-|-|-|-|
|Seat name: characters|A-Z and a-z only, `PATTERN` (`packages/shared/src/username.validator.ts:17`); the form strips the rest (`:73`), the server refuses it, strict (`:75-82`, called at `apps/server/src/index.ts:279` and `room.entity.ts:126`)|any characters|letters of any script, marks, digits, spaces, apostrophe (`'`, `’`), hyphen, dot; the first character a letter or digit (`names.ts`)|
|Seat name: length|3 to 15 (`username.validator.ts:15-16`, checked at `:85-100`; query schema `index.ts:253-254`; action schema `room.actions.ts:155-157`)|1 to 32 (`schema.ts`, `seatName`)|1 to 24, counted in characters as people count them (`NAME_LIMITS.seat`)|
|Seat name: case|kept as typed (`username.validator.ts:11`)|kept|first letter capital, the rest kept (`ann lee` is `Ann lee`)|
|Seat name: whitespace|a name of spaces alone refused (`:61`); spaces were not letters, so none inside|trimmed|trimmed, a run of space one space|
|Seat name: control, zero-width, bidirectional characters|refused as non-letters|accepted|refused|
|Seat name: where it is held|the form stripped as typed (`apps/web/src/components/room/username-model.tsx:26`, `sidebar-settings.tsx:81`), the server refused (`index.ts:279`)|the schema trimmed; the form took 32 characters|the schema refuses (`hello`, `seat.rename`: a `hello` is closed with 1008, a rename is `nack invalid`); the form says why while typing and sends nothing|
|Room address|3 to 15 of A-Z, a-z and 0-9, shown in capitals (`apps/web/src/components/index/form.tsx:131-142`)|a-z, 0-9 and hyphen, 3 to 30 (`parseSlug`, `parseRoomName`; row `v9-room-address`)|unchanged, not part of this row|
|Room display name|1 to 50, any characters (`packages/shared/src/room.actions.ts:179`)|1 to 60, any characters|1 to 60, the same set as a seat name, case as typed, no capital added (`NAME_LIMITS.display`)|
|Names already stored|none: v1's rooms live in memory|none|read tidied: `project` shows each seat and the display name through `normaliseSeatName` and `normaliseDisplayName` (what breaks rendering gone, a capital first letter on a seat), a hello matches a lost seat by that form or by the form `cleanSeatName` makes of the stored name (what a device that kept the old name sends), and nothing is written back by a migration|

### Decided

- **The allowed set widens v1's A-Z to the letters of any script**, with digits, spaces, apostrophe, hyphen and dot: the room ships six languages, and `Zoë`, `José María` and `李雷` are names. Revert: narrow `NAME` in `packages/room-core/src/names.ts`, the one parser.
- **The capital first letter is a normalisation, not a refusal** (the filer). A leading character whose capital is more than one character (`ß`) stays as typed.
- **The cap is 24, not v1's 15**: `Anna-Katharina Schmidt` is 22 and `Jean-Baptiste Emmanuel` is 22; 15 turns real names away, and a seat's label already truncates on a phone. The display name keeps 60. Revert: `NAME_LIMITS`.
- **A name must start with a letter or digit**, so `...` and `-` name nobody. Revert: the first class of `NAME`.
- **The display name takes the seat name's set**, not v1's "anything": the same rendering hazards apply, and a title is read by everyone. Revert: a looser `parseDisplayName`.
- **Names stored before the rules are read, not rewritten**: a stored name that the parser would refuse still shows and still reconnects. Room-core normalises on read (`project`, the reclaim by name), so no migration runs and storage changes only when the room saves for another reason.

## The phone's fixes

Row `v9-room-phone-fixes` (note 4, the phone points), 2026-12-09.

- **Reveal and Reset** stand as one block in the middle of the felt under a finger: each button is its own 44 px target (was 28 px with a 16 px gap that only kept their hit areas apart), and the gap is 4 px. Interface case `apps/room/test/ui/phone.ui.ts`, at 360 by 640 with touch.
- **The panels** are in the dock's "..." menu: People, Result, Topics and Insights, each opening the Room sheet at its segment (`phone-segment`), above Settings.
- **No CSV import** where the pointer is coarse and the room is narrow (the pasted list stays); a desktop, and a tablet with the rail, keep it. The empty-queue line drops "drop a CSV export" there.
- **The bottom bar** was walked at 360, 390 and 430 px, upright, in English, German, French and the pseudo-locale, voting, counting down and revealed. One spacing fault showed: the bar's edge was 12 px and its gaps 16 px. Both are 12 px now. The hand's rhythm (reactions, cards, bar) was even at 360 and 390; at 430 the hand sits a little low in a dock that does not grow, which is the table's layout and not the bar's, so it stays.

### Names under the cards: not built

Measured with a throwaway script run by `make e2e-polish POLISH=full` against the arena scenario `30-voting` (24 plates and 6 spectators), upright with touch, the plates' and the cards' boxes read from the page, then each name laid out centred under its card on one 14 px line:

|Container|Card|Plate (name on the rail)|Names wider than their card|Names cut on their plate|Name under its card, at its own width|Same, cut to the card's width|
|-|-|-|-|-|-|-|
|360 by 640|15 by 21 px|26 to 52 px|24 of 24 (names are 18 to 100 px)|3|2 name pairs overlap, 15 names lie on another seat's card, 3 leave the felt|11 names lie on another seat's card, 3 leave the felt|
|430 by 932|24 by 34 px|28 to 58 px|20 of 24|1|8 names lie on another seat's card|7 names lie on another seat's card|

A card at 30 seats is 15 px wide at 360 and 24 px at 430, and a name is 18 px or more, most of them 25 px and above. Under the cards the names overlap their neighbours' cards in the crowd's rows and fall off the felt at the edges, and cutting them to the card's width leaves two or three letters. The plates on the rail keep the names readable because they sit outside the cards' ring. **Decision: leave the names on the plates.** Revert: none needed, nothing was built.

## Result view

Row `v9-room-result-responsive` (note 13, "the result view only looks good on a desktop"; Issue 6079), 2026-12-09. Shot in the interface harness (`apps/room/test/ui/result.ui.ts`, `make ui-shots STATES=result--`) at 360 by 640, 390 by 844, 768 by 1024, 1024 by 768, 1180 by 820 and 1280 by 800, light and dark, for 2 voters (two cards), 9 voters (seven, four cards), 30 voters (24 on one card, and a split over seven) and a decided round. Every PNG was read; `basalt-design-reviewer` read 28 of them and could only advise: the harness writes no `metrics.json`, which its rubric scores as a P0, so there is no score. At 768 to 1180 the room is still the narrow layout (the table above the card), whose thresholds belong to row `v9-room-tablet-layout`; the card is judged there as it stands.

|Size|Voters|Defect|Fixed by or left|
|-|-|-|-|
|360 by 640|2 to 30|The sheet opened at a third (213 px). Its head (88 px) and next step (49 px) left 76 px: one row, cut through, with no average|Fixed by Issue 6079: the result rests at half where a third is under 250 px (`shell/rests.ts`); `rests.test.ts`, `result--*--360x640`|
|360 by 640, 390 by 844|2 to 30|The card never said the average or the decision; the felt above it is covered at half|Fixed by Issue 6079: `result-summary` leads the card in the sheet; `result-card.test.tsx`, `result.ui.ts` at both sizes|
|360 by 640, 390 by 844|24 on one card|The row is eight lines, and its card and count stood in the middle of it, below what the sheet shows|Fixed by Issue 6079: the card's cell stays at its row's head; `result--30-unanimous-reveal--360x640`|
|1280 by 800|24 on one card|The last name ran to the edge of the card|Fixed by Issue 6079: the names keep 8 px; the names' inset check at every size from 700 px|
|390 by 844|2 to 30|The third shows the summary and two to three rows|None: enough to read the answer, and the sheet drags to half and full|
|768 by 1024|2 to 30|The card is the 118 px frame under the table: 2.7 rows of 9, 3 of 30, no chart, the rest scrolls inside it|Left: the strip's height is the table's layout (`layoutOf`, the thresholds of row `v9-room-tablet-layout`, Issue 6082); the round bar under it says the tallies again|
|1024 by 768, 1180 by 820|2 to 30|The same frame in a box 920 to 1080 px wide: the content stands in its left 250 px|Left: Issue 6082 gives these sizes the card beside the felt|
|1280 by 800|30 voters, 7 cards|The Spectators card under the result is below the column's fold, which scrolls|Left: the column is a scroll area in a 640 px box; nothing is cut off, and the card reaches its names by a scroll|
|1280 by 800|any|The chart's quiet bars are 1.9 to 1 against the inset (light and dark), the reviewer's estimate|Left: the owner's quiet grey (docs/v9/evidence/table-pick.md); the counts stand in the rows|
|360 to 1280|a Chinese name|A name of CJK characters breaks inside itself at a line's end (`王` over `小明`)|Left: a name is not a node in the table's cell, only a joined string; a node per name is a change to the cell and to its sort text|
|every size, dark|2 to 30|No contrast, clipped text or overflow finding beyond the above; axe and the overflow check are green on all 60 cases|None|

**Decided:** The result rests at half on a screen under 750 px high, not at a third: a third held one cut row. Revert: `THIRD_PX` of `shell/rests.ts` to 0.
**Decided:** The lead line is in the sheet only, not under the table of a tablet, where the felt says the average and the frame has 118 px. Revert: `summary` in `Alone` (`table.tsx`) to `false`.
**Decided:** the estimate of a line of names is 34 letters (was 42), so a longer list does not clip once its names keep off the edge. Revert: `LINE` in `voters.tsx`.

## Toasts and sounds

Row `v9-room-toasts-sounds` (note 10, "no toasts if someone leaves or joins, and no sounds at all, something we had in the old version"; Issue 6083), 2026-12-09. v1 is `origin/v1` at `d36761cf`.

### What v1 did

|Cue|v1|File and line|
|-|-|-|
|Sound default|**On**: `isPlaySound` is read from localStorage and falls back to `true`|`apps/web/src/store/local-storage.store.ts:71`|
|Notices default|On: `isNotificationsEnabled`, the same shape|`apps/web/src/store/local-storage.store.ts:74`; checked in `notify` at `apps/web/src/utils/room.util.ts:463`|
|The switch|One "sound" switch in the sidebar settings|`apps/web/src/components/sidebar/sidebar-settings.tsx:193`|
|Unlock|A listener for `click`, `keydown`, `touchstart` and `touchend`, installed when the room mounts; nothing plays before the first one|`apps/web/src/utils/room.util.ts:301`, `room-wrapper.tsx:247`|
|`join`|Somebody else joined, with a toast "<name> joined"|`room.util.ts:569`|
|`leave`|Somebody left, with a toast "<name> left"; and the person's own removal|`room.util.ts:583`, `room.util.ts:689`|
|`success`|The cards flipped|`room.util.ts:519`|
|`tick`|A vote or a spectator switch changed|`room.util.ts:513`|
|Quiet time|The first 5 s after the connection: no join or leave toast or sound|`room.util.ts:557`|

### What v9 does, after this change

|Cue|v9|File and line|
|-|-|-|
|Sound default|**On** (was off until this change); a v1 device keeps its choice, only an `isPlaySound` of `false` is off|`packages/room-client/src/storage.ts:52`, `:252`|
|Notices default|On; the "Join and leave notices" switch|`packages/room-client/src/storage.ts:59`|
|Unlock|`pointerup`, `click` and `keydown` anywhere on the page create or resume the context; the settings say "Sound starts after your first tap."|`packages/table/src/feel.ts:15`, `:41`; `apps/room/src/features/settings/device-settings.tsx:63`|
|`joined`|A new seat; the sample `joined.wav`|`packages/room-core/src/notices.ts:143`|
|`left` (new)|A seat left, was removed or its hold ended; the `joined` sample at 0.7 playback rate, so no new file|`packages/room-core/src/notices.ts:144`, `packages/table/src/sounds.ts:17`|
|`placed`, `reveal`, `consensus`, `poke`|The own card landed, the cards turned, one estimate, a poke (v1's `tick` and `success`)|`packages/room-core/src/notices.ts` `cuesBetween`|
|Toasts|"<name> joined", "left" and "was removed", merged inside 2 s|`apps/room/src/features/presence/presence-notices.tsx`|
|Quiet time|5 s after the person's own welcome, for toasts and cues alike|`packages/room-core/src/notices.ts:11`, `apps/room/src/shell/table-stage.tsx:43`, `presence-notices.tsx:28`|

### Which cause explains which silence

Observed on the beta host (`/api/version` 068e1fd, before this change) with two isolated browser contexts, A watching and B joining, the audio calls counted in A by an init script on `AudioContext`:

|What the owner did not get|Cause|Evidence|
|-|-|-|
|Every sound|**The default.** `prefs.sound` was `false` on a new device, so the table never made an `AudioContext`: 0 contexts and 0 samples played in A after a tap, a join and a leave. A v1 device that never wrote `isPlaySound` was also adopted as off (`=== 'true'`)|A's `fpp:v9:prefs` read `"sound":false`|
|Every sound, even on a device with sound on (found on the beta host after the default changed)|**The compiled clock.** `useRoomClock(null)` returned `timers.now() + clockOffset`, which React Compiler cached on `[timers, clockOffset]`: the time of the table's first render, before the welcome. `now` stayed under `quietUntil` for good, so `cuesBetween` answered nothing; no `AudioContext` sample started and no file was fetched, with the context running and sound on. A countdown ticked it fresh, which hid it. Bun runs no compiler, so the unit tests passed. The hook is now `'use no memo'` (`apps/room/src/shell/use-room-clock.ts`) and `use-room-clock.test.ts` compiles it with the build's plugin|Beta 3961bf0: sound true (migrated from a stored `false`), context running, 0 samples started, 0 `.wav` requests|
|A sound with no tap (a person who only watches)|**The unlock.** A browser starts audio only after a gesture on the page. v1 had the same limit and the same events; v9 now says so in the settings|Taking the seat made no context either, because sound was off|
|A join toast|Not silent: B's join showed "Ben ist beigetreten" in A within the 100 ms of the poll, after the 5 s quiet time|Beta, 2026-12-09|
|A leave toast after B closed the tab|**The hold, by design.** A lost socket keeps the seat for 3 s (`graceMs`), shows it as reconnecting, and calls it gone after 120 s (`holdMs`, `packages/room-core/src/runtime/limits.ts:27`): the toast came 120 s after the close. v1 had no hold. A deliberate leave (Home or the Leave button) is final at once; reload, tab close and Back keep the hold (Issue 6072)|Beta: "Ben ist gegangen" at 120 s; the seat read "verbindet neu" before|
|A toast or a sound in the first 5 s|**The quiet time**, as in v1 (`room.util.ts:557`)|Unit tests of `noticesBetween` and `cuesBetween`|

**Decided:** A leave sounds as the `joined` sample at 0.7 playback rate, because the row's `not` rules out new samples. Revert: drop the `left` cue (`notices.ts`, `sounds.ts`).
**Decided:** The hold stays 120 s for a closed tab; the owner's notice for a leave comes at once only for a deliberate leave. Changing the hold is a product decision (it is the self-healing presence of `v9-presence-grace`). Revert: none, nothing changed.
**Decided:** A device that stored sound off at an older prefs schema reads as on, once, and is written at schema 5 (v1's own `isPlaySound` of `false` stays off): the old default of off cannot be told from a choice, and the owner's device holds exactly that. Revert: remove `moveSoundToNewDefault` and set `PREFS_SCHEMA` back to 4.
**Decided:** The clock hook opts out of the compiler with `'use no memo'`, not a state that ticks: a ticking state renders the whole table, and the quiet part of the hook exists to avoid that. Revert: remove the directive and the test (the quiet time is then never over).
