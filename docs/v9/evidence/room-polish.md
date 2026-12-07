# The finished room, measured (row v9-room-polish)

The whole room was measured at once: every scenario of the table arena in the real shell, one thumb on a 360 by 640 phone, a round with the keyboard alone, axe, the entry's size and the reveal's frame times. The suite is `e2e/polish` and stays as a regression suite. Three findings broke the floor and are fixed here; what needs taste is listed at the end for the verdict (row `v9-room-verdict`) and nothing there is decided.

## How it is measured

Seat 0 is a browser page, every other seat a WebSocket (`e2e/suite/socket.ts`) that replays the arena's own script (`@fpp/table/scenarios`) as protocol commands against the built image, so each phase is exact. The room carries the script's name, "Team Alpha", which wraps to two lines beside the longer words for the connection. `bun run bots` plays at random and cannot hold a phase; the simulator runs no server. Two differences from the arena: reactions are not thrown, and the countdown is set to 10 s and started anew for every screen.

Every screen is held to: no sideways scroll, no clipped text (the overflow check of the interface tests, now `@fpp/test-kit/overflow`), every name of the people list wraps, and axe finds nothing serious or critical. The overflow check allows one cut: a name on a table plate whose whole name is the seat's accessible name and stands in the people list. The picked table draws a ring on a phone and no seat grid (`table-pick.md`), so the grid of names that must wrap is the people list; the plate cuts are counted below.

### The rule of one thumb

At 360 by 640, with the page as it opens:

1. The tap area of each card, of Invite, Reveal and its two answers, Vote again and Next topic is at least 44 by 44 CSS px, found by hit testing: basalt-ui's invisible hit area counts, a neighbour that covers it does not.
2. Every card of the hand is wholly on the screen without a scroll, its centre in the lower two thirds, for a room name that takes one or two lines of the bar (a longer one is point 8 of the verdict list).
3. Reveal and its confirmation, Vote again and Next topic come to rest in the lower two thirds with a scroll of at most one screen.
4. Invite stands in the header, as `UX.md` asks, and is held to rule 1 alone.

### What runs when

| When | Runs | Time |
|-|-|-|
| Every pull request in lane `app` (job `polish`) | 5 and 30 seats in all six phases at the three sizes, the other five languages on the phone while voting and at the split reveal; overlays in English and French, thumb in English, German and French; the keyboard round; frame times | 2.4 min on one worker on the mini |
| Nightly (job `polish` of `nightly.yml`) | 2, 5, 9, 16 and 30 seats in all phases, 3 sizes, light and dark, motion and reduced motion, the phone in all six languages; overlays and thumb in six | about 28 min on one worker |

The job runs beside the end-to-end shards, so their 6 minute budget is untouched. Locally: `make e2e-polish`, `POLISH=full` for the nightly matrix.

## Findings

| # | Finding | Before | After | Fixed in |
|-|-|-|-|-|
| 1 | The hand's second row was below the phone's screen | 4 of 9 cards ended at 661 to 688 px on a 640 px screen, at 5 and 30 seats in all six languages | all 9 on the screen in all six, in a room named "Team Alpha" | `packages/table/src/layout.ts`, `apps/room/src/shell/room-shell.tsx` |
| 2 | The room switcher's hit area covered the end of Invite's | a tap area 36 px wide, in all six languages | 44 px | `apps/room/src/shell/bar.tsx` |
| 3 | In German, Spanish and Portuguese Next topic wraps under Vote again and covered its lower edge | a tap area 36 px high | 44 px | `apps/room/src/features/round/round-bar.tsx` |

Finding 1, English and French, before and after:

