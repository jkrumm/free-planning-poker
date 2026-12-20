# Landing round 1: the jury

The record of plan row land-fpp-jury, run on 2026-12-11 over the beta build (next.free-planning-poker.com). It follows
`basalt-ui/docs/landing/CONCEPT.md` (Choosing between variants without traffic) and scores by `rubric.md` of the same
folder. Nothing here touches production: the champion stays at `/`; the challengers were at `/lab/a` and `/lab/b` and were removed on 2026-12-20.

## Verdict

**The champion stays.** Challenger A and challenger B both fail the pairwise rule, and neither reaches the rubric's bar of 80.
The champion takes the one section four of five judges preferred in both orders: the questions and the close of the
challengers, whose two added questions (does the team install anything, who sees the votes) are now on the champion in all
six languages.

## Method

- **Judges** are fresh Sonnet agents on the Claude subscription, one agent per verdict, each seeing pictures only, under
  neutral labels (P the champion, Q challenger A, R challenger B), with no brief and no repository.
- **Pictures** are our own shots of the beta build on 2026-12-11: light scheme at 1440 × 900 (a scrolled viewport per step, so
  a sticky stage shows) and at 390 × 844 (the page in slices), plus the dark first screens for the scorers. Shots and
  verdicts stay in the gitignored `apps/site/dist/jury`.
- **A pairwise verdict** goes to five judges in each order. A win needs four of five in both orders; a tie is the champion's.

A first run of the pairwise judges and scorers saw stitched full-page shots, in which challenger B's sticky story stage is
empty (basalt-ui's SiteStory, issue_6967), and slices that did not start where they said. That run is discarded; every number
below is from the second.

## 1. Score (rubric-landing, three scorers each)

| Page | Scores | Median | Gate |
|-|-|-|-|
| Champion | 77, 78, 78 | 78 | none |
| Challenger A | 76, 79, 79 | 79 | none |
| Challenger B | 74, 77, 77 | 77 | none |

All three enter the jury (75). None reaches 80, and A sits within 3 of the bar, hence three scorers.

## 2. Five-second test (first screens at 1440 and 390, five judges each)

What it is, for whom, what is different and what to click, against the brief.

| Page | What | For whom | Different | Click |
|-|-|-|-|-|
| Champion | 5/5 | 5/5 | 5/5 | 5/5 |
| Challenger A | 5/5 | 5/5 (implied by "your next refinement") | 5/5 | 5/5 |
| Challenger B | 5/5 | 5/5 | 5/5 name no account and no install; 3 add they cannot tell more | 5/5 |

All three pass (four of five).

## 3. Blind pairwise (whole page, five judges per order)

| Pair | First page wins, first order | Second order | Result |
|-|-|-|-|
| Champion against A | champion 4/5 (champion first) | champion 5/5 (A first) | champion wins |
| Champion against B | B 5/5 (champion first) | champion 5/5 (B first) | every judge took the page it saw second: no win for either, the champion stays |

A against B was not run: neither beat the champion.

## 4. Competitor bench (first screens, four judges per pair, both orders)

Shot the same day: C1 scrumpokerplay.com, C2 theplanningpoker.com, C3 planitpoker.com. C2 showed its French page with a
consent banner over the picture. The shots are in the gitignored folder only.

| Page | Against C1 | Against C2 | Against C3 |
|-|-|-|-|
| Champion | 0 of 4 | 4 of 4 | 4 of 4 |
| Challenger A | 0 of 4 | 4 of 4 | 4 of 4 |
| Challenger B | 0 of 4 | 4 of 4 | 4 of 4 |

No page loses to all three, so none is rejected. All three lose to C1 in every verdict: its first screen holds a working
create-room form and a polished room picture, where ours hold a button that leads to the next step.

## 5. Sections (champion against each challenger, five judges per order)

Votes for the challenger's version, challenger first and champion first.

| Section | A | B |
|-|-|-|
| Hero | 0/5, 0/5 | 0/5, 0/5 |
| Middle (table, result and phone; A's code, result and phone; B's story) | 0/5, 0/5 | 0/5, 0/5 |
| Open source and free | 0/5, 0/5 | 0/5, 2/5 |
| Free plans compared | 0/5, 0/5 | 0/5, 1/5 |
| **Questions and close** | **5/5, 5/5** | **4/5, 5/5** |

One judge launch of the B ending (B shown first) failed and was not rerun: that order counts 4 of 4, which is four of five at the least.

Between the two challengers' endings B's questions won 7 of 10 (3/5 and 4/5): the judges named its install question, the
"who sees the votes" question and its closing line "No account, no round limit", and A's dark closing band.

## The five weakest items of the champion

The scorers' repeated findings, by how many of the three named them.

1. **Dead areas beside the result and the phone section** (3 of 3): half-width voids of 400 to 500 px next to a heading, at 1440.
2. **No proof that others use it** (3 of 3): no named team, star count or release; the only figures are version 1's own totals and the licence.
3. **The first screen does not name the audience, and its promise is one rivals make** (3 of 3): "no account, no round limits" is also on the first screens of two compared tools; the claim only we make, that no card reaches the browser before the reveal, is the second section.
4. **Type scale of the result card and the proof frames** (3 of 3): the result card's type is far above the hero table's, and the code and message frames wrap badly at 390.
5. **The same felt table three times** (2 of 3) and **motion that stills cannot show** (3 of 3): hero, reveal and phone read as one picture; only two small "Play the round" buttons promise motion.

Also named: the hero holds two links beside the action ("Join a room", "Skip the round"), and the comparison is a long stack at 390.

## Decided

- The champion wins a tie (the plan's). B's pairwise is a tie by position: every judge chose the page it saw second.
- The challengers' questions and close beat the champion's in both orders; the champion takes B's two added questions and keeps its own heading, close and band. Neither ending was taken whole: A's heading names the hidden vote only, B's close drops the language links the champion's close holds.
- No `/lab` index page: the losers were at `/lab/a` and `/lab/b` (removed 2026-12-20) and the champion at `/`.
