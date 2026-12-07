# The finished room, for the owner's verdict (row v9-room-verdict)

Issue 5578, the owner's gate. The Spec below is revision 1 as submitted on 2026-12-07; the verdict and what became of it are [at the end](#verdict).

## Build

1. This page: where to try the room, one session in ten steps, the numbers with their sources, what is not in 9.0.0, and what only you can try.
2. After your verdict: each note that is one small change is made in the feature that owns it, every other note becomes a row in `docs/plan.yaml`, and the verdict is recorded here and on Issue 5578. No new feature beyond your notes.

**I wait for your verdict.** No default applies, and the cutover's planning waits on it.

## Decided

- Judged: master `85de80d`, which the beta host serves (`GET /api/version`, 2026-12-07); `make verify` and the 3 smoke tests of `make e2e-beta` pass against it.
- The prepared room is filled over the public protocol, not written into the database: 12 topics in 14 rounds by 5 scripted seats, 4 topics still queued. All on one day, so the charts over time hold one session.
- The shots are the interface harness's fixtures at 1280 px (360 px for the join), not the prepared room: every state is exact and repeatable.

## Try it

- Beta host: <https://next.free-planning-poker.com>
- Prepared room, with history: <https://next.free-planning-poker.com/room/room-verdict> (take any name; Insights and Summary are beside the round bar)

## Open choices

**1. At 1280 by 800, Reveal, Vote again and Next topic are below the screen.** Enter and N work; the mouse needs a scroll.
- A: the table gets shorter on a short window, so the round's actions stay in view. **Recommended**: a laptop is the main case.
- B: the table keeps its 640 px and the actions move up beside the topic, above the table.

**2. The same facts stand two and three times.** Who voted: card backs, the Votes card, the meter. Average and decision: felt and result card. After a reveal the round bar also keeps a plain tally ("3: 1 vote") and a second row of final-value buttons, left there for the end-to-end suite (see the shot of step 7).
- A: each once: drop the Votes card before the reveal, the average on the felt, and the tally and button row under the round bar. **Recommended**: your rule for the table was "value once".
- B: drop only the tally and button row, keep the rest.

**3. The View switch in Settings (Automatic, Table, Grid) does nothing**: the picked table draws no grid.
- A: remove the switch for 9.0.0. **Recommended**: 4.7 % of v1's rounds had 10 to 16 voters, and the ring holds them.
- B: build the grid, as `UX.md` still describes.

## Only you can try

1. **A locked room's link in Teams and Outlook.** Open <https://next.free-planning-poker.com/room/new>, lock the room in Settings with a generated password, press Invite. Paste the link into a Teams message and into an Outlook mail, send both, and open each from there on a device or private window that has not been in the room. Good: you are seated with no question. Bad: it asks for the password, which means the part after `#` was lost. No documentation says what either does with it (`research/r22-invite-links-room-names.md`).
2. **A round with real colleagues**, three or more.
3. **The room on your phone**: join, vote, reveal with one thumb.

## One session in ten steps

**1. Create.** "Start planning" seats you; the empty table shows the invitation.

