# table-fable-chart: review notes

The second of three result panels on one table (round 4, 2026-12-05): the result as a distribution. The table code (`card.tsx`, `layout.ts`, `memory.ts`, `motion.ts`, `result.ts`, `table.tsx`, `voters.tsx`
and the two sheets) is the same bytes as `arena/entries/table-fable`; only `panel.tsx`, `index.tsx` and this file
differ. The table's own history is rounds 1 to 10 of `arena/entries/table-fable/NOTES.md`.

Points of round 4 (the owner's verdict on dcfe517b): 1 the rail in wood, 2 less blue (value in neutral ink, a deeper
back), 3 light mode on basalt's surfaces, 4 spectators in a clear, quiet place, 5 less wasted space on the phone, 6 the
felt's centre holds the round's state only, R the result as a panel beside the table (under it on the phone), built
from basalt-ui's parts, in step with the reveal wave, leading with the spread. A cell says **holds** or names the
limit; a dash means the shot cannot show the point.

## Round 10

The panel is a `ChartCard`: its figure is the card the room is offered (the median where the room agrees), its chart
`Bars` with one bar per card of the deck, low to high, so a card nobody played is a gap; the suggested card is lit and
a press on a bar settles on its card. Its title line names who voted lowest and highest, its strip holds spread and
agreement. Under it a `DataPanel` holds the table of who voted what. On a phone the bars stand first, the table under
them. A bar grows when the wave turns the first card that played it; the figures arrive with the outcome.

`make arena-score ENTRY=table-fable-chart` exits 0: 16 of 16 tests, floor passed (8 of 8), no axe finding in 13 states, two runs
identical, compare mode in step. Own code 18.1 kB gzip; basalt-ui and what it brings add 505 kB gzip. Frames under
the 4x slowdown, median 16.7 ms everywhere; worst in the last run: 9 seats laptop 33.4 ms, 30 seats laptop 50 ms, 30 seats
phone 50.1 ms, one long task. Over this round's runs on a shared host the worst frame at 30 seats moved between 33 and 67 ms.

| Shot | 1 rail | 2 blue | 3 light | 4 spectators | 5 phone | 6 centre | R result |
|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | holds | holds: one plate on a short rail above the panel | - | holds: "Split: 3 to 13" | holds: the bars are the centre, 5 is lit; the table's last row stands in the fade at the panel's foot |
| laptop-dark/9-voting | holds | holds: backs in a deep slate | - | holds | - | holds: "4 of 8 players voted", Reveal cards | holds: the scale of the deck stands empty, dashes for the figures, one sentence in the table |
| phone-light/9-split-reveal | holds | holds | holds | holds: one plate in the header's second line | holds: oval 296 x 356 | holds | holds, limited: the bars fill the first view, the table is under the fold |
| phone-dark/9-voting | holds | holds | - | holds | holds: the hand fills the dock in two rows | holds | - (the panel is not shown before the reveal) |
| laptop-light/30-split-reveal | holds | holds | holds | holds: three plates | - | holds: "Split: 2 to 21" | holds, limited: eight bars; four of seven rows in the first view, the rest scrolls under a fade |
| phone-light/30-split-reveal | holds | holds | holds | holds: three plates beside the reactions | holds: oval 304 x 348, 27 plates | holds | holds, limited: the bars fill the first view, the table is under the fold |
| wall-light/16-unanimous-reveal | holds | holds | holds | holds: two plates | - | holds: the stack, "Consensus on 8", "Decided: 8" | holds: one lit bar on the deck's scale; the twelve names fit, the card's lower edge stands in the fade |

The basalt-design-reviewer scored the panel's first state of this round (Craft, Expression, Communication, 1 to 5):
laptop 9 seats 3/4/3, laptop dark voting 4/3/3, phone 9 seats 3/2/2, laptop 30 seats 2/3/3, phone 30 seats 3/2/2,
wall 2/2/2. Its findings, and what was done:

| Finding | Now |
|-|-|
| Names of one card continued as loose ruled rows in larger type | A table: one row per card, the names wrap inside it |
| The list was cut mid-row at 30 seats and on the wall | On the wall it fits; at 30 seats on the laptop it scrolls, and a fade says so |
| The range stood in the title, the strip and the felt | The title is "Distribution"; the range stands in the strip and on the felt |
| "Spread 0" without a unit | "0 cards apart" |
| The count of the lit bar sits beside its top corner, not above it | Unchanged: the kit places a highlighted bar's label |
| On the phone the strip shows bars only | Unchanged: 156 px hold the chart; the table is one scroll away |
| One bar and six stubs on the wall | Unchanged: the scale is the deck, so a consensus is one bar by design |

## Round 11

Round 5 of the owner's verdicts (2026-12-06) is built on `table-fable`; its ten points and their shots are judged in
round 11 of `arena/entries/table-fable/NOTES.md`. This entry takes the same table code, byte for byte: the flat rail
and felt, the bar with the timer, "Decide" with one button per card on offer, the average and the median on the
felt, the filled card in the hand, the countdown's ring on "Reveal cards", the cards going back to their seats when a
round ends, the phone's bar and its reactions at the bottom, and the card of the people who watch under the panel.
The owner asked that this panel is kept building and green and not polished further, so only what the shared code
changed was changed here: the bars grow with the wave through basalt-ui's `enterDelay` on the bar series (no tick staging), the figure says "5 or 8" and both cards on offer are lit, and the table under the chart is the shared one (the bar at a row's start, the mark in words).

