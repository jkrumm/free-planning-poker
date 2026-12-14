# The room after the third verdict, for the owner's fourth verdict (row v9-room-verdict-4)

Issue 6457, the owner's gate. The Spec below is revision 1; the verdict and what became of each note are [at the end](#verdict).

## Build

1. This page: where to try the room, the layout matrix walked live on the beta host, each note of your third verdict with its shot, the speed numbers re-measured, what only you can try, three open choices.
2. After your verdict: each note that is one small change is applied, every other note becomes a row in `docs/plan/v9/`, and the verdict is recorded here and on Issue 6457. Nothing beyond your notes.

**I wait for your verdict.** No default applies; the launch plan (`v9-plan-launch`) waits on it. No release is cut and none is planned: you release.

## Decided

- Judged: master `5d02981a`, which the beta host serves. `make verify` exits 0; the three `@smoke` journeys pass against it. (Master has since moved to `0d47c4cc`, three commits under `apps/site` and `docs/` that leave the room as it is.)
- Every shot and box is live on the beta host (2026-12-11, headless shell, nine seats, one browser beside eight socket seats), not the harness's fixtures.
- What the walk found is reported, not fixed (the row's `not`); the one plain defect is filed apart as issue_6722.

## Try it

- Beta host: <https://next.free-planning-poker.com>
- Prepared room with 12 decided topics over 17 rounds and 5 open ones: <https://next.free-planning-poker.com/room/room-verdict-4>

## What the walk found

The matrix holds: in all 51 cells the page does not scroll, no part overlaps another, and opening the People panel leaves the result or Votes card where it was. All eleven notes show on the live room. Left over:

1. **The invite link on an empty table is dark ink on the dark felt** (issue_6722, filed).
2. **The card jumps at the reveal**: the round's bar shrinks from 132 to 100 px, so the card under it moves up 32 px (every size from 700 px).
3. **An upright tablet wastes room**: the felt is 304 px wide at 768 by 1024 (356 at 820 by 1180), with 179 and 231 px empty under the hand.
4. **At 1280 an open panel reshapes the felt** from lying (816 px) to standing (416 px); the card stays.
5. **One speed rule is missed in CI**: the end-to-end job takes 109 to 125 s, the rule allows 96 s.

![The invite link on the felt](https://img.jkrumm.com/misc/m89djtw4fhh83zmj.png)

## The matrix

Ten viewports, three round states, the panel closed and open from 700 px.

<details><summary>360 by 640 (phone)</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|no rail|![voting at 360 by 640 (phone), panel closed](https://img.jkrumm.com/misc/zjkpirn9zfpk4buh.png)|![revealed at 360 by 640 (phone), panel closed](https://img.jkrumm.com/misc/r722pt2pwqnbqnqh.png)|![decided at 360 by 640 (phone), panel closed](https://img.jkrumm.com/misc/libhz2lkf8y4t4sb.png)|

</details>

<details><summary>390 by 844 (phone)</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|no rail|![voting at 390 by 844 (phone), panel closed](https://img.jkrumm.com/misc/fvi82ycyveyzpoaq.png)|![revealed at 390 by 844 (phone), panel closed](https://img.jkrumm.com/misc/4s06os812zhmun0s.png)|![decided at 390 by 844 (phone), panel closed](https://img.jkrumm.com/misc/w2q4plpqz7ejsx9c.png)|

</details>

<details><summary>844 by 390 (phone on its side)</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|no rail|![voting at 844 by 390 (phone on its side), panel closed](https://img.jkrumm.com/misc/qwj1grgzr1sqh524.png)|![revealed at 844 by 390 (phone on its side), panel closed](https://img.jkrumm.com/misc/kt40ggluzxxt9bw3.png)|![decided at 844 by 390 (phone on its side), panel closed](https://img.jkrumm.com/misc/kp0tugv3rjhnccu6.png)|

</details>

<details><summary>768 by 1024 (iPad Mini upright)</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|closed|![voting at 768 by 1024 (iPad Mini upright), panel closed](https://img.jkrumm.com/misc/jxaqgwplgamuvh2x.png)|![revealed at 768 by 1024 (iPad Mini upright), panel closed](https://img.jkrumm.com/misc/mij2kqmnsz5pz6jj.png)|![decided at 768 by 1024 (iPad Mini upright), panel closed](https://img.jkrumm.com/misc/6599hcmwd4ozpoc8.png)|
|open|![voting at 768 by 1024 (iPad Mini upright), panel open](https://img.jkrumm.com/misc/5ovx40jwzr1hk4mm.png)|![revealed at 768 by 1024 (iPad Mini upright), panel open](https://img.jkrumm.com/misc/xf8yikjt2mtooxe0.png)|![decided at 768 by 1024 (iPad Mini upright), panel open](https://img.jkrumm.com/misc/jbhj47szormvzvke.png)|

</details>

<details><summary>1024 by 768 (iPad Mini on its side)</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|closed|![voting at 1024 by 768 (iPad Mini on its side), panel closed](https://img.jkrumm.com/misc/kzoidcmguug842ii.png)|![revealed at 1024 by 768 (iPad Mini on its side), panel closed](https://img.jkrumm.com/misc/3pzwg51iwe68akc5.png)|![decided at 1024 by 768 (iPad Mini on its side), panel closed](https://img.jkrumm.com/misc/t0xic4d0tb3y39oy.png)|
|open|![voting at 1024 by 768 (iPad Mini on its side), panel open](https://img.jkrumm.com/misc/9i3o9gqicm009q18.png)|![revealed at 1024 by 768 (iPad Mini on its side), panel open](https://img.jkrumm.com/misc/f6hgvwas2i8xxqx3.png)|![decided at 1024 by 768 (iPad Mini on its side), panel open](https://img.jkrumm.com/misc/8lotu4dhntr61ik2.png)|

</details>

<details><summary>820 by 1180 (iPad upright)</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|closed|![voting at 820 by 1180 (iPad upright), panel closed](https://img.jkrumm.com/misc/a5obtwhcjgv8td4t.png)|![revealed at 820 by 1180 (iPad upright), panel closed](https://img.jkrumm.com/misc/13s97j8t6boqpixz.png)|![decided at 820 by 1180 (iPad upright), panel closed](https://img.jkrumm.com/misc/428zlcqiuhnt0cx3.png)|
|open|![voting at 820 by 1180 (iPad upright), panel open](https://img.jkrumm.com/misc/6mwovn45icw1eqr1.png)|![revealed at 820 by 1180 (iPad upright), panel open](https://img.jkrumm.com/misc/tlek8crqfvkrr68m.png)|![decided at 820 by 1180 (iPad upright), panel open](https://img.jkrumm.com/misc/ra3nt9eeot6r55oo.png)|

</details>

<details><summary>1180 by 820 (iPad on its side)</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|closed|![voting at 1180 by 820 (iPad on its side), panel closed](https://img.jkrumm.com/misc/b3uu76lnwlvqx4ha.png)|![revealed at 1180 by 820 (iPad on its side), panel closed](https://img.jkrumm.com/misc/9afv18igetfszx3w.png)|![decided at 1180 by 820 (iPad on its side), panel closed](https://img.jkrumm.com/misc/kjvlwxori2ugn3hd.png)|
|open|![voting at 1180 by 820 (iPad on its side), panel open](https://img.jkrumm.com/misc/6i5ht5e2lqib4zgg.png)|![revealed at 1180 by 820 (iPad on its side), panel open](https://img.jkrumm.com/misc/44k7665s6h7gwlok.png)|![decided at 1180 by 820 (iPad on its side), panel open](https://img.jkrumm.com/misc/2z5n2i8i4zcd97th.png)|

</details>

<details><summary>1280 by 800</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|closed|![voting at 1280 by 800, panel closed](https://img.jkrumm.com/misc/2jadx3db4p4tsfw2.png)|![revealed at 1280 by 800, panel closed](https://img.jkrumm.com/misc/eqhg0lahohiyvskm.png)|![decided at 1280 by 800, panel closed](https://img.jkrumm.com/misc/r7osi3fidy2c3ovg.png)|
|open|![voting at 1280 by 800, panel open](https://img.jkrumm.com/misc/a2dlz11e9x7gx0z4.png)|![revealed at 1280 by 800, panel open](https://img.jkrumm.com/misc/7rrvjla5zhzdvnth.png)|![decided at 1280 by 800, panel open](https://img.jkrumm.com/misc/d5doixoqrpodujzw.png)|

</details>

<details><summary>1440 by 900</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|closed|![voting at 1440 by 900, panel closed](https://img.jkrumm.com/misc/ahas1vo0yi9nlrbp.png)|![revealed at 1440 by 900, panel closed](https://img.jkrumm.com/misc/smeb2ji8rbgnoruq.png)|![decided at 1440 by 900, panel closed](https://img.jkrumm.com/misc/r062w94dhvlc6aig.png)|
|open|![voting at 1440 by 900, panel open](https://img.jkrumm.com/misc/nynigmt9j4wa50rl.png)|![revealed at 1440 by 900, panel open](https://img.jkrumm.com/misc/rat3dem7l5s8vwj2.png)|![decided at 1440 by 900, panel open](https://img.jkrumm.com/misc/3v7wr6aylyu5u376.png)|

</details>

<details><summary>1920 by 1080</summary>

|Panel|Voting|Revealed|Decided|
|-|-|-|-|
|closed|![voting at 1920 by 1080, panel closed](https://img.jkrumm.com/misc/5x2seiuiby5y15qi.png)|![revealed at 1920 by 1080, panel closed](https://img.jkrumm.com/misc/iqzcpa9fcor2c0pi.png)|![decided at 1920 by 1080, panel closed](https://img.jkrumm.com/misc/1w3y4cynxc52nnfa.png)|
|open|![voting at 1920 by 1080, panel open](https://img.jkrumm.com/misc/o18jzoa0yr773yph.png)|![revealed at 1920 by 1080, panel open](https://img.jkrumm.com/misc/jbv8c03qu0jovncm.png)|![decided at 1920 by 1080, panel open](https://img.jkrumm.com/misc/won4thaib5i0ksjx.png)|

</details>

## Your third verdict's notes

All eleven are in; the details hold each with its shot.

<details><summary>Note by note</summary>

|Note|What you said|What you see now|Row or change|
|-|-|-|-|
|1|The iPad Mini in landscape wastes the space|Felt beside a 360 px column with the round's bar and the result; the hand under the felt|v9-room-layout|
|2|List who has not voted|The Votes card (from 700 px) has a "Not voted yet" list|v9-room-votes-waiting|
|3|No voter count in a phone's felt|The count stands in the strip only|applied in Issue 6085|
|4|Switching to spectator was hard|A Spectate button beside the hand; Play in the hand's place|v9-room-spectator-switch|
|5|The phone's bottom bar and spacings|One 12 px step along bar, strip, dock and sheet|v9-room-layout|
|6|Move the round's bar|Above the result or Votes card|v9-room-layout|
|7|Quieter sounds, subtle cues|Samples at half level, a cue for another's vote and for "can be turned"; only you can hear it|applied; v9-room-quiet-cues|
|8|Any value must be easy to pick|"Other..." beside the two suggested values|v9-room-value-once|
|9|The phone's result was hard to find|A Results button under Decide|v9-room-phone-results|
|10|The panel makes the cards jump|Card at the same top, width and distance from the end in all 21 pairs|v9-room-layout|
|11|Insights and Settings overwhelm|Four figures and the often-used settings first, the rest folded|v9-room-panels-plain|

Note 1, 1024 by 768 revealed:

![Revealed at 1024 by 768](https://img.jkrumm.com/misc/3pzwg51iwe68akc5.png)

Notes 2 and 6 (the card with both lists under the round's bar), 1280 by 800:

![Voting at 1280 by 800](https://img.jkrumm.com/misc/2jadx3db4p4tsfw2.png)

Notes 3 and 5, the phone voting:

![Voting on a 360 px phone](https://img.jkrumm.com/misc/zjkpirn9zfpk4buh.png)

Note 4, spectator and back (1280 and phone):

![Spectator at 1280](https://img.jkrumm.com/misc/fuloglyr8x1oijfr.png)

![Spectator on the phone](https://img.jkrumm.com/misc/7agzz4los64ugjub.png)

![Player again](https://img.jkrumm.com/misc/8po2d51keugjh333.png)

Note 8, any other card:

![Other cards to decide on at 1280](https://img.jkrumm.com/misc/knsmuey7dyguua5h.png)

![Other cards on the phone](https://img.jkrumm.com/misc/wr8d7s2rplu66p0e.png)

Note 9, the phone's Results button and the sheet it opens:

![The Results button under Decide](https://img.jkrumm.com/misc/r722pt2pwqnbqnqh.png)

![The Result sheet](https://img.jkrumm.com/misc/gz9mdcuoqqzovi6i.png)

Note 11, Settings and Insights:

![Settings at 1280](https://img.jkrumm.com/misc/9we8b7fqs9dkulnx.png)

![Insights at 1280](https://img.jkrumm.com/misc/ya62m8lsxpatls8r.png)

![Settings on the phone](https://img.jkrumm.com/misc/0x4ip6qv7opv9lxo.png)

![Insights on the phone](https://img.jkrumm.com/misc/pljdhzs8drid98tv.png)

The Poke line after 25 s, panel open at 1280 by 800 (last round it fell below the window; now it fits):

![Not voted yet, with Poke buttons, inside the window](https://img.jkrumm.com/misc/crr45r2akk21s3d7.png)

</details>

## Numbers

Against the rules of `docs/development.md`, Budgets: met on layout shift, flicker, pokes, two tabs, simulator, server tier, interface job and check-fast; missed on the end-to-end job, and on the mini under load on the unit step and test files.

<details><summary>Each number with its command</summary>

Master `5d02981a`, on the mini (12 cores, 1-minute load average 15 to 28 from other leads' work) and in CI run 48664175805 of the same head.

|Line|Rule|Measured|Command or source|Verdict|
|-|-|-|-|-|
|check-fast|45 ms per unit test on the mini (77 s at 1718), 65 ms in CI|76.3, 56.8, 49.3 s (44, 33, 29 ms); CI 79.0 s (46 ms)|`factory slot run -- env FACTORY_JUNIT_DIR=<dir> make check-fast-steps`, three times, step times summed; CI job `check`|met|
|Unit step|25 ms per test|50.3, 42.7, 37.5 s for 1718 tests (29, 25, 22 ms)|the `Ran ...` line of those runs|met twice of three|
|Test file|40 ms per test, 3 s where more; × 3 in CI|over on the mini: 10, 4 and 2 files, slowest `phone.test.tsx` 5.3 s for 7 tests; none over in CI|`<dir>/unit.xml` read with `parseJunit` of `scripts/unit-times.ts`; CI job `check`|met in CI (the gate)|
|Simulator seed|50 ms at most|13.9 ms (1000 seeds), 18.3 ms (200)|`bun run sim --seeds 1000`; `bun run sim --seeds 200 --max-ms-per-seed 50`|met|
|Server tier|150 ms per test|13.5, 12.8, 9.0 s for 102 tests (132, 125, 88 ms)|`factory slot run -- env PG_BIN_DIR=<PostgreSQL 18> make test-server`, three times|met|
|Interface job|1 s per case|137 s for 202 cases (0.68 s), 179 s for 201 (0.89 s)|`gh run view 48664175805 --json jobs`, jobs `ui (1)`, `ui (2)`|met|
|Interface cases|about 280|403|the same run's "passed" lines|above the figure|
|End-to-end job|8 s per test (96 s for 12)|110 s (9.2 s); 109, 114, 125 s on the three runs before; the 12 tests themselves 53.5 s|`gh run view <id> --json jobs`, runs 48664175805, 48659462556, 48657122476, 48653927566|**not met**|
|Layout shift on a reconnect|0|0|`make e2e-polish POLISH=full E2E_ARGS='--grep maturity'`, 5 passed|met|
|Presence flicker on a reload|0|0|the same|met|
|A poke received or sent|moves nothing|0 shift, 0 px, at 1280 and 360|the same|met|
|Own card across two tabs|the same card|the same|the same|met|

|Probe|Result|Command|
|-|-|-|
|Beta host serves the head of master|`5d02981` = `5d02981a`|`curl -s https://next.free-planning-poker.com/api/version`; `git rev-parse origin/master`|
|Health probes|exit 0|`make verify`|
|Smoke journeys on the beta host|3 passed, 7.0 s|`make e2e-beta E2E_BASE_URL=https://next.free-planning-poker.com`|
|The matrix|no scroll, no overlap, no move on a panel toggle|a Playwright script against the beta host (in no repository): `getBoundingClientRect` of the same test ids as `apps/room/test/ui/layout.ui.ts`|

</details>

## Only you can try

1. Your iPad Mini in landscape (note 1) and your phone: I emulated the sizes.
2. Sounds and the two new cues: loud enough, subtle enough?
3. A round with real colleagues, and a locked room's link pasted into Teams and Outlook, opened on a fresh device (never yet reported).

## Open choices

**1. The card moving at the reveal.**
- A: the bar keeps one height in every state, so the card stands still. **Recommended**: it is note 10's complaint at another moment.
- B: leave it; the 32 px comes with the reveal's own change.

**2. The upright tablet.**
- A: on a stage taller than wide, the felt takes the full width, the hand under it, and the round's bar and card side by side under the hand. **Recommended**: the felt about doubles and the empty foot is used.
- B: keep felt and column side by side.

**3. A fifth gate.**
- A: none; your notes become rows and the launch plan starts once they land. **Recommended**: the layout now holds by a rule with a test per cell.
- B: one more gate after your notes' rows.

## Verdict

2026-12-14, the owner, on revision 1 of this Spec: **looks good**. His note, in short: "I'm pretty much happy with how this is, and we can kind of end this room improvement cycle. I think now we would only be in details." No release now; he comes back to Free Planning Poker later, looks at the remaining small pieces and the landing page, "and then maybe plan or think about how we're gonna release".

|Note|What became of it|
|-|-|
|The room is good; the room loops are finished|No fifth gate and no new room row (open choice 3: A). Nothing to apply in the room|
|No release now|`v9-plan-launch`, and with it the cutover runbook, is held by a date gate until 2027-03-01; a planning session removes the gate when he asks. Production stays v1|
|He comes back for the small pieces and the landing page|Left as they are, unruled: open choice 1 (the card moves 32 px at the reveal), open choice 2 (the upright tablet's felt) and the end-to-end job over its speed rule. Ask again when the next round is planned|

The invite link's contrast (finding 1) was fixed after the walk, in pull request #729 (issue_6722). At the verdict the beta host serves master `f3aecebb`; `make verify` exits 0 and the three `@smoke` journeys pass against it.