![before, English](https://img.jkrumm.com/misc/hnlq7f3agxopagyu.png) ![after, English](https://img.jkrumm.com/misc/ub7zyfgntab2mzxj.png) ![before, French](https://img.jkrumm.com/misc/n55jbvumdedc2v5z.png) ![after, French](https://img.jkrumm.com/misc/xuicz5atu9ru5dm4.png)

Finding 2 is the bar in the same pictures (8 px more between Invite and the switcher, a tighter bar under a finger). Finding 3, before and after:

![before, German](https://img.jkrumm.com/misc/dq6d2w8xc7d56ufd.png) ![after, German](https://img.jkrumm.com/misc/kgu51h92x60piif8.png)

## Numbers

Run of record: `make e2e-polish POLISH=full`, native mode on the Mac mini, 2026-12-07, on this change.

| What | Measured | Limit |
|-|-|-|
| Screens of the scenarios | 960, with 0 findings (sideways scroll, clipped text, unwrapped name, serious or critical axe) | 0 |
| Screens on the 360 px phone in six languages | 720 of the scenarios and 54 overlays (invite, menu, four panels, settings, the reveal's confirmation, palette), 0 with sideways scroll or clipped text | 0 |
| Of those, with the allowed cut of a plate's name | 576 of 720 and 54 of 54 | allowed |
| Keyboard round (join, vote by digit, reveal and confirm, decide on the table, next topic, copy the invite link, settings) | passes, focus visible at each step | passes |
| Room entry JavaScript (`make build`, `scripts/budget.ts`) | 145,694 bytes gzip | 180,000 |
| Reveal at 30 seats, CPU slowed four times, phone | median frame 16.7 ms (worst 83.4, 117 frames in 2 s) | median 20 ms |
| The same at 1280 by 800 | median frame 16.7 ms (worst 116.7, 91 frames, 5 long tasks of 323 ms together) | median 20 ms |

38 tests passed in 20.6 min.

## For the verdict

All taken from 5 and 9 seats at 1280 by 800, except where the phone is named.

1. **Reveal, Vote again and Next topic are below the screen at 1280 by 800.** They start at y 801 on an 800 px screen, under the 640 px table (on 1920 by 1080 they are in view). Enter and N work without a scroll; the mouse needs one. Variants: a lower table on a short screen, or the round's actions beside the topic.

   ![5 seats, voting](https://img.jkrumm.com/misc/jqs0fwc6g0z3ekn6.png)

2. **Who voted is said three times before the reveal:** the card backs on the felt, the Votes card ("×3 Mara, Jonas, Luis") and the meter in the round bar (picture above).
3. **The average and the decision stand twice**, on the felt and in the result card.

   ![5 seats, split reveal](https://img.jkrumm.com/misc/5qxy100mhin6esiu.png) ![5 seats, settled](https://img.jkrumm.com/misc/jl9gn6d90cy6bp3f.png)

4. **A long name is cut on its plate** at 1280 px although the felt has room around it, and at 48 px on a phone.

   ![9 seats, voting](https://img.jkrumm.com/misc/7137pc6uo3shs0we.png)

5. **A band of empty space** stands between the table and the Decide row, and stays empty after a consensus.

   ![5 seats, consensus](https://img.jkrumm.com/misc/acdy0hdsv35ptba4.png) ![9 seats, split reveal](https://img.jkrumm.com/misc/kubsuijnne94itad.png)

6. **The View switch does nothing.** Settings offers Automatic, Table and Grid; the picked table draws no grid and ignores the choice. Remove the switch, or build the grid.

   ![the View switch in settings](https://img.jkrumm.com/misc/fko1s6jwu2i9yz24.png)

7. **On the phone the round's actions are one swipe below the hand** (the "after" pictures above). Pinning them to the foot of the screen would keep the fast path without a scroll and cover part of the table.

8. **A long room name pushes the hand off the phone.** The name wraps in the bar, which has 62 to 102 px for it beside five controls. Up to two lines the whole hand stays on the screen; "Platform and infrastructure" takes four in French and ends the second row at 691 px, a name of 60 characters up to 848 px. Variants: cut the name in the bar and show it whole in settings, or move the room switcher and the connection word off the phone's bar.

   ![a long name, French](https://img.jkrumm.com/misc/k6mouo8c80ypdrh1.png)