![Create](https://img.jkrumm.com/misc/spfpe4vk9382voax.png)

**2. Invite.** One button copies the link; a locked room also shows its password.

![Invite](https://img.jkrumm.com/misc/tsfn8ysmsdu560is.png)

**3. Join from a phone.** The link opens one name field.

![Join from a phone](https://img.jkrumm.com/misc/j7i6sci5cm7mcxc0.png)

**4. Paste topics.** One per line, or a tracker's CSV.

![Paste topics](https://img.jkrumm.com/misc/zjviv69lf5jl81q8.png)

**5. Vote.** Cards lie face down; the meter counts.

![Vote](https://img.jkrumm.com/misc/m1n3gxhi7osiicny.png)

**6. A split reveal.** The spread, and who played what.

![Split reveal](https://img.jkrumm.com/misc/rcl07l2inm8kdzym.png)

**7. Settle on the distribution.** The suggested cards under the table settle the topic.

![Settled](https://img.jkrumm.com/misc/vss82sbmppcuht5s.png)

**8. Vote again.** Same topic, cards cleared.

![Second vote](https://img.jkrumm.com/misc/t5rzq7pfmiwrln61.png)

**9. A unanimous round.** Decided by itself, with one burst of confetti that a still picture does not show: try it in the prepared room.

![Consensus](https://img.jkrumm.com/misc/ly0ko3s3bzjkoiif.png)

**10. Summary and export.** Per topic; copy as Markdown or export CSV.

![Summary](https://img.jkrumm.com/misc/g7oy8ivlj5b2dr3m.png)

## Numbers

Every budget and threshold is met: entry 146 kB of 180, reveal at 30 seats 16.7 ms per frame of 20, no serious or critical axe finding, 5,000 sockets at p99 8 ms, no acknowledged vote lost.

<details><summary>Each number with its source</summary>

|What|Result|Source|
|-|-|-|
|Room entry JavaScript|146,062 bytes gzip (budget 180,000)|`apps/room/scripts/budget.ts` line, CI run 47914404681 (`85de80d`), job `check`|
|Reveal at 30 seats, CPU slowed 4x|median frame 16.7 ms on the phone (worst 83.4) and at 1280 px (worst 116.7); limit 20 ms|`evidence/room-polish.md`, Numbers|
|The same on CI's runner|median 16.7 ms both (worst 150 and 166.7)|CI run 47914404681, job `polish`|
|Screens measured|960, 0 with sideways scroll, clipped text, or serious or critical axe findings|`evidence/room-polish.md`, Numbers|
|End to end, shipped image|36 passed, 1 skipped|CI run 47914404681, job `e2e-report`|
|Polish suite|20 passed|CI run 47914404681, job `polish`|
|Beta host smoke|3 passed|`make e2e-beta`, 2026-12-07, this Issue|
|5,000 sockets in 500 rooms|p99 command to fan-out 8 ms; 0 of 15,000 acknowledged votes missing|`evidence/load.md`, run 1|
|API replaced mid-round|0 votes missing; p99 4 ms outside the 20 s handoff, 5.3 s inside it|`evidence/load.md`, run 2|
|Load guard, last nightly|passed|nightly run 47828571738 (`dc66e49`), job `load`|

The load figures come from a 4-CPU virtual machine on the Mac mini, not from the VPS (`evidence/load.md`, How to read these numbers).

</details>

<details><summary>The prepared room's Insights, and two defects seen there</summary>

![Insights of the prepared room](https://img.jkrumm.com/misc/fzey15roj2cqpdo7.png)

With one session, "Rounds per session" cuts its one point off at the top, and the spread reads "1 positions". Both are filed (Issue 5571 holds them); neither needs your verdict.

</details>

<details><summary>Not in 9.0.0</summary>

From `UX.md`, Decks and facilitation, "Not at launch": webhooks (Slack, Teams, Zapier, Make, n8n); a route that fills a room's queue; a Jira app; a Teams tab, Zoom and Meet; further activities (confidence vote, dot voting, wheel); asynchronous rounds; the room as an installable app; the embedded room; languages beyond six; an AI seat; your silent observer seat.

Spanish, French, Simplified Chinese and Brazilian Portuguese are marked "beta" until a native speaker has read them (`apps/room/src/features/language/beta.ts`).

</details>

<details><summary>The other findings of taste from v9-room-polish (no change unless you note one)</summary>

Pictures in `evidence/room-polish.md`, For the verdict. Points 1, 2, 3 and 6 there are the choices above.

- 4: a long name is cut on its plate at 1280 px although the felt has room.
- 5: an empty band stands between the table and the Decide row.
- 7: on a phone the round's actions are one swipe below the hand.
- 8: a room name over two lines pushes the hand off a phone's screen.

</details>

## Verdict

2026-12-08, relayed by the orchestrator: **looks good**. The owner's notes on the room came out of the planning sitting `room-mature` of the same day, which `docs/plan/v9/plan.md` records as "changes", and he called this Spec outdated: he is waiting for the room's implementation to mature. His second look is `v9-room-verdict-2` (Issue 5847), after `v9-room-maturity-read`.

His notes were already rows when the verdict arrived, so this row applied none and filed none. Rows are in `docs/plan/v9/`, the shipped ones under `done/`.

|Note|Rows|
|-|-|
|Actions in the table's centre|`v9-room-centre`|
|No avatars|`v9-room-avatars-out`|
|The expanding result card|`v9-room-result-expand`|
|Join and leave notices|`v9-core-notices`, `v9-room-notices`|
|Keys by value|`v9-core-keys`, `v9-room-key-badges`|
|The icon rail|`v9-room-rail-model`, `v9-room-rail`|
|Rich tooltips|`v9-room-topbar`|
|The phone dock and the Room sheet|`v9-table-dock-part`, `v9-room-phone-dock`, `v9-room-phone-sheet`|
|Self-healing presence|`v9-presence-away`, `v9-presence-grace`|
|Keep-alive|`v9-client-keepalive`|
|Multi-tab|`v9-multitab`|
|A lean test suite|`v9-tests-*`|

What this page asked, against that:

- Choice 1, actions below the screen: answered by `v9-room-centre`.
- Choice 2, facts shown twice: no answer and no row. At `3dcb0c9` the tally and the final-value buttons are still under the round bar (`apps/room/src/features/round/table-result.tsx`).
- Choice 3, the View switch: no answer and no row. At `3dcb0c9` Settings still offers it (`apps/room/src/features/settings/device-settings.tsx`).
- The locked room's link in Teams and Outlook: no result was reported, so whether the part after `#` survives is still unknown.

The last three are noted on Issue 5847, to be asked again there.
