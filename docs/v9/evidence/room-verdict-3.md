# The room after the second verdict, for the owner's third verdict (row v9-room-verdict-3)

Issue 6085, the owner's gate. The Spec below is revision 1; the verdict and what became of each note are [at the end](#verdict).

## Build

1. This page: where to try the room, a walk through the thirteen rows and the applied gear, each with its shots at 1280 by 800, 360 by 640 and, for the tablet row, 768 by 1024, 1024 by 768 and 1180 by 820, walked live on the beta host; what the walk found; the maturity numbers re-measured with their commands; what only you can try; three open choices and the rail question.
2. After your verdict: each note that is one small change is made in the feature that owns it, every other note becomes a row in `docs/plan/v9/`, and the verdict is recorded here and on Issue 6085. No feature beyond your notes.

**I wait for your verdict.** No default applies; the launch plan (`v9-plan-launch`) and the rail's extraction (`v9-rail-upstream`, `v9-rail-adopt`) wait on it. No release is cut and none is planned: you release, after the landing pages and the other improvements (your note of 2026-12-09).

## Decided

- Judged: master `6987e00`, which the beta host serves (`curl -s https://next.free-planning-poker.com/api/version` answers `{"version":"6987e00","commit":"6987e00"}`; `git rev-parse origin/master` is `6987e004`).
- `make verify` exit 0 (production and the beta host healthy). `make e2e-beta E2E_BASE_URL=https://next.free-planning-poker.com` exit 0: 3 passed in 7.0 s (the `@smoke` journeys: locked room, home, three seats vote).
- The prepared room with history is filled over the public protocol (the socket of `e2e/suite/socket.ts`) after `POST /api/rooms` booked its name: 5 scripted seats, 12 topics decided over 17 rounds (five re-voted after a split), 5 topics still queued, one session; the seats have since left, so what is in it is its history.
- Seat counts: the walk held 2, 5, 9 and 30 socket seats beside one browser page on the beta host, one room each, so the 30-seat shots of this Spec are live, not the harness's fixtures.
- The shots and numbers are live: a Playwright script against the beta host (headless shell, 1280 by 800 and 360 by 640 with touch, and the tablet sizes), in no repository; every box is `getBoundingClientRect` and every page height `documentElement.scrollHeight`.
- What the walk found is reported and not fixed (the row's `not`): the choices below ask.

## Try it

- Beta host: <https://next.free-planning-poker.com>
- Prepared room, with history: <https://next.free-planning-poker.com/room/room-verdict-3> (take any name; Insights and Topics are in the rail, the Summary in Topics)

## What the walk found

1. **With a panel open at 1280 by 800 the round bar's lower edge falls below the window.** The bar's bottom is 66 px out after a reveal (five seats or more) and 98 px out after a decision (the table is 640 px high with the panel, 531 without), and the Poke row after 20 s is below it. With no panel open the bar fits in every state. Row `v9-room-wide-bar` held its case with a closed panel. Point 2.
2. **The tablet's leftovers.** At 768 by 1024 the result is still the short frame under the felt with its third row cut; at 1024 by 768 the page scrolls 16 px after the reveal. Point 3.
3. **After the reveal the same buttons and facts stand twice** (open choice 1). Point 2.
4. **Every number of the maturity table moved the wrong way**, because the suites grew; one end-to-end journey (`restart.e2e.ts`) failed once on the mini in the first run of `E2E_MODE=image make e2e` ("expected revealed, received voting" for 10 s) and passed in the second; CI is green on this head and on every finished CI run before it. Not diagnosed here. Numbers.

## The walk

Each shot is the beta host at the head above. A phone shot is 360 by 640, a tablet shot is named by its size.

### 1. Gear everywhere (note 6, applied in Issue 5847, #610)

The settings button is the gear in the rail and on the connection screens' bar, not the sliders.

![The gear active in the rail, Settings open at 1280](https://img.jkrumm.com/misc/dkue1ajq23u2dti2.png)

![The kicked screen at 1280: the bar's settings button is the gear](https://img.jkrumm.com/misc/czsrd652mhntdoag.png)

Walked live: the rail's fourth icon is the gear on every shot below; the status screen's bar button is the gear (shot above). **Met.**

### 2. The round bar on a wide screen (note 1, row v9-room-wide-bar, Issue 6084, #627)

The bar is compact (736 px, centred with a maximum width) and the table takes the height it gave back. The row's line: at 1280 by 800 every control of the round stands inside the window with no scroll.

![Voting at 1280 by 800, nine seats, no panel open](https://img.jkrumm.com/misc/refnfybyldqxhlaq.png)

![Revealed: Vote again, Decide and Next topic under the felt, the same two buttons and a tally in the bar](https://img.jkrumm.com/misc/ylecy97890iwna2y.png)

![Decided: the bar grows by a Final value line](https://img.jkrumm.com/misc/y5h94qbx5fr091zz.png)

![1920 by 1080, decided: the bar stays 736 px wide and centred beside the rail, the table is 811 px high](https://img.jkrumm.com/misc/ybgjwjk51yqrg2tm.png)

Measured live (`getBoundingClientRect` and `documentElement.scrollHeight` on the beta host, window 1280 by 800, one viewer and 1, 4, 8 and 29 socket seats; the script is in no repository):

|Seats|Panel|Voting: bar bottom, page height|Revealed|Decided|
|-|-|-|-|-|
|2|closed|688, 800|789, 821|789, 821|
|5, 9, 30|closed|688, 800|757, 800|789, 821|
|5 to 30|People open|797, 829|866, 898|898, 930|
|2|People open|797, 829|898, 930|898, 930|

With no panel the bar stays in the window in every state; only the Final value line adds 21 px of page height under it. **With the People panel open the table is 640 px high, not 531, and the bar's bottom edge falls 66 px (revealed, five seats or more) and 98 px (decided) below the window**, so its Vote again, Next topic and final-value chips are cut or need a scroll:

![Nine seats revealed, People panel open at 1280 by 800: the bar's lower line is below the window](https://img.jkrumm.com/misc/p7qzkdvsw6pnft03.png)

The same happens without a decision when somebody is still thinking after 20 s: the "who is still thinking" line with its Poke buttons adds 32 px (bar bottom 829):

![Three seats, 40 s into the round, People panel open: the Poke row is below the window](https://img.jkrumm.com/misc/ct2cljl72jzcj4h5.png)

The harness case that the row names holds a closed panel. Not met with a panel open; met without one, apart from the 21 px under a Final value. Finding 1.

### 3. A tablet keeps the wide table (note 14, row v9-room-tablet-layout, Issue 6082, #625)

Walked at 768 by 1024, 1024 by 768 and 1180 by 820 (emulated viewports; a real iPad is yours to try), nine seats, voting and revealed.

|Size|`data-layout`|Result|Table|Bar|Page scroll|
|-|-|-|-|-|-|
|768 by 1024|regular|under the felt, in a short frame (118 px, by the second Spec)|680 by 755|648 wide, y 848 to 981|none|
|1024 by 768|regular|beside the felt, 340 by 160 at x 612|580 by 360|736 wide, bottom 752 revealed|16 px after the reveal|
|1180 by 820|wide|beside the felt, 340 by 160 at x 768|736 by 360|736 wide, bottom 752|none|

![768 by 1024 voting](https://img.jkrumm.com/misc/3k6oycwa0kp73m47.png)

![768 by 1024 revealed: the result is the frame under the felt; its third row is cut](https://img.jkrumm.com/misc/4kogjvq0t255y316.png)

![1024 by 768 voting](https://img.jkrumm.com/misc/hfy29d0wdbaxl6wq.png)

![1024 by 768 revealed: the result beside the felt, the bar within reach under it](https://img.jkrumm.com/misc/duhwdndc1bp1vest.png)

![1180 by 820 voting](https://img.jkrumm.com/misc/kqqvzwdf1w0wzzk9.png)

![1180 by 820 revealed](https://img.jkrumm.com/misc/97l6nhq6psgz5hcl.png)

The row's line (result beside the felt at 1024 by 768, controls within one thumb's reach): **met**. Two things it left open and the walk shows: at 768 by 1024 the result is still the 118 px frame with a cut row (the second Spec's table named it "left"), and at 1024 by 768 the page scrolls 16 px after the reveal.

### 4. The kick confirmation (note 2, row v9-room-kick-dialog, Issue 6074, #613)

The question names the seat, says they can sit again with the link, starts on Cancel and has a danger Remove.

![At 1280: the removal question](https://img.jkrumm.com/misc/3pop5w0d1u8bs1ib.png)

![On the phone (360 by 640), from the People list](https://img.jkrumm.com/misc/guhap5h2ihnaxwbt.png)

Measured: focus starts on `kick-cancel`; Enter removed nobody (six seats before and after); the click on Remove took the seat off (six to five seats). **Met.**

### 5. The seat menu: emoji alone, and the phone drawer (note 3 and 4, row v9-room-seat-menu, Issue 6080, #620)

A plate of another player is the menu's trigger: a row of five emoji and Remove under it.

![At 1280: the plate of Dev opened](https://img.jkrumm.com/misc/0sq6t66pst55j3qq.png)

![On the phone: the same content as a drawer, no longer empty](https://img.jkrumm.com/misc/tfn13pkl9f9evqtz.png)

Measured: the six items are named "Throw 👍 at Dev" … "Remove Dev" for assistive technology and no visible text says "Throw … at" (0 matches). **Met.**

### 6. The phone (note 4, row v9-room-phone-fixes, Issue 6076, #617)

![Voting at 360 by 640: Reveal cards and Reset are one block in the felt's middle](https://img.jkrumm.com/misc/lk2vhzkt75lvvp78.png)

![The dock's menu: Reset the round, the four segments, Settings](https://img.jkrumm.com/misc/5x39aj51qlprfrqv.png)

![Topics opened from the menu, at its full rest: no CSV zone](https://img.jkrumm.com/misc/vejluq89f03uwhfc.png)

Measured on a touch context: Reveal (85 by 44 px) and Reset (47 by 44 px) stand 4 px apart in the felt; the menu lists `people, result, topics, insights`; `topic-csv` is absent. Names under the cards were measured at 30 seats and not built (the decision of the second Spec):

![30 seats voting on the phone](https://img.jkrumm.com/misc/yfm36fuoarhugb8r.png)

![30 seats revealed on the phone: the plates carry the names, the felt scrolls inside its box](https://img.jkrumm.com/misc/r8yfgt3s838vrbxr.png)

**Met.**

### 7. The rail: tips, the opening and Insights (note 5, row v9-room-rail-feel, Issue 6078, #619)

![The rail's own tip on hover: name, a line and its key (T), no native title](https://img.jkrumm.com/misc/5hcl9dnkye6thpiv.png)

Measured: no rail button carries a `title` attribute (0 of 4). Opening Settings from the rail, sampled once per frame (73 frames in 1.2 s): the table stops changing its width at 49 ms and the panel's title at 49 ms; the panel's own height at 58 ms; the panel's x position settles at 470 ms. The existing capture of the opening is `docs/v9/evidence/rail-opening-frames.jpg`.

Insights, on the prepared room (17 rounds in history, `data-phase=ready`), measured as the row's own interface test measures it (scroll region, title, bar), window 1280 by 800 and 1280 by 600, page scrolled to 0 and to its end:

|Window|Region's bottom|Title's top|Bar's bottom|Cards below the fold|
|-|-|-|-|-|
|1280 by 800|800|59|45|999 px|
|1280 by 600|600|59|45|1199 px|

![Insights at 1280 by 600: the region ends at the window, the title is under the bar](https://img.jkrumm.com/misc/tt2eljxfjyatl0s1.png)

![Topics of the prepared room: the queue with its final values; Summary is in this panel](https://img.jkrumm.com/misc/oixlaeugr4x6hdxs.png)

The opening, five screenshots taken back to back after the click (95, 142, 190, 240 and 275 ms by the script's clock; three shown): at 95 ms the panel is far to the right with a loading skeleton, from 190 ms it holds its final line, and the table is still moving at 275 ms (its centre at 423 px, 412 at rest). The title never moves.

![At 95 ms](https://img.jkrumm.com/misc/iffl66njb3n1cxld.png)

![At 190 ms](https://img.jkrumm.com/misc/jfbmeyu02uyqe5se.png)

![At 275 ms](https://img.jkrumm.com/misc/daqauuhwbb5vk7a1.png)

**Met** on the beta host, with data. The page is 29 px taller than the window with the panel open: that is finding 1 (an open panel makes the table taller), not the panel's. Whether the opening still feels jumpy is yours to try.

### 8. Name rules (note 7, row v9-room-name-rules, Issue 6075, #614)

The table of v1's rules against v9's, with v1's file and line for each, is in [room-verdict-2.md, Name rules](room-verdict-2.md#name-rules). On the join form of the beta host, typed live:

|Typed|Field holds|Take a seat|Line under the field|
|-|-|-|-|
|`ab`|ab|enabled|none|
|`ann lee`|ann lee|enabled|none (the room shows it as `Ann lee`)|
|`O'Brien-Smith`|kept|enabled|none|
|`Zoë 李雷`|kept|enabled|none|
|`john<script>`|kept|disabled|Use letters, digits, spaces, apostrophes, hyphens and dots only.|
|40 letters|kept|disabled|Use at most 24 characters.|
|`  ..`|kept|disabled|Use letters, digits, spaces, apostrophes, hyphens and dots only.|
|`x` + a right-to-left override + `y`|kept|disabled|the same line|

![The form refusing john<script> with its reason](https://img.jkrumm.com/misc/up43q6gn21563oup.png)

The server side (a hello with such a name is closed with 1008) is a unit test of the row, not walked. **Met.** The capital is applied by the room, not the form (`ab` takes the seat as `Ab`).

### 9. Vibration on iOS (note 8, row v9-room-ios-haptics, Issue 6073, #611)

Researched, nothing built: iOS Safari has no Vibration API, and the one working tick (a finger on a rendered switch) cannot be driven from a server-confirmed card landing. The Vibration setting now says "Not on iPhone." in six languages. The sources and the verdict are in [room-verdict-2.md, iOS haptics](room-verdict-2.md#ios-haptics).

![Settings on the phone: Vibration with "Not on iPhone.", Reset to defaults](https://img.jkrumm.com/misc/u3tn2ag9hmxmwn3a.png)

The owner's idea left open there (a touch-bound tick on the card) is yours to rule in the choices below only if you want it; it is not one of the three. **Met as researched; you try it on an iPhone.**

### 10. Home leaves the seat (note 9, row v9-presence-home-leave, Issue 6072, #612)

Two browser contexts in one room. Bob pressed Home: Ana's People panel dropped his seat **137 ms** later (a "Bob left" toast followed) instead of showing "reconnecting". Bob returned and reloaded: Ana's page kept showing him as here for 3 s of polling (no flicker).

{{p4-home-left-A-1280|Ana's page after Bob pressed Home}}

{{p4-reload-A-1280|Ana's page while Bob reloads: his seat stays}}

**Met.**

### 11. Toasts and sounds (note 10, row v9-room-toasts-sounds, Issue 6083, #624 and #626)

v1's cues and defaults against v9's, with files and lines, are in [room-verdict-2.md, Toasts and sounds](room-verdict-2.md#toasts-and-sounds). Sound now starts on, as in v1; a leave sounds; a device that stored the old default of off reads on once.

!["Bob joined" 856 ms after his page was live (after the 5 s quiet time)](https://img.jkrumm.com/misc/z66dmcxy4bz951jj.png)

!["Bob left"](https://img.jkrumm.com/misc/e33f714yjl58j6ai.png)

![The device settings: Sound on by default, "Sound starts after your first tap"](https://img.jkrumm.com/misc/9upr5kjwzmmuipir.png)

Measured: the join toast appeared 856 ms after the second context's room was live; the leave toast followed the Home press (point 10); the Sound switch reads `aria-checked=true` on a fresh device. That a sound is **audible** on your speakers is yours to try. **Met.**

### 12. A poke moves nothing (note 11, row v9-room-poke-steady, Issue 6077, #615)

![A poke received: "Cara is waiting for your card" and the pointing hand](https://img.jkrumm.com/misc/pjolsjt2otee0pm6.png)

Measured with a `layout-shift` observer and the boxes of table, round bar and deck on the beta host and in the polish suite (`make e2e-polish POLISH=full E2E_ARGS='--grep maturity'`, 1280 and 360): received, shift 0 and the boxes unmoved; sent, shift 0 and unmoved. **Met.**

A poke sent, the Poke button of the "still thinking" line clicked from the page without scrolling it: layout shift 0, table (1192 by 531 at y 61) and bar (y 624 to 720) at the same boxes before and after.

### 13. Settings that say what they do (note 12, row v9-room-settings-honest, Issue 6081, #622)

![Settings at 1280: no View switch](https://img.jkrumm.com/misc/dkue1ajq23u2dti2.png)

![The footer: Reset to defaults](https://img.jkrumm.com/misc/cwoc3tdd8wu8be56.png)

![On the phone](https://img.jkrumm.com/misc/u3tn2ag9hmxmwn3a.png)

Measured: no control with "view" in its id in the sheet (0); the deck shows "Applies from the next round."; Reset to defaults is present at 1280 and 360. **Met.**

### 14. The result view off a desktop (note 13, row v9-room-result-responsive, Issue 6079, #621)

The table of defects, with what was fixed and what was left, is in [room-verdict-2.md, Result view](room-verdict-2.md#result-view). Walked live:

![The phone's sheet opens at half with the average first](https://img.jkrumm.com/misc/sfef7cze3td6n1wy.png)

![30 voters on the phone](https://img.jkrumm.com/misc/zi3iun1w1qodti6p.png)

![30 voters at 1280: the result column beside the felt](https://img.jkrumm.com/misc/i0as4fa6fonorst9.png)

![The result expanded: 640 px wide, over the felt's right side (the second Spec's point 3)](https://img.jkrumm.com/misc/pb253x60iocot7pt.png)

**Met** as far as the row went; the cut third row at 768 by 1024 (point 3) is the one it left.

## Numbers

Re-measured on 2026-12-09 on master `6987e00` (the head of this Spec, with only this file added), on the mini (M2 Pro, Docker VM with 4 CPUs), one measurement at a time, with other leads' work running on it (1-minute load average 4 to 7), Bun 1.4.5 (`package.json` pins 1.4.4). Targets: yours of 2026-12-08, as in [room-maturity.md](room-maturity.md). A miss is reported, not fixed.

|Line|Target|Measured now|Was (second Spec)|Command|Verdict|
|-|-|-|-|-|-|
|`check-fast`|30 s|65.4, 54.7, 54.4 s (the first run overlapped this walk's screenshot uploads; load average 4.7 at its start)|43.9 to 44.6 s|`factory slot run --name "free-planning-poker check-fast" -- env FACTORY_JUNIT_DIR=<dir> make check-fast-steps`, three times, exit 0 each|**not met**|
|Unit step|15 s|38.3, 35.8, 32.0 s (1610 tests, 154 files)|25.6 to 26.9 s (1446 tests, 144 files)|the `Ran ...` line of those runs|**not met**|
|Slowest test file|3 s|`packages/table/src/table.test.tsx` 5.44, 4.93, 4.21 s|3.0 to 3.2 s|`<dir>/unit.xml` of those runs read with `parseJunit` of `scripts/unit-times.ts`|**not met**|
|Simulator, per seed|at most 50 ms|12.8 ms (1000 seeds in 10.6 s); 15.7 ms in the 200-seed gate|13.0 ms|`bun run sim --seeds 1000`; `bun run sim --seeds 200 --max-ms-per-seed 50` exit 0|met|
|Room seeds in `check-fast`|50|50|50|`SEEDS` in `packages/room-core/test/sim.test.ts`|met|
|Client seeds per run|100|100 seeds, 7 tests in 0.62 s|100|`bun test packages/room-client/test/sim.test.ts`|met|
|Property runs|1000|1000|1000|`RUNS` in `packages/room-core/test/properties.test.ts`|met|
|Server tier|20 s|9.2, 13.9, 8.0 s (97 tests)|9.2 to 12.9 s (95 tests)|`factory slot run -- make test-server`, three times|met|
|Interface cases|about 280|347|289|`make ui-test`: "347 passed"|above the target|
|Interface time|150 s|CI jobs 161 and 157 s (run 48351558145); 531 s (8.7 min) on the mini, container peak 903 MiB|CI 144 and 117 s; 446 s on the mini|`gh run view 48351558145 --json jobs`; `make ui-test`|**not met**, in CI and on the mini|
|End-to-end journeys|at most 12, one job|12, one job|12|`bun e2e/suite/cap.ts` (a step of `check-fast`); the 12 results of `make e2e`|met|
|End-to-end time|90 s|CI job 93 s (the same run); on the mini the first run failed one journey after 68.9 s, the second passed 12 in 1.0 min|CI 88 s; 52 s on the mini|`gh run view 48351558145 --json jobs`; `E2E_MODE=image make e2e`, twice|**not met** in CI, by 3 s|
|CI runner minutes per pull request|a baseline, 27 min with every lane|26.3 min (1580 s over 11 jobs)|26.2 min|`gh run view 48351558145 --json jobs`|below the baseline|
|Presence flicker on a reload|0|0 changes on the other page, 0 on the own seat|0|`make e2e-polish POLISH=full E2E_ARGS='--grep maturity'`|met|
|Layout shift on a reconnect|0|`table` and `deck` moved 0 px; layout shift 0.00066 (the bar's right group widens 196 to 251 px)|0.00066|the same|**not met**|
|A poke received or sent moves nothing|0|shift 0 and 0 px, at 1280 and at 360, both ways|new line (row v9-room-poke-steady)|the same|met|
|Own card across two tabs|the same card|the same card, both ways|the same card|the same|met|

New in this Issue:

|What|Result|Command|
|-|-|-|
|The beta host serves the head of master|`6987e00` = `6987e004`|`curl -s https://next.free-planning-poker.com/api/version`; `git rev-parse origin/master`|
|Probes|exit 0|`make verify`|
|Smoke tests on the beta host|3 passed, 7.0 s|`make e2e-beta E2E_BASE_URL=https://next.free-planning-poker.com`|
|Reconnect shift, flicker, pokes, two tabs|4 passed, 1 failed (the reconnect shift, 0.00066)|`make e2e-polish POLISH=full E2E_ARGS='--grep maturity'`|

## Only you can try

1. **A locked room's link in Teams and Outlook** (asked a third time; no result was ever reported). Open <https://next.free-planning-poker.com/room/new>, lock the room in Settings with a generated password, press Invite. Paste the link into a Teams message and an Outlook mail, send both, and open each from there on a device or private window that has not been in the room. Good: you are seated with no question. Bad: it asks for the password, which means the part after `#` was lost.
2. **A round with real colleagues**, three or more, with sound on: that the join and leave cues are audible, and that a toast does not annoy.
3. **The room on your phone** and **on an iPhone**: join, vote, reveal with one thumb; the Vibration switch should say "Not on iPhone."; an Android phone ticks when your card lands.
4. **A real tablet in landscape** (an iPad at 1024 by 768 or 1180 by 820): the walk emulated the sizes.
5. **A reload in the middle of a round**, and a second tab of your seat.
6. **The rail's opening, felt**: whether it is still jumpy.

## Open choices

**1. The same facts stand twice or thrice** (asked in both earlier Specs; no answer, no row). After the reveal the room shows *Vote again* and *Next topic* twice (under the felt and in the round bar), the decide cards twice (under the felt, and as chips in the bar), a plain tally ("3: 1 vote, 5: 6 votes") beside the Result card's own rows, the average on the felt and in the card, and "Decided: 5" on the felt, in the card and as "Final value 5" in the bar; before the reveal the Votes card lists card backs. The shots under point 2 show all of it.
- A: each once: drop the tally and the chips row under the round bar, the Votes card before the reveal, and the average on the felt (the result card keeps it). **Recommended**: your rule for the table was "value once", and it gives the bar its height back (finding 1).
- B: drop only the tally and the chips row.

**2. The missed targets, now six.** Every number moved the wrong way since the second Spec, because the suites grew (unit tests 1446 to 1610, interface cases 289 to 347): check-fast 54 to 65 s against 30, unit step 32 to 38 s against 15, slowest file 4.2 to 5.4 s against 3, interface job 157 and 161 s in CI against 150, end-to-end job 93 s against 90, and the layout shift of 0.00066 on a reconnect (the status word widens the bar's right group by 55 px).
- A: one row for the layout shift (reserve the group's width), and replace the fixed speed targets by a rule that reads the suite's size. **Recommended**: the shift is the only miss a person sees.
- B: one row per miss.

**3. The room does not fit the window it was fitted to (finding 1).** With a panel open at 1280 by 800 the round bar's lower edge is 66 px (revealed) to 98 px (decided) below the window, and the Poke row after 20 s is below it too.
- A: one row, `v9-room-fit-window`: the bar fits 1280 by 800 in every state, panel open or not, with a case that opens a panel and decides. **Recommended**: you asked for the full height in note 1, and the row's own case holds one of the states.
- B: leave it; the harness cases hold the closed panel.

**The rail** (People, Topics, Insights, Settings; push from 1280 px, float below; backslash, Esc, `?panel=`): accepted for extraction into basalt-ui as PanelRail? Answer **yes**, **yes after named notes**, or **no**. Recommendation: **yes**. The feel notes of the second verdict are met on the live room (the gear, tips without a native title, Insights inside the window, the opening); what the walk found with a panel open is the room's layout (choice 3), as the second Spec said of the table's width.

## Verdict

2026-12-10, the owner, relayed by the orchestrator on his word, on revision 1 of this Spec: **changes**, eleven notes. His overall read: "It really shows throughout we are not achieving optimal rendering for every situation." The room has to be laid out deliberately for every viewport and state, not patched size by size.

![Note 1's screenshot: the iPad Mini in landscape, 1024 by 768, rail closed](room-verdict-3-note-1.png)

The screenshot shows the table kept small in the left half, the right half empty, the round bar as a wide card holding Reveal a second time, and the felt saying "2 von 5" while the bar says "2 von 4". The miscount already has row `v9-mat-felt-count` (Issue 6296).

|Note|What he said, short|What became of it|
|-|-|-|
|1|The iPad Mini in landscape wastes the space; the bottom bar looks horrible; make it flexible and mature|Row `v9-room-layout`|
|2|The Votes card during voting should also list who has not voted|Row `v9-room-votes-waiting`|
|3|On phones drop the felt's voter count: the cards overlap it|**Applied** in this change: a phone's felt says the count to a screen reader only, the strip above the table shows it (`packages/table/src/table.tsx`; test `table.test.tsx`)|
|4|Switching to spectator was hard|Row `v9-room-spectator-switch`|
|5|The phone's bottom bar and spacings|Row `v9-room-layout`|
|6|The desktop's round bar could move, for example above the Votes card|Row `v9-room-layout`, which decides the place|
|7|Sounds are a bit loud; very subtle cues that others voted or that the cards can be turned|Loudness **applied** in this change: every sample at half level (`packages/table/src/sounds.ts`; test `feel.test.tsx`). The cues: row `v9-room-quiet-cues`|
|8|Suggesting 8 was right, but any other value must be easy to pick|Row `v9-room-value-once`, which also drops the value chips in the bar|
|9|The phone's results drawer was hard to find; maybe a Results button under Decide|Row `v9-room-phone-results`|
|10|Opening and closing the side panel still makes the Result and Votes cards jump|Row `v9-room-layout`|
|11|Insights and Settings may overwhelm|Row `v9-room-panels-plain`|

The open choices and the rail, as the orchestrator read them from his notes:

|Question|Reading|
|-|-|
|1, facts twice|B (drop the tally and the value chips), plus note 2; the second Reveal in the bar goes too ("value once"). Row `v9-room-value-once`|
|2, missed targets|Not answered: the recommended A. Row `v9-room-status-width`|
|3, fit the window|Yes, and broader: one layout row over viewports, round states and the panel, with a harness case per cell. Row `v9-room-layout`|
|The rail|Not answered directly: **yes after named notes: note 10**. `v9-rail-upstream` needs `v9-room-layout`. He may overrule this reading|

### Revision 2

2026-12-10, the owner on revision 2 (what became of each note, and the readings above, the rail's included): **looks good**, "YEES go on build the improvements". The readings stand.

A fourth gate, `v9-room-verdict-4`, waits for these rows and shows the viewport matrix's shots; `v9-plan-launch` waits for it. The applied changes land in the pull request named on Issue 6085.
