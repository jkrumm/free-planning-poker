# Landing challenger A: nobody sees a vote before the reveal

The record of the basalt-landing skill for `/lab/a` on the beta host (plan row land-fpp-a). The champion is `/`; the jury
(row land-fpp-jury) sets both challengers against it. English only; never in a production build.

## Brief

From `basalt-ui/docs/landing/brief-free-planning-poker.md` (read 2026-12-11), unchanged except the promise this thesis leads with.

| Field | Content |
|-|-|
| Audience | whoever runs refinement this week: scrum master, tech lead, product owner of a remote or hybrid team |
| Job | a fair estimate in the next minutes, nobody anchored by the first card they see, nobody creating an account |
| Alternative today | a freemium tool that stops at a round, player or meeting limit, or a spreadsheet; in either, someone can peek |
| Promise | nobody sees a vote before the reveal, not even your browser: the server withholds the others' cards |
| Proof objects | the real table at the reveal beside the messages one seat received in a local room (`src/data/reveal-capture.json`); the two functions in `packages/room-core/src/project.ts` that build what leaves the server, read at build time; version 1's lifetime figures with the day they were read |
| Objections | can the host peek; who holds the votes then; is it really free; do I need an account; can I keep a room private |
| One action | Start planning |

## Concept

Three theses for this promise; the row fixes the first.

1. **The wire beside the table** (built). At 1440 the headline over a wide window: the felt with seven cards face down on the
   start side, the messages this browser received on the end side, a counter of cards received at 0. The table's own
   Reveal button turns the cards and drops one message with every card into the log, the counter to 7. At 390 the
   headline, the action, then the felt with the log under it.

   ```
   1440                                               390
   | Free planning poker.                    |       | Free planning poker. |
   | Nobody sees a vote before the reveal.   |       | Nobody sees a vote   |
   | sub · [Start planning] friction         |       | sub · [Start]        |
   | +------------- window ---------------+  |       | +-- felt ---------+  |
   | | felt, 7 cards down | log  cards: 0 |  |       | | 7 cards, Reveal |  |
   | |      [Reveal]      | voted seat 1  |  |       | +-----------------+  |
   ```
2. **The network tab** (not built): the first screen is a browser's developer tools over a room, the WebSocket frames panel
   large. Refused: it is a picture of another product's interface, and a visitor who never opened the tools reads nothing.
3. **Two screens** (not built): two phones at one table, one voting, the other seeing a card back. Refused: the claim is
   about what the server sends, and two phones show only what the interface draws.

## Copy

| Where | Words | Evidence |
|-|-|-|
| Hero title (9 words) | Free planning poker. Nobody sees a vote before the reveal. | the window under it |
| Hero subline (22 words) | Not even your browser gets the others' cards until they turn. For your next refinement, with no account and no round limits. | the log beside the felt |
| Hero action | Start planning | the header's action, the same words |
| Facts | 0 cards of the others reach your browser before the reveal; version 1's users and estimates; AGPLv3 | the capture; v1-figures.ts; the licence |
| Section 2 | Two functions decide what leaves the server. | project.ts, read at build time |
| Section 3 | At the reveal, the spread comes first. | the result card, played |
| Section 4 | The same table on every phone. | the phone frame, played |
| Section 5 | Open source, so you can check every line. | licence, source, what a room keeps |
| Section 6 | Where the free plans stop. | the dated comparison of the champion |
| Close | Your next estimate starts here. | Start planning |

## Critique

One line per round: shot folder, score per axis, gates, five-second result, what changed. Fresh `basalt-site-reviewer` on
Sonnet (the rubric's calibration), five fresh agents for the five-second test; shots of `/lab/a.html`, because `shot --dist`
does not map `/lab/a` to a `build.format: 'file'` page (basalt-ui signal, issue_6962).

| Round | Shots | Message | Proof | Visual | Craft | Motion | Mobile | Action | Score | Gates | Five seconds | Changed for the next |
|-|-|-|-|-|-|-|-|-|-|-|-|-|
| 1 | shots-1 | 23 | 13 | 16 | 8 | 3 | 9 | 14 | 86 | none | 5/5 | audience in the subline; no window bar and a lower lying felt, so the felt ends at the fold; points beside the result; log in a larger size |
| 2 | shots-2 | 24 | 13 | 16 | 8 | 3 | 9 | 14 | 87 | none | 5/5 | centred hero, no dead area beside the headline; code wraps at 390; "your next refinement" |
| 3 | shots-3 | 24 | 13 | 16 | 9 | 3 | 9 | 14 | 88 | none | 5/5 | stopped: at the 88 target |

Jury, 2026-12-11 (`docs/v9/evidence/landing-round-1.md`): the champion won the pairwise (4/5 and 5/5); the challenger stays at `/lab/a`.

What would lift it further, by the reviewer: a named team that uses it (Proof), a role named in the first screen, the whole
felt above the fold at 1440, a phone picture less like the hero's table, and a shorter comparison at 390.
