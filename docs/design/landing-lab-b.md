# Landing challenger B: a fair estimate in one click and one link

The record of the basalt-landing skill for `/lab/b` on the beta host (plan row land-fpp-b). The champion is `/`; the jury
(row land-fpp-jury) sets both challengers against it. English only; never in a production build (`apps/site/src/lib/lab.ts`).

## Brief

From `basalt-ui/docs/landing/brief-free-planning-poker.md` (read 2026-12-11), unchanged except the promise this thesis leads with.

| Field | Content |
|-|-|
| Audience | whoever runs refinement this week: scrum master, tech lead, product owner of a remote or hybrid team |
| Job | a fair estimate in the next minutes, with nobody on the team creating an account |
| Alternative today | a freemium tool that stops at a round, player or meeting limit, or asks for a sign-up first; or a spreadsheet |
| Promise | one click opens a room, one link seats the team, and nothing stands between them and the vote: no account, no round limit, no install |
| Proof objects | the real table as a playable round (the champion's game, `components/landing/game.tsx`); the room with its opener alone and the room's own invite at the centre of the felt, then the team arriving (`components/landing-b/arrive.tsx`, frames from the room's reducer); the phone's table and the result card, played; the dated comparison of the free plans (`src/content/vs`); version 1's lifetime estimates with the day they were read (`src/data/v1-figures.ts`) |
| Objections | is it really free; does anyone need an account; does the team install anything; can I keep a room private; who sees the votes |
| One action | Start planning (`/room/new`); joining needs no way in on this page, an invited person arrives with the link |
| Not for | teams that need tracker sync (Jira, Linear) or reports across sprints: the comparison's last row says who is ahead there |
| Must not claim | user or rating counts of version 9, "the only", a time per estimate, anything not read from the repository or a committed snapshot |

## Concept

Three theses for this promise; the row fixes the first.

1. **One sentence, three objects** (built). The first screen is the three steps as one sentence in the head face, large,
   "Open a room. Send the link. Vote.", under the search words and the audience, "Free planning poker for agile teams." Under each step its real object:
   the action, an invite link, the line that says the team waits below. A drawn line runs from each step to the next;
   the scene plays in once on load, and the real table rises in last: the vote is the visitor's own, at the table.

   ```text
   1440
   +----------------------------------------------------------------------+
   | Free-Planning-Poker.com  Guide Docs Statistics ...  [Start planning] |
   | Free planning poker for agile teams.                                 |
   | Open a room. ——— Send the link. ——— Vote.                            |
   | [Start planning]   [link icon free-planning-poker.com/room/team-alpha]  No round limit. |
   | One click. No account.   Whoever opens it sits down.   Your team waits below. |
   | +------------------- the game: the real table, 1230 x 520 ----------+ |
   | | topic bar | felt, three bots' cards down, Reveal | votes panel     | |
   | |           hand: 1 2 3 5 8 13 21 ? coffee                          | |
   | | Topic 1 of 3  Pick your card to play the round.   Skip the round  | |
   ```

   ```text
   390
   +----------------------------+
   | Free-Planning-Poker.com [=]|
   | Free planning poker for    |
   | agile teams.               |
   | Open a room.               |
   | Send the link.             |
   | Vote.                      |
   | [Start planning]           |
   | One click. No account.     |
   | [link ... /room/team-alpha]|
   | +--- the standing table ---+|
   | | felt, bots' cards down   ||
   | | hand 1 2 3 5 8 ...       ||
   ```
2. **The link is the hero** (not built): the first screen is one large invite link in a browser's address bar, the
   table behind it. Refused: an address bar is a picture of a browser, not of the product, and the vote, the point of
   the link, stays off the first screen.
3. **The stopwatch** (not built): a round timed from the click to the reveal, the seconds counting as bots join and
   vote. Refused: a time per estimate is a number nobody can check and the brief forbids it; the motion would be ours,
   not the product's.

Chosen: thesis 1, because its first screen holds the strongest proof object the product has today, the real table as a
round the visitor plays, and every step of the promise sits beside an object that is real.

## Copy

| Where | Words | Evidence |
|-|-|-|
| Hero title (13 words, one over the copy limit to name the audience, round 3) | Free planning poker for agile teams. Open a room. Send the link. Vote. | the action, the link and the table under each step |
| Hero notes (7, 7, 7 words) | One click. No account, no sign-up form. / Whoever opens it sits down. No install. / No round limit. Your team waits below. | the action; an invite link; the game |
| Hero action | Start planning | the header's action, the same words |
| Story heading | One link seats the whole team. | three steps, each drawn by the real table |
| Story steps | You open a room. / They open the link. / Everyone votes, then the cards turn. | the felt with the room's invite, then arrivals; the phone; the result card |
| Free heading | Free means no account and no round limit. | five facts, each with its source |
| Compare heading | Where the free plans stop. | the champion's dated comparison, led by rounds and accounts |
| Questions heading | Before you send the link. | five objections from the brief |
| Close | Your next estimate is one link away. / Open a room, send the link, vote. No account, no round limit. | Start planning |

## Critique

One line per round: shot folder, score per axis, gates, five-second result, what changed. Reviewer: a fresh
`basalt-site-reviewer` per round on the landing rubric; the five-second test: five fresh agents on the four `_fold` crops.

- `shots-1`: 85 (Message 22, Proof 13, Visual 17, Craft 6, Motion 3, Mobile 9, Action 15); no gate; five-second 5/5 on what,
  who and what to click, 5/5 named no account and no install as the difference (3 said they could not compare without
  the alternatives in view). Next: the story's pictures on an inset tray as wide as the column, the arrivals felt without
  an unrelated topic, the free section's heading at the size of the blocks around it, the audience in the story's line.
- `shots-2`: 86 (Message 22, Proof 13, Visual 17, Craft 7, Motion 3, Mobile 9, Action 15); no gate. Carried: the audience
  is not named on the first screen. Next: the hero's lead names agile teams.
- `shots-3`: 89 (Message 23, Proof 13, Visual 17, Craft 8, Motion 3, Mobile 10, Action 15); no gate. Left: SiteStory is shot
  stacked, so its narrow pictures sit in wide trays (basalt-ui, filed as issue_6967); the hero's votes panel is the
  champion's game, shared; no outside proof beyond the licence and version 1's count. The fourth round is not used.

Jury, 2026-12-11 (`docs/v9/evidence/landing-round-1.md`): no pairwise win in both orders, so the champion stays; its two added questions went to the champion. The challenger stays at `/lab/b`.
