# table-fable: review notes

One round per `make arena-score ENTRY=table-fable`: the seven named screenshots read against the seven points of the
goal (docs/v9/TABLE-BRIEF.md), the verdict per point and shot, then the weakest point and what was changed for it.

Points: 1 a real poker table, 2 cards that are playing cards, 3 thirty people still a table, 4 phone first, 5 who voted
what at a glance, 6 motion that means something, 7 finished like a game. A cell says **holds** or names the defect; a
dash means the shot cannot show the point.

## Round 1

Scorecard: floor passed (8 of 8), 16.3 kB gzip, median frame 16.7 ms on all three throttled reveals (worst 83 ms), two
runs identical, compare mode in step. Axe: `label-content-name-mismatch` on every hand card and settle button (the
value was printed three times as text inside a control named "Vote 5").

| Shot | 1 table | 2 cards | 3 thirty | 4 phone | 5 who voted what | 6 motion | 7 finish |
|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds: oval, padded rail with a lit crest, calm felt, every seat on the rail | holds: corners, pips, large value | - | - | holds: four groups low to high, card, count, pictures and names; the arrows for lowest and highest are small | end state only; see below | holds; the reaction sticker sat on the viewer's card corner (moved) |
| laptop-dark/9-voting | holds: table fills the box; the rail is close to the canvas in dark and lives from its crest | holds: one designed back (lattice and diamond), the hand fanned, the played card's place outlined | - | - | - | - | holds |
| phone-light/9-split-reveal | holds, but the table is wider than tall once the result is up | holds on the felt; the result's cards are too small for corners | - | holds: seat and next steps at the bottom, names on the rail | holds; a lone long name was cut although its row was empty (fixed: a short group shares the line) | - | holds |
| phone-dark/9-voting | holds: a tall oval | holds | - | the hand's end cards came within 3 px of the box edge (narrowed) | - | - | holds |
| laptop-light/30-split-reveal | holds | holds at 34 px wide | holds: 27 players on the rail with names, three watchers behind it, no grid | - | holds: seven groups, 24 names, two columns | - | holds: no plate, card or picture touches another |
| phone-light/30-split-reveal | holds | **weak**: in the result the count badge covers the 18 px card | holds: compact seats on the rail | holds: everything fits, names live in the result | **weak** for the same reason: the value of a group is half hidden | - | the tiny pictures read as rings (border too heavy) |
| wall-light/16-unanimous-reveal | holds | holds | holds | - | holds: one group of twelve, marked as decided | the stack, glow and rays are there at rest | holds |

Motion (frames shot 60 to 1400 ms into the 9-seat reveal, since a screenshot cannot show it): the wave of 3D flips, the
lift with its shadow, the table giving way and the pictures flying from seat to group all play and end by 1.2 s.
Two defects: the group cards and the consensus rays popped in from the wrong place (the `scale` property scales the
placement too), and a hairline showed on the rail where a moving corner meets a stretching side.

**Weakest: point 6**, then point 5 on the phone at 30 seats.

Changed: group cards, marks and rays now scale in place; the table's body pieces overlap by a pixel and the floor
shadow became pieces of its own, so no seam shows in mid-glide; the phone's count badge shrank and moved off the card;
compact pictures fill their disc; every printed card value is generated content, so a control's only text is its name.

## Round 2

Scorecard: floor passed, 16.5 kB, median frame 16.7 ms (worst 117 ms, one long task at 30 seats), two runs identical.
Axe: the hand is clean; the settle buttons still mismatch, because the count badge inside them was text.

| Shot | 1 table | 2 cards | 3 thirty | 4 phone | 5 who voted what | 6 motion | 7 finish |
|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | - | - | holds; the arrows now sit at the far corner of their rows and read at once | see below | holds |
| laptop-dark/9-voting | holds; the rail is thin for a padded rail (26 px on a 540 px table) | holds | - | - | - | - | holds |
| phone-light/9-split-reveal | holds | holds | - | holds | holds: a short group shares its line, "Friederike-Charlotte" is whole | see below | holds |
| phone-dark/9-voting | holds | holds | - | holds: the hand is inside the box | - | - | holds |
| laptop-light/30-split-reveal | holds | holds | holds | - | holds | - | holds |
| phone-light/30-split-reveal | holds | holds: the result's card is readable beside its smaller badge | holds | holds | holds | - | holds: the pictures fill their discs |
| wall-light/16-unanimous-reveal | holds | holds | holds | - | holds | - | the two watchers stand named after the reveal and as bare pictures before it |

Motion, in frames of the other scenarios: the viewer's card flies from the hand to the seat, the others' cards come
out of their seats, the hand is dealt back for a second vote, a consensus gathers and bursts once. **One real defect:
on the phone the table came apart for the first 100 ms of every reveal.** Its corner radius changed at once (the
table turns from standing to lying as the result slides up) while its pieces were still gliding, so white gaps opened
between them.

**Weakest: point 6 on the phone** (and with it point 7).

Changed: the table's box and radius are now five registered numbers that animate as numbers; every piece derives its
place and length from them, so the table stays whole through any change of size, shape or radius. The rail grew to
30 px (18 on the phone) with a line of piping inside it. The watchers keep one look through the reveal. The count
badge is generated content like the card values. The result's sheet waits 120 ms so the table has made room.

## Round 3

Scorecard: floor passed, 17.0 kB, median frame 16.7 ms on all three (worst 83 ms), two runs identical, compare mode in
step. **Axe: no findings** in any of the 13 states.

| Shot | 1 table | 2 cards | 3 thirty | 4 phone | 5 who voted what | 6 motion | 7 finish |
|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | - | - | holds | holds: frames at 100, 300 and 640 ms show one whole table giving way, the wave, the pictures in flight | holds |
| laptop-dark/9-voting | holds: the thicker rail reads as padding, its crest and piping define it against the dark floor | holds | - | - | - | - | holds |
| phone-light/9-split-reveal | holds | holds | - | holds | holds | holds: the table shrinks in one piece (frames at 1 and 120 ms) | holds |
| phone-dark/9-voting | holds | holds | - | holds | - | - | holds |
| laptop-light/30-split-reveal | holds | holds | holds | - | holds | holds (frame at 350 ms: the wave half way round, no seam) | holds |
| phone-light/30-split-reveal | holds | holds | holds | holds | holds | holds | holds |
| wall-light/16-unanimous-reveal | holds | holds | holds | - | holds | - | holds |

