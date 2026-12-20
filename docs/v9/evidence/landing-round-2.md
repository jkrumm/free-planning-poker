# Landing round 2: the second basalt-ui release

The record of plan row land-fpp-round2, run on 2026-12-12 over the beta build (next.free-planning-poker.com), on basalt-ui 3.26.0.
It follows `basalt-ui/docs/landing/CONCEPT.md`, scores by `rubric.md` of the same folder and fixes the five weakest items of
[landing-round-1.md](landing-round-1.md). Nothing here touches production: no route, target or DNS record changed.

## Verdict

**The new page replaces the champion on the beta host.** Three fresh scorers put it at 91 (median) against 86 for the page it
replaces, with no gate hit, and ten of ten fresh judges chose it in both orders (five each). The target of 88 is met; it took two
scoring rounds of the four allowed.

## Score per axis

Medians of three fresh Sonnet scorers per round, pictures only, by the landing rubric of basalt-ui 3.26.0 (`rubric-landing.md`). The
champion is scored again today: its round-1 score (78) was another rubric, and the same page reads higher by today's.

| Axis | Before (the champion) | Round 1 of the new page | After (round 2) |
|-|-|-|-|
| Message, 25 | 22 | 23 | 24 |
| Proof, 15 | 13 | 14 | 14 |
| Visual, 20 | 18 | 18 | 19 |
| Craft, 10 | 7 | 7 | 7 |
| Motion, 5 | 3 | 3 | 3 |
| Mobile, 10 | 9 | 9 | 9 |
| Action, 15 | 15 | 15 | 15 |
| **Total (median of the three totals)** | **86** (84, 86, 88) | **87** (87, 91, 86) | **91** (91, 92, 91) |

Gates: none in any round. Motion stays at 3 because the scorers see stills; more needs recorded evidence. Craft stays at 7: the
split sections still leave empty fields beside their text, and the socket's messages still wrap inside a word at 390 px (below).

## What changed, against the five weakest items

1. **Dead areas beside the result and the phone section.** The three sections are basalt-ui `SiteSplit`s with their claim as
   check-marked points, the pictures are capped at 28rem, and the open-source tiles fill their grid. Partly met: two scorers still
   name the fields beside short text. Filed: issue_7002 (`SiteSplit` `align="start"`).
2. **No proof that others use it.** A `SiteFacts` row under the hero: version 1's users and estimations, its latest release (8.5.0, read
   from the repository's releases on 2026-12-12) and the licence, each with its source and day. The scorers move Proof from 13 to 14;
   the project has 9 stars, which are not shown.
3. **The first screen does not name the audience, and its promise is one rivals make.** The line beside the action now reads "For
   remote refinement: no sign-up, no ads, no cookie banner, and no card reaches a browser before the reveal", in all six languages.
   Every scorer's cold answer now names remote refinement and the hidden card.
4. **Type scale of the result card and the proof frames.** The result card is capped (above), the proof is the socket's messages in
   a `SiteWindow` and `SiteTranscript` on the page's own type. Not met at 390 px: the transcript wraps a line of JSON inside
   words. Filed: issue_7001 (`SiteTranscript` scroll option); a page cannot restyle the part, the lint refuses `data-slot`.
5. **The same felt table three times, and stills.** The proof section's second felt is gone; the messages are its picture. The phone
   shows the revealed table, with the decide and vote-again steps. One scorer still counts the phone as the hero's table.

## Own CSS

`landing.module.css` goes from 663 to 476 lines. The hero stays our own markup: `SiteHero` sets the actions above its children, which
puts the join link between the action and the game and pushes the last line of the round below the 900 px fold. The free plans stay our
own table: `SiteComparison`'s cells are plain strings and ours are linked sources. The questions are our own `details` again: the part's
per-question markup is about 420 bytes gzip for five, and with it the zh page was 226 bytes over its 13 kB budget (issue_7003).

The phone script was shared with `/lab/a` and `/lab/b` and the picture cap with `/lab/a`, so the challengers showed the revealed phone
(and A the capped pictures) too; they were reachable under `/lab/` until their removal on 2026-12-20, and round 1's verdicts are of their earlier look.

## Method

- **Scorers**: three `basalt-site-reviewer` agents per round, each on the `basalt-ui shot / --landing /` round of the build, with the
  brief of `brief-free-planning-poker.md`; a round is its median.
- **Pairwise**: five fresh judges per order, the champion and the new page as screenshot slices (the first screen, the desktop page and
  the phone page) under the labels A and B, no brief. Both rounds' versions won 5 of 5 in both orders (10 of 10 each). Some judges
  said they had not opened every phone slice (eight images a call); each cites the hero line, the figures row and the close.
- Shots and verdicts stay in the gitignored `apps/site/dist/jury2`.
- Not run: the five-second test (it admits a variant to a comparison; this row replaces its champion).

## Decided

- The new page replaces the champion at `/` on the beta host; revert: the commit of this row.
- The hero, the free plans table and the questions stay our own markup (above); revert: swap in the part once the filed Issue lands.
- The socket's messages, not a second felt table, are the proof section's picture; the phone's frame ends on the revealed table.
- Figures that are not the maker's own are not shown (9 stars).