`make arena-score ENTRY=table-fable-chart` exits 0: 16 of 16 tests, floor passed (8 of 8), no axe finding in 13 states, two runs
identical, compare mode in step. Own code 18.0 kB gzip; basalt-ui and what it brings add 525 kB gzip. Frames under
the 4x slowdown, median 16.7 ms everywhere; worst frame over this round's last two runs: 33 ms at 9 and at 30 seats on the laptop, 33 to 83 ms at 30 seats on
the phone (one long task in the slower run).

Read after the change: `laptop-light/9-split-reveal` (the chart with 5 and 8 lit, the table under it whole) and `phone-light/9-split-reveal` (the bars fill the first view, the table is under the fold). The table's points hold here as on `table-fable`, since the code is the same.

## Round 12

Round 6 of the owner's verdicts (2026-12-06) was worked on `table-fable`; its NOTES.md, rounds 12 to 14, has the
points and the shots. This entry takes the same table code: the thin rail with its grain, the felt's soft light, the
reactions under the table, the tighter phone, the felt's middle without a median, and the shared table of who voted
what (the card as a small card with its count, no share, no word in a row, one row for the cards face down while
people vote). Its own panel is as it was: the chart card still names the median, and its strip
still holds spread and agreement. It was not polished and not read by the reviewer.

`make arena-score ENTRY=table-fable-chart` exits 0: 16 of 16 tests, floor passed (8 of 8), no axe finding in 13 states, two
runs identical, compare mode in step. Own code 18.6 kB gzip, 514 kB added. Worst frame 33 ms at 9 seats, 50 ms at 30 seats on
the laptop and on the phone, one long task each there; median 16.7 ms.

## What stands outside the directory

The owner allowed two files outside the entry in round 4 (`apps/arena/src/game-tokens.css`, `arena/package.json`),
and in round 5 the manifest's roots and a change to the contract "the way `messages.result` was added". On the branch:

- `apps/arena` runs Tailwind 4 with basalt-ui's sheet (`package.json`, `vite.config.ts`, `src/basalt.css`,
  `src/main.tsx`): basalt-ui's parts are styled by Tailwind classes and drew unstyled without it (round 4).
- `packages/table/src/contract.ts`: optional words only, no new prop and no new intent. `messages.result` (round 4)
  gained `decided`, `spectators`, `talk` and `those`; `messages.decide` and `messages.timer` are new and optional.
  The timer needed no time in the contract: the round carries `startedAt` and `revealedAt`, the host passes `now`.
  `apps/arena/src/messages.ts` has the English and German, and says "Decide" where it said "Settle".
- `.basalt/manifest.json`: the three entries are `parts` roots of their own beside `"arena/entries": "tokens"`, and
  are listed under `bespoke`; `basalt-ui sync` rewrote the two lint presets and five rule files from it.
- `apps/arena/src/game-tokens.css`: `--fpp-rail` is a walnut between round 4's and round 5's, light and dark (round 6).
- `e2e/arena/compare.e2e.ts` ignores React's generated ids when it compares two copies (round 4).
- `.basalt/record.txt` is regenerated (`basalt-ui lint --stats`); `arena/package.json` and `apps/arena/package.json`
  pin basalt-ui 3.13.0.
- Imports beyond the owner's list of round 4, allowed by the `parts` root: `basalt-ui/ui/button`,
  `basalt-ui/ui/control-group`, `basalt-ui/ui/card`, `basalt-ui/ui/scroll-area`.

## Filed upstream (basalt-ui)

- Issues 5086, 5087 and 5088 of round 4 are answered by 3.13.0 and used: the nested `parts` roots pass `doctor`,
  `enterDelay` times the rows (and the bars of the two sister entries) in place of the tick staging, and the card's
  column takes its width in letters.
- Issue 5133: `DataTable` has no seam for a row tone drawn as a bar at the row's start. The bar is drawn in the
  first cell (`voters.tsx`), so it is as tall as the cell's two lines and stands inside the cell's padding.
- Issue 5134: `Pressable` takes none of the classes its doc names on a bespoke surface (a wrapper carries the
  card's place and the button fills it, with a square focus ring), `rounded-chip` is refused by a message that names
  it, a custom-property style needs a cast and may not be spread, and `DataPanel`'s body has a floor that a card of
  one line cannot be (the card of the people who watch is `Card`, `CardBand` and `Inset`). No part was copied.

## Limits

- The panel was not worked on in round 5 beyond the lines above; the basalt-design-reviewer did not read it again.
- On a 360 x 640 phone the panel under the table is 162 px high (144 px in a room of more than twelve) and scrolls
  inside.
- The bar of a row is as tall as its cell's two lines and stands inside the cell (Issue 5133).
- Trends against earlier rounds need two revealed rounds in the view; no arena scenario has them.
- On a phone with 27 players six name plates at the round ends are cut; the panel writes every name whole.
- The lit bars take basalt-ui's accent. With two cards on offer two bars are lit.
- The chart and what it brings weigh most of the three: 525 kB gzip added.
- On the laptop the card of the people who watch is under the fold.