Every point holds on every shot. Checked beyond the named shots: all 30 scenarios on the phone and the laptop in a
contact sheet (2, 5 and 16 seats, countdown, second vote, settled), the dark reveal, and German on five states.
Found and changed there: the German next steps overflowed their buttons on the phone (they wrap now); a deck too long
for one fan on a phone is held in two or three (13 cards; computed by the geometry, no scenario shows it); a long row of watchers closes
up instead of reaching the seats; the geometry was run over twelve boxes from 200 x 200 to 3840 x 2160 with 0 to 40
players and gives no value that is not a number.

## Round 4

Scorecard on the final code: floor passed (8 of 8), 16 tests, 17.2 kB, median frame 16.7 ms on all three reveals
(worst 67, 117 and 83 ms, one long task each), two runs identical, compare mode in step, no axe finding.

| Shot | 1 table | 2 cards | 3 thirty | 4 phone | 5 who voted what | 6 motion | 7 finish |
|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | - | - | holds | holds | holds |
| laptop-dark/9-voting | holds | holds | - | - | - | - | holds |
| phone-light/9-split-reveal | holds | holds | - | holds | holds | holds | holds |
| phone-dark/9-voting | holds | holds | - | holds | - | - | holds |
| laptop-light/30-split-reveal | holds | holds | holds | - | holds | holds | holds |
| phone-light/30-split-reveal | holds | holds | holds | holds | holds | holds | holds |
| wall-light/16-unanimous-reveal | holds | holds | holds | - | holds | - | holds |

Nothing changed on the named shots since round 3; this round added the lift of your own card under the pointer and
a grapheme count for a card's label. Known limits: on the phone at 30 seats the cards on the felt carry the value
only (16 px wide, no corners), and a name longer than its plate is cut with an ellipsis on the rail while the result
shows it whole.

## The owner's review, and round 5

The owner looked at the entry beside table-astra and round 1's felt and asked for six changes, in this order:
(1) a modern, clean, professional look, with felt's restraint as the benchmark; (2) cards with the value once, large
and centred, no corners, no pips; (3) people as names only, on plates that never move; (4) the result as a calm
summary, per value the value, the count and the names, no cards in cards, no badges; (5) the worst frame of the
30-seat reveal under 50 ms on laptop and phone; (6) a tall portrait oval on the phone. Where the brief's points 2
and 5 say corner values or pictures, his words win; the tables below judge those two points by his words.

What was rebuilt before this run:

- **Nothing depends on the phase any more.** The table, the plates and the card spots are laid out from the box and
  the number of players alone. The table no longer gives way to a result panel; the result is written in the middle
  of the felt on a wide box, and in the strip under the table on a phone, where the hand was. That strip is reserved
  from the start, so the phone's table is a standing oval before and after the reveal.
- **A seat is a name plate on the rail.** On a wide box a plate hangs from the rail outwards, so no name covers the
  felt. On a phone it lies across the rail and its card moves further in; round the ends of a large room the plates
  are packed from the middle outwards so each keeps the most letters the line has.
- **A card's face is its value, once.** The back, the flip, the deal from the hand and the gathering of a consensus
  are as they were.
- **The summary** is one line per value, low to high: the count, the value, the names. The lowest is the first line
  and the highest the last; cards without a number follow, quieter. The value is the button that settles on it; the
  value the room decided on is filled. A name too long for its column takes two.
- **The look:** flat felt with a short shade at the rail, a matte rail with one soft highlight, no printed line, no
  piping, no lamp pool to speak of, no tilted cards, a straight hand, rays only while a consensus celebrates.

Scorecard: floor passed (8 of 8), 15.3 kB, no axe finding, two runs identical. Frames: 9 seats 16.8 ms worst, 30 seats
on the laptop 33.3 ms, **30 seats on the phone 50.0 ms with one long task of 53 ms**.

| Shot | 1 table | 2 cards | 3 thirty | 4 phone | 5 who voted what | 6 motion | 7 finish |
|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | - | - | holds; the summary stands left of the middle | holds | summary off centre |
| laptop-dark/9-voting | holds | holds | - | - | - | - | holds |
| phone-light/9-split-reveal | holds | holds | - | holds | holds | holds | holds |
| phone-dark/9-voting | holds | holds | - | holds: two rows of large cards to press | - | - | holds |
| laptop-light/30-split-reveal | holds | holds | holds: every name whole but one | - | holds | holds | summary off centre |
| phone-light/30-split-reveal | holds | holds | holds | holds | holds | one frame of 50 ms | names at the sides cut |
| wall-light/16-unanimous-reveal | holds | holds | holds | - | holds | - | holds |

| Shot | 1 look | 2 cards | 3 names, plates still | 4 summary | 5 frames | 6 phone oval |
|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | holds | holds, off centre | 16.8 ms | - |
| laptop-dark/9-voting | holds | holds | holds | - | - | - |
| phone-light/9-split-reveal | holds | holds | holds | holds | - | holds: 292 x 376 |
| phone-dark/9-voting | holds | holds | holds | - | - | holds |
| laptop-light/30-split-reveal | holds | holds | holds | holds, off centre | 33.3 ms | - |
| phone-light/30-split-reveal | holds | holds | names cut at the ends and sides | holds | **50.0 ms: fails** | holds: 304 x 336 |
| wall-light/16-unanimous-reveal | holds | holds | holds | holds | - | - |

**Weakest: change 5 on the phone.** Then the summary's place, then the names of a large room on a phone.

