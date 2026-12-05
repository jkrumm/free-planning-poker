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
