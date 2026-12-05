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