Changed: the table's memory moved into a thin shell, so a change renders the shell twice and the table once (it
rendered twice); the card's shadow lost its blur filter; the summary is as wide as its longest line is written, so
it stands in the middle by what a person sees.

## Round 6

Scorecard: floor passed, 15.4 kB, no axe finding. Frames: 16.8, 33.3 and 33.3 ms worst, no long task. Twelve more
timed runs of each 30-seat reveal gave 33.4 ms at the most.

| Shot | 1 table | 2 cards | 3 thirty | 4 phone | 5 who voted what | 6 motion | 7 finish |
|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | - | - | holds | holds | holds |
| laptop-dark/9-voting | holds | holds | - | - | - | - | holds |
| phone-light/9-split-reveal | holds | holds | - | holds | holds | holds | holds |
| phone-dark/9-voting | holds | holds | - | holds | - | - | holds |
| laptop-light/30-split-reveal | holds | holds | holds | - | holds | holds | holds |
| phone-light/30-split-reveal | holds | holds | holds | holds | holds | holds | names at the sides cut ("Mate...", "Rudi...") |
| wall-light/16-unanimous-reveal | holds | holds | holds | - | holds | - | holds |

| Shot | 1 look | 2 cards | 3 names, plates still | 4 summary | 5 frames | 6 phone oval |
|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | holds | holds | 16.8 ms | - |
| laptop-dark/9-voting | holds | holds | holds | - | - | - |
| phone-light/9-split-reveal | holds | holds | holds | holds | - | holds |
| phone-dark/9-voting | holds | holds | holds | - | - | holds |
| laptop-light/30-split-reveal | holds | holds | holds | holds | 33.3 ms | - |
| phone-light/30-split-reveal | holds | holds | weak: side names cut though the sides have room | holds | 33.3 ms | holds |
| wall-light/16-unanimous-reveal | holds | holds | holds | holds | - | - |

**Weakest: change 3 on the phone at 30 seats.** Changed: the plates of the two smallest phone steps are wider (56 and
58 px), which the straight sides can carry; the direction line says what the entry is now.

## Round 7

Scorecard: floor passed, 15.4 kB, no axe finding. Frames: 16.8, 33.3 and 33.3 ms worst, no long task.

Every point and every change holds on the seven shots; on phone-light/30-split-reveal the names along the sides are
whole now and six of 27 at the two ends are still cut (see the limits below). Found beside the named shots: on
wall-light/5-unanimous-reveal the word "away" cut the name of the person it stood beside. Changed: a status word
stands on a plate only beside a short name; a long name keeps its plate, dimmed.

## Round 8

Scorecard on the final code: floor passed (8 of 8), 16 tests, 15.4 kB, no axe finding in any of the 13 states, two
runs identical, compare mode in step. Frames: 9 seats 16.8 ms worst; 30 seats 33.3 ms worst on the laptop and on the
phone; no long task anywhere.

| Shot | 1 table | 2 cards | 3 thirty | 4 phone | 5 who voted what | 6 motion | 7 finish |
|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | - | - | holds | holds | holds |
| laptop-dark/9-voting | holds | holds | - | - | - | - | holds |
| phone-light/9-split-reveal | holds | holds | - | holds | holds | holds | holds |
| phone-dark/9-voting | holds | holds | - | holds | - | - | holds |
| laptop-light/30-split-reveal | holds | holds | holds | - | holds | holds | holds |
| phone-light/30-split-reveal | holds | holds | holds | holds | holds | holds | holds |
| wall-light/16-unanimous-reveal | holds | holds | holds | - | holds | - | holds |

| Shot | 1 look | 2 cards | 3 names, plates still | 4 summary | 5 frames | 6 phone oval |
|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | holds | holds | 16.8 ms | - |
| laptop-dark/9-voting | holds | holds | holds | - | - | - |
| phone-light/9-split-reveal | holds | holds | holds | holds | - | holds: 292 x 376 |
| phone-dark/9-voting | holds | holds | holds | - | - | holds |
| laptop-light/30-split-reveal | holds | holds | holds | holds | 33.3 ms | - |
| phone-light/30-split-reveal | holds | holds | holds | holds | 33.3 ms | holds: 300 x 336 |
| wall-light/16-unanimous-reveal | holds | holds | holds | holds | - | - |

## Round 9

`make check-fast` named one loop in the geometry; its condition was rewritten, nothing else. Scorecard again on that
code: floor passed (8 of 8), 16 tests, 15.4 kB, no axe finding, frames 16.8, 33.4 and 33.4 ms worst, no long task.
The seven shots are the same pixels as round 8's, so round 8's two tables stand for this round too: every point and
every one of the six changes holds on every shot.

Motion, in frames (220, 480 and 300 ms into the split reveals, 900 and 1250 ms into a consensus): the wave turns the
cards while every plate stands still, each line of the summary rises as the first card that played it shows its
face, a consensus gathers into one stack and bursts once. Checked beyond the named shots: 2, 5, 16 and 30 seats
voting, the countdown, the second vote, the settled round, both consensus sizes, the dark reveal on laptop and wall,
and German on four states.

Limits that remain:

- On a phone with 27 players the two round ends give a plate about 40 px, so six names there are cut ("Kris...",
  "Priy..."). The summary under the table writes every name whole.
- A reaction thrown at the table now stays with the person who threw it, by their card spot; on a phone it can stand
  close to the outcome line.
- The lowest and the highest value are marked by position alone (first and last line) and by the outcome line; the
  contract has no word for either.
- The worst frame is one dropped frame (33.3 ms) on the reveal's first frame at 30 seats, under the 4x slowdown.


## Round 10

Round 4 of the entry (2026-12-05): the owner's verdict on dcfe517b, his words over the brief. Kept as they were: the
plain card face with one large value, names without pictures, plates that stay put, the flip and the other motion,
the back's design, the reactions.

