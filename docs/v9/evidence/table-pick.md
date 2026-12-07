# The table, picked (v9-table-pick)

## Verdict (2026-12-07)

The owner's verdict on this Spec is `looks_good`, and his Decision on the rail is **flat brown**. The spectators take the default: a card directly under the result.

| Taken | From |
|-|-|
| The table as a whole: the oval with the lit felt, the plain portrait cards and their back, names without pictures, the flip wave, the gathering on consensus, the animated reset, the result card (distribution chart, rows of value, count and names, orange outliers, blue suggestions, the average in the foot), Decide with the neighbouring candidates, the voting timer in the top strip, the reactions beside the hand | table-fable |
| Nothing | the round-1 entries, table-fable-chart, table-fable-dash |
| The room keeps the reference entry until row `v9-table-mount`: in the shell's box (about 840 x 430 px at 1280) the table fell back to its phone layout and failed the room's overflow check | this row's measurement |
| A flat brown rail; no "should talk" line; spectators under the result; on the phone a framed result, a three-part control row and a smaller hand; one smaller seat step for 26 to 30 players in a low box; the `kick` intent from a plate's menu | the owner's open points and this row |


## Build

1. `packages/table` becomes table-fable, whole, behind the existing contract: its table, cards, motion, result card, Decide group, timer strip and reactions, as the owner listed them.
2. His open points: a flat brown rail (no grain); no "should talk" line; on the phone, a framed scrolling result, a structured control row and a smaller hand; the spectator card right under the result; the 30-seat phone reveal's worst frame at 50 ms or less.
3. The contract gets the intent `{ type: 'kick', seat }` ("Remove Anna", from a seat plate's menu), plus the keyboard-walk state and the brief line it needs. A spectator gets every control except the hand.
4. The layout is a pure function with a property test (n = 2..30 seats, widths 360..1920 px: no seat overlaps another or leaves the box). Every scenario's end state has a component test, and the scorecard floor is a test.
5. `arena/entries/table` re-exports it (`make arena-score ENTRY=table`). `apps/room/src/table-entry.ts` switches to it, and the hand keeps `data-testid` deck and card and `data-card`, so `make e2e` passes unchanged. (Built, then reverted in this row: the room's interface tests failed in the shell's box, so row `v9-table-mount` does the switch.)

## Decided

- **The pick is the owner's, from his notes of 2026-12-07:** table-fable, whole.
- **Names only, no avatar picture on a seat.** This is his word, and it overrides the plan row's line "each seat draws its avatar". `@fpp/table/avatar` stays for the people rail and settings.
- **The ring holds from 2 to 30 seats.** The room's verdict lets the table decide where a grid takes over. `preferences.view` is accepted and ignored, so no grid is built here.
- **The top strip (topic, round, timer) stays in the table** as the round strip, under the room's one bar. v9-room-round builds on it.
- **The auto-reveal countdown is a quiet ring on the Reveal button**, as he asked.
- **The arena is on the beta host** at https://next.free-planning-poker.com/arena/ (PR #508). Its scorecards are local only.

## Open choices (answer with your verdict; where you don't, I take the default)

1. **Rail:** flat brown (default) or a very subtle gradient.
2. **Spectators on a wide box:** a card directly under the result (default), or a line in the top strip ("1 spectator"), as on the phone.

## Every entry, scored

All 12 entries exit 0 on `make arena-score` (2026-12-07): floor 8 of 8, no serious axe finding, identical across two runs, in step in compare mode. table-fable: 18.4 kB own, 505 kB with basalt-ui's charts; 30-seat phone reveal median 16.7 ms, worst 49.9 ms in this run.

<details><summary>Numbers per entry (frames median/worst in ms, CPU slowed 4x; "open" compares it with table-fable on the beta host)</summary>

| Entry | Floor | Own kB | Adds kB | Laptop 9 | Laptop 30 | Phone 30 | Axe | Compare |
|-|-|-|-|-|-|-|-|-|
| table-fable | 8/8 | 18.4 | 505 | 16.7/33.4 | 16.7/33.4 | 16.7/49.9 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=table-fable&vs=felt&scenario=9-split-reveal&container=laptop&theme=light) |
| table-fable-chart | 8/8 | 18.6 | 514 | 16.7/33.4 | 16.7/33.4 | 16.7/50 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=table-fable-chart&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| table-fable-dash | 8/8 | 18.4 | 336 | 16.7/16.8 | 16.7/50.1 | 16.7/50 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=table-fable-dash&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| felt | 8/8 | 10.1 | 11 | 16.7/16.8 | 16.7/33.3 | 16.7/16.8 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=felt&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| minimal | 8/8 | 3.0 | 4 | 16.7/16.8 | 16.7/16.8 | 16.7/16.8 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=minimal&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| paper | 8/8 | 3.6 | 4 | 16.7/16.8 | 16.7/16.8 | 16.7/16.8 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=paper&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| grid | 8/8 | 4.3 | 5 | 16.7/16.7 | 16.7/16.8 | 16.7/33.4 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=grid&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| phone-first | 8/8 | 4.9 | 6 | 16.7/16.8 | 16.7/16.8 | 16.7/16.8 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=phone-first&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| playful | 8/8 | 6.8 | 8 | 16.7/16.8 | 16.7/33.3 | 16.7/16.8 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=playful&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| conversation | 8/8 | 4.6 | 5 | 16.7/16.8 | 16.7/33.3 | 16.7/16.8 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=conversation&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| thirty-first | 8/8 | 7.9 | 9 | 16.7/16.8 | 16.7/16.8 | 16.7/33.4 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=thirty-first&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |
| reference | 8/8 | 3.2 | 5 | 16.7/16.8 | 16.7/16.8 | 16.7/16.8 | 0 | [open](https://next.free-planning-poker.com/arena/#entry=reference&vs=table-fable&scenario=9-split-reveal&container=laptop&theme=light) |

</details>

<details><summary>Per entry: direction and three shots (laptop light 9 seats, phone light 9 seats, laptop dark 30 seats; all split reveals)</summary>

**table-fable**: A quiet card table in a flat rail, and beside it the result as a data table: per card the votes, the share and the names

![table-fable, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/h7t9c7l705qnvmg0.png) ![table-fable, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/i02ioi0yuop3syju.png) ![table-fable, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/g8xvz7qf0oygv50p.png)

**table-fable-chart**: A quiet card table in a flat rail, and beside it the result as a distribution: the bar chart is the decision, with the names per bar

![table-fable-chart, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/vpw5nbnhfax8ceqz.png) ![table-fable-chart, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/ts2a79lbgnbdqm78.png) ![table-fable-chart, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/itg06tu1qt2pw18e.png)

**table-fable-dash**: A quiet card table in a flat rail, and beside it an insight panel: stat cards with small charts over a list of who voted what

![table-fable-dash, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/x6zqc6jnu6kcw795.png) ![table-fable-dash, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/iovkwsly3ocbe4ut.png) ![table-fable-dash, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/hsrmrxlmyvjmo534.png)

**felt**: A felt card table seen from above, cards dealt and turned

![felt, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/z41irg75avrn2441.png) ![felt, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/fdcia1rpk5wy9eyr.png) ![felt, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/bkxhz0ms762uvd5u.png)

**minimal**: An editorial score sheet—large vote values, quiet rules, and a reveal that lands without choreography.

![minimal, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/wrdthjfupfkrecy3.png) ![minimal, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/6m3kdruclm5tiyeo.png) ![minimal, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/s4hpfpa19qcjdn8w.png)

**paper**: Paper and ink: hand-drawn cards and handwritten-style marks on a ruled desk pad

![paper, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/huk9gmix2vtizx41.png) ![paper, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/4ope8yncq70e6j3n.png) ![paper, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/1xkzhynkqa70z73v.png)

**grid**: A strict grid, every seat a tile of the same size

![grid, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/kir78bvh20simpqm.png) ![grid, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/fg4pudvbt1v1k0uf.png) ![grid, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/oiuqam2w70936s6j.png)

**phone-first**: Built for a phone first, then grown to the wall screen

![phone-first, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/sz99kysr44mpv6ar.png) ![phone-first, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/ykafhnh04pyvvx4z.png) ![phone-first, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/xtz6zauec7nvq8mh.png)

**playful**: A toy-box table: bouncy candy-coloured cards and a reveal that ends on a punchline

![playful, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/r7rttq7ofqut4m0e.png) ![playful, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/7v9h76iilr0vb22p.png) ![playful, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/u5dhf6mun7j7j6gh.png)

**conversation**: A conversation: seats as a list of people, cards played like messages

![conversation, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/4cv803losk6gje35.png) ![conversation, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/d0vus2puxgldfung.png) ![conversation, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/e0url8nn1evop8w7.png)

**thirty-first**: Built for thirty seats first, then shrunk to two: every seat is a card on one board, and the reveal deals them into a histogram

![thirty-first, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/4t1ma87imnkvho5f.png) ![thirty-first, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/dpw5bnsn9btbwj6k.png) ![thirty-first, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/6zahxdqy9my1s93w.png)

**reference**: Plain boxes: the contract and the floor, and nothing else

![reference, laptop light, 9 seats, split reveal](https://img.jkrumm.com/misc/7915d8l1taoq0w27.png) ![reference, phone light, 9 seats, split reveal](https://img.jkrumm.com/misc/bb6iq0rhmexjgux4.png) ![reference, laptop dark, 30 seats, split reveal](https://img.jkrumm.com/misc/hjzrn9zn9qw7vovj.png)

</details>