Points of round 4 (the owner's verdict on dcfe517b): 1 the rail in wood, 2 less blue (value in neutral ink, a deeper
back), 3 light mode on basalt's surfaces, 4 spectators in a clear, quiet place, 5 less wasted space on the phone, 6 the
felt's centre holds the round's state only, R the result as a panel beside the table (under it on the phone), built
from basalt-ui's parts, in step with the reveal wave, leading with the spread. A cell says **holds** or names the
limit; a dash means the shot cannot show the point.

The table, changed: the rail is wood (`--fpp-rail`, a warm matte brown with one soft highlight, no grain); the card's
value is neutral ink and the back a deeper, less saturated tone (`--fpp-card-back`, `--fpp-card-face`); the page and
the plates stand on basalt's surfaces (`--basalt-canvas`, `--basalt-card`, `--basalt-inset`, `--basalt-raised`);
spectators sit as plates on a short piece of rail of their own, above the panel on a wide box and in the header on a
phone; the phone's oval takes the box's width and the hand the dock; the felt's centre holds the votes so far and
the reveal button, then the outcome's headline, nothing else.

The result is a panel of basalt-ui's parts: beside the table from 1100 px, under it on a phone. This entry's panel is
the data table: one `DataPanel` whose strip leads with the spread and the agreement, whose title line names who voted
lowest and highest, whose body is a `DataTable` with one row per played card (count x card, under it the share and
the mark lowest, highest or suggested, beside it the names) and whose foot holds median and average. Each row
arrives when the wave turns the first card that played it; the figures arrive with the outcome.

`make arena-score ENTRY=table-fable` exits 0: 16 of 16 tests, floor passed (8 of 8), no axe finding in 13 states, two runs
identical, compare mode in step. Own code 17.5 kB gzip; basalt-ui and what it brings add 337 kB gzip. Frames under
the 4x slowdown, median 16.7 ms everywhere; worst in the last run: 9 seats laptop 33.3 ms, 30 seats laptop 50 ms, 30 seats
phone 50 ms, one long task. Over this round's runs on a shared host the worst frame at 30 seats moved between 33 and 67 ms.

| Shot | 1 rail | 2 blue | 3 light | 4 spectators | 5 phone | 6 centre | R result |
|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds | holds | holds: one plate on a short rail above the panel | - | holds: "Split: 3 to 13" | holds: spread and agreement lead, four rows, every name |
| laptop-dark/9-voting | holds | holds: backs in a deep slate | - | holds | - | holds: "4 of 8 players voted", Reveal cards | holds: dashes for the figures, one sentence says what will stand here |
| phone-light/9-split-reveal | holds | holds | holds | holds: one plate in the header's second line | holds: oval 296 x 356 | holds | holds, limited: the table alone, three of four rows in the first view, the rest scrolls |
| phone-dark/9-voting | holds | holds | - | holds | holds: the hand fills the dock in two rows | holds | - (the panel is not shown before the reveal) |
| laptop-light/30-split-reveal | holds | holds | holds | holds: three plates | - | holds: "Split: 2 to 21" | holds: seven rows, the group of eight on three lines, nothing cut |
| phone-light/30-split-reveal | holds | holds | holds | holds: three plates beside the reactions | holds: oval 304 x 348, 27 plates | holds | holds, limited: two rows and a half in the first view, the rest scrolls under a fade |
| wall-light/16-unanimous-reveal | holds | holds | holds | holds: two plates | - | holds: the stack, "Consensus on 8", "Decided: 8" | holds: twelve names on four lines in one row, "0 cards apart", 100% |

The basalt-design-reviewer scored the panel's first state of this round (Craft, Expression, Communication, 1 to 5):
laptop 9 seats 3/3/3, laptop dark voting 4/3/4, phone 9 seats 3/3/3, laptop 30 seats 2/2/3, phone 30 seats 2/2/2,
wall 2/2/2. Its findings, and what was done:

| Finding | Now |
|-|-|
| A large group continued on ruled child rows with empty cells, the names larger and darker than their first line | One row per card, the names wrap inside it in one size |
| The voter line was cut on the phone ("Friederike-Charlotte, ...") | The names wrap; nothing is cut |
| Votes and share were one fact in two columns, digits only | The count stands with the card ("3 x 5"), the share under it; a meter column does not fit the card (Issue 5088) |
| Four figures in the strip, the range told three times | The strip holds spread and agreement; median and average moved to the foot; the title is "Result" |
| The card ran off the viewport at 30 seats | It ends at 652 of 800 px |
| "Spread 0" without a unit on the wall | "0 cards apart" |
| The header "Card" stood left of its values behind a chevron gutter | No tree, no gutter |

The owner asked for "a nested row of names where a group is large". basalt-ui's nested rows were built twice and
dropped: each child row draws a dash in every cell it has no value for, the chevron's gutter pushes the table past
the card, and the reviewer scored them as the weakest part. The names nest as wrapped lines inside the card's own
row instead. That is a departure from his words, named here and in the pull request.

## Round 11

Round 5 of the owner's verdicts (2026-12-06, on 416bab50): "we are really getting there". Kept: the reveal, how the
cards gather on a consensus, the voting cards, the phone layout. His ten points, as built:

1. **Flat.** No gradient is left in the sheet but the lattice of the card's back (hard lines, the back's design).
   The table is two pills: the rail in one flat walnut (`--fpp-rail`, `#7d6352` light, `#57463a` dark), the felt
   in one flat green, one hairline between them and one soft shadow under the table. The lamp on the felt, the
   rail's highlight and shade, the glow and the rays of a consensus and the fade at the panel's foot are gone. The
   spectator chips on a wooden bench are gone too.
2. **The panel.** The card's column is about a quarter of the table, the names take the rest. Each row starts with
   a bar: orange (`--basalt-warn`) for the lowest and the highest group of a split, blue (`--basalt-brand`) for the
   cards on offer, neutral for the rest; the row also says it in a word after the names (Lowest, Highest, Suggested,
   Decided), so the colour is never the only sign. The rows arrive with the wave through basalt-ui's `enterDelay`.
   A split offers the cards around the middle: from the card at or under the lower of median and average to the
   card at or over the higher, three at the most (3, 5, 5, 5, 8, 8, 13 gives 5 or 8). The card's foot names who
   should talk ("Friederike-Charlotte and Pål should talk"; a side of more than two people is "the 3 on 2"). The
   title line holds the round and the voting time. The people who watch have a card of their own under the result.
   Once the room decides, the strip says "Decided 8", that row carries the blue bar and the word, and nobody is
   asked to talk any more.
3. **Decide.** Every word a person reads says "Decide" (English) and "Entscheiden" (German). Under the table stands
   the label "Decide" and one button per card on offer in one group; one button where the room agrees and the host
   has not decided. The intent's type stays `settle`, as the room's command `poker.settle`; the room app's own
   catalogue ("Settle on {label}", `packages/i18n`) is not part of an arena entry and is unchanged.
4. **The felt's middle after a split:** "Average 6.7" and "Median 5", quiet, on one line (two on a phone). The
   outcome's headline stays for a consensus only.
5. **The card you played** stands out of the hand's row (14 % of its height) and is filled: ink for its face, the
   canvas for its value. No dashed line is left; an empty card spot on the felt is a thin solid outline.
6. **The timer** stands at the end of the bar above the table: "Voting time 00:04". It counts from the round's
   `startedAt` to the host's `now` and stops at `revealedAt`, so a scripted frame shows the same time on every run.
7. **The phone's bar** holds only information on two lines: the topic and the time, then the round, who watches (a
   count) and the timer's label. The reactions are a row at the head of the strip under the table, above the hand
   and above the result; the next steps stand at the very bottom.
8. **The countdown.** "Reveal cards" is basalt-ui's primary button at all times while people vote (disabled until a
   card lies on the table). While the room counts down it carries a ring that shows what is left, the line above it
   says "Revealing in 2 seconds", and "Stop the countdown" stands beside it.
9. **A round that ends** (vote again, next topic): each card turns face down where it lay and goes back to its
   seat's plate, one wave around the table in table order (240 ms of starts, about half a second in all), while the
   hand is dealt back. From a consensus the cards leave the stack. With reduced motion nothing of it is drawn.
10. **Seat actions.** The contract has no intent to remove a seat: `Intent` is vote, clear, reveal, cancel, settle,
    revote, next and react. The room has the command `seat.kick` (`packages/room-core/src/protocol/types.ts`), so
    what is missing is an intent such as `{ type: 'kick', seat }` in `packages/table/src/contract.ts`, its message
    ("Remove Anna"), a state of the scorecard's keyboard walk that expects it and the host's mapping to
    `seat.kick`. Nothing was added to the table.

Housekeeping: `origin/master` is merged (basalt-ui 3.13.0). The three entries are `parts` roots of their own and
`bespoke` directories, so the parts lint runs on the table code: the controls are basalt-ui's `Button`,
`ButtonGroup` and `Pressable`, the figures go through `createFormat`, a card is a `figure`, the hand a
`fieldset`, and every inline style is a literal of custom properties. `enterDelay` replaced the tick staging.
`make check-fast` passes.

`make arena-score ENTRY=table-fable` exits 0: 16 of 16 tests, floor passed (8 of 8), no axe finding in 13 states, two runs
identical, compare mode in step. Own code 17.5 kB gzip; basalt-ui and what it brings add 337 kB gzip. Frames under
the 4x slowdown, median 16.7 ms everywhere; worst frame over this round's last two runs: 17 to 33 ms at 9 seats on the laptop, 33 to 50 ms at 30 seats on
the laptop and on the phone, no long task or one on the phone.

Each point on each shot: **holds**, the limit, or a dash where the shot cannot show it. Points 9 and 10 are not in a
still: 9 was read on three frames taken 140, 300 and 480 ms after the round changed (9 seats, laptop: the cards are
half turned, then two are left at their plates, then none), 10 is the note above.

| Shot | 1 flat | 2 panel | 3 decide | 4 middle | 5 played card | 6 timer | 7 phone bar | 8 reveal |
|-|-|-|-|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds: four rows, two orange, two blue, "5 or 8", who should talk, the round and the time, one spectator in a card | holds: "Decide", 5, 8 | holds: "Average 6.7", "Median 5" | - | holds: 00:04, stopped | - | - |
| laptop-dark/9-voting | holds | holds: dashes for the four figures, one sentence in the body | - | holds: "4 of 8 players voted" | holds: the 5 stands out, light on dark | holds: 00:02 | - | holds: one primary button |
| phone-light/9-split-reveal | holds | holds, limited: the table alone, three of four rows in the first view, the fourth and the card of who watches scroll | holds: the group in the bottom row | holds: two lines | - | holds: over its label | holds: two lines, no control | - |
| phone-dark/9-voting | holds | - (not shown before the reveal) | - | holds | holds | holds | holds: the reactions above the hand | holds |
| laptop-light/30-split-reveal | holds | holds, limited: seven rows whole, names on two lines where a group is eight; the card of the three who watch starts at the box's foot and scrolls | holds | holds | - | holds | - | - |
| phone-light/30-split-reveal | holds | holds, limited: three rows, the third on two lines (eight names), the rest scrolls | holds | holds | - | holds | holds: "3 spectators" | - |
| wall-light/16-unanimous-reveal | holds | holds: one row with the blue bar and "Decided", "0 cards apart", twelve names on three lines, two spectators | holds: no button, the round is decided | holds: the stack, "Consensus on 8", "Decided: 8" | - | holds | - | - |
| laptop-light/9-second-vote | holds | holds: "Round 2", empty figures | - | holds: "5 of 8 players voted" | holds | holds: 00:03 of the new round | - | holds |
| laptop-light/30-second-vote | holds | holds | - | holds: "16 of 27 players voted" | holds | holds | - | holds |
| laptop-light/9-unanimous-reveal | holds | holds: one row, "Decided" | holds: "Next topic" alone | holds: the stack | - | holds | - | - |
| phone-dark/9-split-reveal | holds | holds, limited as on the light phone; the bars are lighter orange and blue on dark | holds | holds | - | holds | holds | - |
| laptop-light/9-countdown, phone-light/9-countdown | holds | holds | - | holds: "Revealing in 2 seconds" | holds | holds: 00:05 | holds | holds: the ring on "Reveal cards", "Stop the countdown" beside it (under it on the phone) |
| laptop-light/9-settled | holds | holds: "Decided 8" in the strip, the 8's row blue with "Decided", the 5's row neutral, no line on who should talk | holds: "Next topic" alone | holds: the figures and "Decided: 8" | - | holds | - | - |

The basalt-design-reviewer read eleven shots of the panel and the top bar once the panel stood (it could give no
rubric verdict: the arena's shots are no `basalt-ui shot` run, so its grades are an eye reading; Craft, Expression,
Communication, 1 to 5). Top bar: 4/3/3 on every laptop and wall shot, 4/4/3 on every phone shot. Panel: 3/3/3 on the
9-seat laptop shots, 2/3/3 at 30 seats, 3/3/2 settled, 3/2/2 on the wall, 2/2/2 on the phone. Its findings, and
what was done; the panel after these changes was read by its author only:

| Finding | Now |
|-|-|
| On the phone the next steps cut the table through a row, with no edge | A row is one line high there, so three rows stand whole at 9 seats, and a hairline closes the result above the steps |
| A row's role was told by the bar's colour alone, with a legend outside the table | The word stands in the row after the names; the legend is gone |
| A decided round still said "Suggested 5 or 8" and asked two people to talk | The strip says "Decided 8", the row carries it, the line is gone |
| On a consensus the one row had a grey bar under "Suggested 8" | Blue, with "Decided" |
| The card of who watches stood 134 px lower after the reveal | It moves less: the empty body is as tall as four rows, and the legend's line is gone |
| "2 x Abstain" named the card by another word than its face | "2 x ?" |
| "Median: 5" in the panel, "Median 5" on the felt | "Median 5" in both |
| The phone's time had no label | "Voting time" under it |
| "The result builds here when the cards are turned." narrated the surface | "Reveal the cards to see who voted what." |
| The spectators' text stood 24 px in, the strip's 8 | 8 px |
| The round and the voting time stand in the bar and in the panel | Unchanged: the owner asked for both places |
| The header "Card" stands over the bar, not over the card's text; the bar is 16 px in from the row's edge | Unchanged: the bar is drawn in the cell (Issue 5133) |
| The spectators' title stands 4 px further in than the result's | Unchanged: `CardBand` in a hand-built `Card` against `DataPanel`'s own head (Issue 5134) |
| At 30 seats the card of who watches is cut by the box | Unchanged: the result fills the box there and the side scrolls |
| The strip compares nothing; the emoji have no button edge; the buttons carry no icon | Unchanged |

## Round 12

Round 6 of the owner's verdicts (2026-12-06, on ae5b4ef2): "a really good UI ... we are really getting there". Kept
as they were: the card faces, the flip, the cards going back when a round ends, the average with one decimal, the
"Decide 5 | 8" group. His four points, as built:

1. **The rail and the felt.** The felt has its soft light again: one radial light from its middle, gone before it
   reaches the rail (9 % of the chalk white, as round 4's lamp). The rail is thin, 20 px on a wide box and 12 px on
   a phone (30 and 18 before), in a walnut between the two he rejected (`--fpp-rail`, `#8a6950` light, `#5f4838`
   dark; round 4 had `#a17550`, round 5 `#7d6352`). Thin and flat was judged against thin with a grain on the same
   shots, light and dark, at 1x and 2x: flat reads as a brown outline around the felt, a band of colour; with the
   grain the same band reads as wood and stays as quiet. The grain is kept. It is one SVG turbulence filter
   stretched along the table (`baseFrequency` 0.006 along, 0.34 across, three octaves, a fixed seed), cut out of a
   rectangle in the scrim's ink and drawn at 40 %; no picture, no colour of its own. The table is a layer of its
   own, so the filter is drawn once.
2. **The result.**
   - The card's column is 80 px (it was a quarter of the table): a bar, the card as a small card with its value, and
     a small count ("x3"). No share. The names have the rest.
   - No word Lowest, Suggested or Highest in a row. The bar carries it: orange for the two ends of a split, blue
     for the cards on offer. The words still stand in the cell for a screen reader.
   - No median: not in the panel, not on the felt, not on the phone. The felt's middle says "Average 6.7".
   - No strip of figures and no agreement. The card's foot is one line: "Average 6.7", then who should talk or
     what the room decided. The cards on offer are not repeated there: the buttons under the table say them.
   - The freed room holds a picture of the votes: a small bar chart in the card's head, on the deck's scale, each
     bar in the colour of its row. Two forms were built and shot at 9 and 30 seats. A switch in the head between the
     names and the chart of `table-fable-chart` costs a row of its own and shows one half at a time: the chart
     view hides the names, which are the point, and the larger chart says nothing the small one does not (seven or
     eight bars of small whole numbers). The small chart over the names shows both at once at 9 seats and at 30,
     where the whole card still ends at 580 of 800 px. The chart in the head is kept, the switch is gone.
   - While people vote the card is small and says who has a card on the table: one row with a card's back, how many,
     and the names. No dashes.
3. **The reactions** stand under the table on a wide box too: one row at the end of the strip that holds the hand
   and then the next steps. The hand keeps that room free on both sides, so it stays under the middle of the table
   (its cards are 51 px wide at 1280, 56 before). The bar above the table only informs.
4. **The phone.** The margins are 6 px (8 before), the bar and the table 4 px apart, the next steps 40 px high.
   The oval is 292 x 336 at nine seats (296 x 356 before) and keeps its 30 px cards; a room of more than twelve
   keeps the taller table it needs. The panel under it is 162 px: the head and four rows, which is the whole result
   of the nine-seat split, nothing behind the next steps.

`make arena-score ENTRY=table-fable` exits 0: 16 of 16 tests, floor passed (8 of 8), no axe finding in 13 states,
two runs identical with the grain, compare mode in step. Own code 18.0 kB gzip; basalt-ui and what it brings add
504 kB (337 before: the chart brings `basalt-ui/charts`). Frames under the 4x slowdown, median 16.7 ms everywhere;
worst 67 ms at 9 and at 30 seats on the laptop and 50 ms on the phone, one long task each.

| Shot | 1 rail and felt | 2 result | 3 reactions | 4 phone |
|-|-|-|-|-|
| laptop-light/9-split-reveal | holds: a thin rail with a grain, the felt lit from its middle | holds: seven bars, four rows, two orange and two blue, "Average 6.7", who should talk | holds: a row at the end of the strip, beside the next steps | - |
| laptop-dark/9-voting | holds: the grain is darker lines on the dark walnut | holds: one row, a card's back, "x4", four names | holds: beside the hand | - |
| phone-light/9-split-reveal | holds: the grain runs along the standing table | holds: four rows whole | - | holds: 292 x 336, the fourth row stands over the next steps |
| phone-dark/9-voting | holds | - (not shown before the reveal) | - | holds: the hand in two rows of 58 px cards |
| laptop-light/30-split-reveal | holds | holds: eight bars ("?" last), seven rows, two of them on two lines | holds | - |
| phone-light/30-split-reveal | holds | holds, limited: three rows and a half, the rest scrolls | - | holds, limited: 300 x 348, the result scrolls |
| wall-light/16-unanimous-reveal | holds | holds: no chart, one row "x12", twelve names on three lines | holds | - |
| laptop-light/9-second-vote | holds | holds: "Round 2", one row "x5" | holds | - |
| laptop-light/9-unanimous-reveal | holds | holds: one blue row, "Decided: 8" | holds | - |
| phone-dark/9-split-reveal | holds | holds: lighter orange and blue on dark | - | holds |

The weakest point of this round was not in a still: the reveal's worst frame doubled (67 ms at 9 seats, 17 to 33
before). Round 13 is about that.

## Round 13

Three runs of the frame test each, on one build per change, to find what the 67 ms were:

| Build | 9 seats, laptop | 30 seats, laptop | 30 seats, phone |
|-|-|-|-|
| round 12 | 67 to 83 ms, a long task of about 75 ms | 50 to 83 | 67 to 83 |
| without the grain | 50 to 83, the long task stays | 33 | 33 to 50 |
| without the grain and without the chart | 17 | 33 to 50 | 50 to 67 |
| the table in a layer of its own, with grain and chart | 50 to 67, the long task stays | 50 to 67 | 50 to 67 |
| the chart there before the reveal | 33, no long task | 50 to 67 | 33 to 83 |

Two causes. The grain's filter was drawn again whenever anything around the table was painted; in a layer of its own
(`will-change: transform` on the table) it is drawn once. And a chart drawn anew costs one task of about 70 ms
under the slowdown, in the middle of the reveal. So the chart is in the card from the start, on the deck's scale
with no bar, out of sight and taking no room; the reveal only gives it its bars. basalt-ui's lighter `MiniBars`
was tried in its place: 33 ms too, but its three labels stand at the ends and the middle of the card while the bars
stand together in its middle, so "1" is nowhere near its bar; `Bars` with a tick under every bar is kept.

The reveal on ten frames of the recording, 100 ms apart: the card takes its size at once, empty; the rows arrive
with the cards that played them; the chart rises from 450 ms and stands at 700 ms; the foot is written then, with
the outcome on the felt and the next steps. Before this round the foot named who should talk 400 ms before the
first card had turned.

`make arena-score ENTRY=table-fable` exits 0: 16 of 16, floor passed, no axe finding, two runs identical, compare
mode in step. Worst frame 33 ms at 9 seats and at 30 on the laptop with no long task, 50 ms on the phone with one.
Every point of round 12's table holds as it did; the stills did not change but for the back of the small card,
which has its diamond.

## Round 14

The basalt-design-reviewer read eleven shots of the panel once (by eye: the arena's shots are no `basalt-ui shot`
run, so its rubric verdict is fail-closed on the missing metrics; Craft, Expression, Communication, 1 to 5). Laptop
9 seats 4/4/4 light and dark, laptop 30 seats 3/4/4, voting 3/3/3, decided 4/3/3, consensus 3/4/3 (laptop and
wall), phone 9 seats 4/3/3, phone 30 seats 3/3/2. Its findings, and what was done; the panel after these changes
was read by its author only:

| Finding | Now |
|-|-|
| A row whose names wrap kept 4 px over and under its lines, a row of one line 12 px | The names keep 8 px over and under them at any number of lines; the card's height is counted from that, to the pixel at 9 and at 30 seats |
| After the room decided, the bars of the two ends stayed orange with no line left that says why | Once decided only the decided card keeps a colour |
| A consensus said "Decided: 8" in the foot, on the felt and in the row | A round that agreed has no foot and no chart: one blue row |
| The card was titled "Result" while people vote | "Votes" until the reveal |
| A grey bar before the row of the cards face down, which has no role yet | No bar there |
| The grey of a quiet bar in the chart was not the grey of its row's bar | One grey for both |
| The chart's baseline, the table's rules and the rows' bars started on three lines; the ticks stood 22 px over the table's head like a second head | The chart runs from rule to rule, with 8 px under its ticks |
| A card nobody played was a 2 px stub, at 30 seats a third of one vote | A gap: its tick and no mark |
| On the phone nothing says in words what orange and blue mean | The line (who should talk, or what was decided) stands under the rows; at nine seats that is below the first view, which is the head and four rows |
| A blank band of about 24 px under the one row while people vote | Unchanged: `DataPanel`'s body has a floor of 96 px (Issue 5134) |
| "Average 6.7" stands on the felt and in the foot | Unchanged: the owner asked for both places |
| "?" is the last step of a scale of numbers | Unchanged: a card without a number is drawn only when someone played it, after the numbers |
| "Average 6.7" has no colon, "Decided: 8" has one | Unchanged: both are the host's words (`messages.average`, `messages.decided`) |
| A Chinese name is drawn heavier than the Latin ones | Unchanged: the fallback face |

The code review of the round (`/review`, tier deep) found nothing important and two small things. On a wide box
only just wide enough for the panel, long next steps (German, three cards on offer) could reach the reactions at the
strip's end: the steps now stand between two equal spaces, and the one at the end never gets smaller than the
reactions, so long steps move towards the start. The "x" before a count is a sign the sheet writes, not a word of
the host's: kept, and named under Limits.

`make arena-score` exits 0 for the three entries: 16 of 16 each, floor passed, no axe finding in 13 states, two
runs identical, compare mode in step. `make check-fast` passes.

| Entry | Own code | Adds | 9 seats laptop | 30 seats laptop | 30 seats phone |
|-|-|-|-|-|-|
| table-fable | 18.4 kB | 505 kB | 33 ms, no long task | 50 ms, none | 50 ms, none |
| table-fable-chart | 18.6 kB | 514 kB | 33 ms, none | 50 ms, one | 50 ms, one |
| table-fable-dash | 18.4 kB | 336 kB | 50 ms, none | 50 ms, one | 67 ms, one |

Worst frames of the last run, median 16.7 ms everywhere. Over this entry's last four runs the worst frame was 33 ms
at 9 seats every time, 33 to 50 ms at 30 seats on the laptop and 33 to 67 ms on the phone, on a shared host; the
phone draws no chart.

| Shot | 1 rail and felt | 2 result | 3 reactions | 4 phone |
|-|-|-|-|-|
| laptop-light/9-split-reveal | holds | holds: bars for 3, 5, 8 and 13, gaps at 1, 2 and 21; four rows; "Average 6.7", "Friederike-Charlotte and Pål should talk" | holds | - |
| laptop-dark/9-voting | holds | holds: "Votes", one row, no bar before it | holds | - |
| phone-light/9-split-reveal | holds | holds: four rows whole; the line in words is under them, out of the first view | - | holds |
| phone-dark/9-voting | holds | - | - | holds |
| laptop-light/30-split-reveal | holds | holds: the rows of eight and of six names stand on two lines with room around them; the card ends at 622 of 800 px | holds | - |
| phone-light/30-split-reveal | holds | holds, limited: two rows and the first of two lines of the third, the rest scrolls | - | holds, limited |
| wall-light/16-unanimous-reveal | holds | holds: one blue row, twelve names on three lines, no foot | holds | - |
| laptop-light/9-second-vote | holds | holds: "Votes", "Round 2", "x5" | holds | - |
| laptop-light/9-unanimous-reveal | holds | holds: one blue row, no foot | holds | - |
| phone-dark/9-split-reveal | holds | holds | - | holds |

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
- `apps/arena/src/game-tokens.css`: `--fpp-rail` is a walnut between round 4's and round 5's, light and dark
  (round 6).
- `e2e/arena/compare.e2e.ts` ignores React's generated ids when it compares two copies (round 4).
- `.basalt/record.txt` is regenerated (`basalt-ui lint --stats`); `arena/package.json` and `apps/arena/package.json`
  pin basalt-ui 3.13.0.
- Imports beyond the owner's list of round 4, allowed by the `parts` root: `basalt-ui/ui/button`,
  `basalt-ui/ui/control-group`, `basalt-ui/ui/card`, `basalt-ui/ui/scroll-area`. Since round 6 this entry imports
  `basalt-ui/charts` (`Bars`), which is on that list.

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

- Issue 5213 (round 6): `DataPanel` has no place for a short chart over its table, so the body is a hand-stacked chart
  and table whose height the entry counts to the pixel (`votersHeight`), and its footer cannot arrive with the
  reveal, so the entry withholds it until the chart has risen.
- Issue 5214 (round 6): a `Bars` chart mounted during the reveal is one task of 65 to 90 ms under the 4x slowdown
  (the entry mounts it before the reveal and only fills it), and `height="fill"` kept its first measure when its
  box shrank (the entry gives a number).

## Limits

- On a 360 x 640 phone the panel under the table is 162 px high: the head and four rows of one line. A result of more
  rows, or of rows on two lines, scrolls, and so do the line in words and the card of the people who watch.
- The bar of a row is as tall as its cell, not as the row, and stands inside the cell (Issue 5133).
- A side of a split that is itself on offer names nobody to talk: "should talk" is written only when both ends are
  off the cards on offer. Where only one end is, its bar is orange and no line says why.
- While people vote the card has a blank band of about 24 px under its one row: `DataPanel`'s body floor (Issue 5134).
- The grain runs along the table, so it crosses the rail at the two round ends instead of following it.
- The "x" before a row's count is drawn by the sheet (generated content), like a card's label: a sign, not a word,
  but not the host's. `messages.tally` writes the whole tally and has no form for a count alone; a reader gets that
  tally.
- The chart costs this entry `basalt-ui/charts`: what it adds to the room's bundle went from 337 to 505 kB gzip.
- The card's height after the reveal is counted from the names (42 letters a line), not measured: a row that wraps
  where the count did not expect it leaves 20 px blank under the last row or cuts 20 px of it.
- No arena scenario ends a consensus by "vote again" or "next topic", so the cards leaving the stack were not seen;
  the same code moves them as moves the cards of a split, from another start.
- No arena scenario has a round the host did not decide on a consensus, so the single "Decide" button was not seen.
- The controls carry no icon: `lucide-react` is no dependency of the arena.
- On a phone with 27 players the two round ends give a name plate about 40 px, so six names there are cut; the panel
  writes every name whole.
- Trends against earlier rounds need two revealed rounds in the view; no arena scenario has them.
- The worst frame at 30 seats moves between 33 and 67 ms from run to run on a shared host; the median holds at
  16.7 ms.
