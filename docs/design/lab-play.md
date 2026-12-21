# Lab slot play

The landing page of tour 2 (2026-12-21), at `/lab/play` on the beta build only (`apps/site/src/lib/lab.ts`). Tour 1 (2026-12-20) built it as the playful first screen; the owner made it the base of the whole page ("ganz cool so, wie sie ist. Bisschen verspielter, bisschen mutiger") and asked for one identity across it (verdicts v10 to v19 in `docs/design/verdicts.md`). Its words are `apps/site/src/strings.lab-play.ts`, its page and look `apps/site/src/components/lab-play/`. `/lab/calm` and `/lab/mix` stay as they were, to compare.

## The identity

The card is the page's one motif: the wordmark Free-Planning-Poker.com turns in on the white chip under a night sky of the deck's cards, and every tile and panel below is a card with its value in two corners, dealt in as it scrolls into view.
The table is the stage: the demo is the room's own table standing on the band's rail and playing rounds by itself until the visitor reaches for it, and the felt, the rail and the chip stacks carry its colours into the hero, the devices and the tickets.

## The page, top to bottom

- **Hero** (SiteBand night): the h1 is the wordmark "Free-Planning-Poker.com" (the owner's spelling, v12) on the v1 white chip, then "The simplest way to estimate with your team."; under it "Share a link and play. No sign-up, unlimited rounds." and one button, "Start planning" to `/room/new`. No "Always free", no second button, no pill, no "Pause motion". Tour 1's emphasis on "play" is gone ("es ist ja kein Spiel"). Six cards of the deck in the sky, chip towers on both sides of the rail.
- **Demo** (`#demo`): the landing's game (`components/landing/game.tsx`, imported) at full width, 81 rem, so the lying table draws at zoom 1 from 1440 px; a "Live demo" tag on its edge. It is `client:idle` here, so it wakes without a reach and plays by itself (below).
- **What the room does** (`#features`): calm's content in play's boldness, nine card tiles on six columns with no hole: the result card (two rows), one link, decks, topics (optional), reactions, password, spectators, timer and auto reveal, six languages.
- **Works on every device** (`#devices`): a second live game in basalt-ui's `SitePhoneFrame` (`client:interaction`) beside a card with a phone, a tablet and a laptop drawn with the felt on their screens, "30 players at one table" and three facts.
- **Tickets in, estimates out** (`#tickets`): paste or import on the left, the felt in the middle, copy or export on the right, and a dashed "Planned" flag for Jira and Linear connections, with no date.
- **Open source and privacy** (`#open`): one bold card with the clone line, the ways to read on (GitHub, self-hosting, privacy policy) and six promises.
- **Close** (SiteBand night): the wordmark again, "Your next estimate starts here" and "Start planning".

## The demo

- **It plays by itself** (v11): from the moment it is awake it picks the visitor's card (`NEAR_PICKS`), the bots answer, the countdown runs out, the cards turn and it rests on the outcome; after a first split it votes again once, else it opens the next topic, round after round. The line under the table says "Demo. It plays by itself until you reach for it." with a "Take a seat" button.
- **It stops when the visitor reaches for it**: a pointer over it, focus in it or a touch hands it over; the topic it was voting on opens fresh, waiting for the visitor's card. "Take a seat" does the same and puts the focus on the hand. It never starts again on its own. With `prefers-reduced-motion: reduce` it never plays by itself.
- **While it plays it counts nothing** (no `demo_round_done`) and says nothing to a screen reader; the sound switch shows only after the visitor's own round.
- **Bots vote near the visitor** (v10): on the first topic the bots' cards are down before the page loads, a spread around a typo's estimate (2, 1, 2). On the others they wait for the visitor's card and vote within two deck places of it (`plays.ts` `NEAR_PLAYS`, `dealer.ts` `answer`): the second topic lands near, the third splits, and on the vote after the split they meet the visitor's card. A `?` or a break leaves each bot its own card. Held by `dealer.test.ts`; a browser run on 2026-12-21: a 13 on the second topic drew 13, 21 and 13.
- The landing page `/` is unchanged: it passes neither `auto` nor leaning plays.

## Taken from each

- **calm**: the bento's content and its claims, tile by tile (result card, one link, decks, topics, reactions, password, spectators, six languages). Not its "Play" tile ("overwhelming"); its "Free and open source" tile grew into the open-source section, its summary and 30-player tiles into the tickets and devices sections.
- **mix**: the denser grid with one large tile over two rows. Not its content ("viel weaker") and not its top-right chip (v16).
- **beta `/`**: the bento's finish (each picture on a canvas well, the words lined up at the foot of each tile, element-styled tiles inside the page budget), its privacy panel and the phone with a live table, its night close with the one action. Not its centred logo, its "Pause motion" button, its deck tool or its strong hover light (a 4 px lift here) (v18).
- **play (tour 1)**: the night band, the stars, the floating cards, the chip towers on the rail, the turning chip, the table standing on the rail.

## Claims and their sources

| Claim on the page | Source |
|-|-|
| Free-Planning-Poker.com; the simplest way to estimate with your team; share a link and play | the owner, 2026-12-21, verdicts v12 |
| No sign-up; no account; open a room and share the link | docs/v9/UX.md:11, :14 |
| Unlimited rounds | docs/v9/UX.md:12 ("unlimited rounds and rooms") |
| It plays by itself until you reach for it | components/landing/game.tsx (`auto`) |
| The result card: who played which card, the average, who explains first | the landing's result tile (strings.landing.en.ts, `features.result`), drawn by the room's own table |
| One link seats the team | docs/v9/UX.md:11; apps/site/src/content/docs/invite-and-lock.md:3 |
| Fibonacci, modified Fibonacci, T-shirt sizes, powers of two or your own values; ? and a break card in every deck | docs/v9/UX.md:171; apps/site/src/content/docs/settings.md:24, :31; the cards are `DECKS` (packages/room-core) |
| A round needs no topic ("Untitled topic"); type one or paste a list | apps/site/src/content/docs/topics.md:14, :20 |
| Reactions | apps/site/src/content/docs/settings.md:27 |
| Password-protected rooms; the invite link carries it | apps/site/src/content/docs/invite-and-lock.md:3 |
| Spectators; play again in one step | docs/v9/UX.md:54 |
| Timer and auto reveal | apps/site/src/content/docs/settings.md:25-26; docs/v9/UX.md:173 |
| Six languages; the room follows the browser's language | packages/i18n/locales (en, de, es, fr, zh, pt-BR); .claude/rules/strings.md |
| Works on every device: phone, tablet, laptop; the table fits the screen | docs/v9/UX.md:92-93 (the room's layout by width, a phone on its side included) |
| 30 players at one table | docs/v9/UX.md:12 ("30 players per room") |
| Opens in the browser, nothing to install | the room is the web app at `/room/<slug>` (AGENTS.md, Repo map: apps/room) |
| Light or dark, as each person picks | apps/site/src/content/docs/light-and-dark.md:12 |
| Paste ticket keys or links, or drop the CSV export of Jira, Linear, GitHub or Azure DevOps; each key and link stays | apps/site/src/content/docs/topics.md:21-22; packages/room-core/src/paste.ts, csv.ts |
| Every topic with its final value, copied as Markdown or exported as CSV | apps/site/src/content/docs/summary.md:3 |
| Planned: connections to Jira and Linear after the launch (no date) | docs/v9/STRATEGY.md:221-227 |
| Open source under the AGPL-3.0 license; Source on GitHub; the clone line | LICENSE; https://github.com/jkrumm/free-planning-poker |
| Run it yourself | apps/site/src/pages/self-hosting.astro, run by .github/workflows/selfhost.yml |
| We do not set a cookie, so no banner | docs/v9/UX.md:14 |
| Hidden votes: no card leaves the server before the reveal | docs/v9/ARCHITECTURE.md, Invariants ("a vote leaves it only after the reveal") |
| No ads | docs/v9/UX.md:12 |

Never claimed: "the only", "GDPR compliant", "no personal data", "anonymous", "no tracking", 100 players, a user count, a rating, a logo or a testimonial, v1's figures, "latest release", a competitor's name, a date for a connection. The decks the owner wished for (fruit, skyscrapers, money, a deck switch on the page, v17) are a room feature not built: not shown, not claimed.

## Floors (2026-12-21)

- `basalt-ui shot /lab/play.html --dist dist/beta --out shots-t2h --landing /lab/play.html --film`: 72 shots, 0 failed.
- `shot detect`: one P1, `craft-1/off-scale-radius` on basalt-ui's own `SitePhoneFrame` (44 px and 36 px, not a radius step), filed upstream. Fixed on the way: a 92 px overflow at 390 (the devices picture), the wordmark's glyphs 3 px over the hero's box, two nested radii without a padding of their radius.
- Film: the copy and the frame are in place from the first frame; the chip spins in and turns once, the cards deal in and float once, all within five seconds; the cards of the page deal in on scroll. Nothing else loops: the demo is the one loop, stopped by its button and by any reach.
- Page budget: `lab/play.html` 10170 bytes of 13,312 gzip outside its islands; the landing pages unchanged (index 12,258, zh 12,944 bytes).
- basalt-site-reviewer on round shots-t2g (1800 and 390, light and dark, and both first-screen crops): taken, the demo's double frame (the game's own tray is the frame now), the devices picture too small over a void (larger, and shown from 48 rem), the chip towers clipped to slivers beside the 81 rem demo (shown from 96 rem), the corner values too faint. Not taken: the rail under the bands (the table's floor, part of the identity), the result card's coloured row edges (`@fpp/table`'s own), the phone frame's radii (upstream).

## Upstream

- basalt-ui issue_9001: `SitePhoneFrame`'s radii (2.75 rem and 2.25 rem) fail basalt's own `shot detect` radius steps (5, 8, 10, 14), on the landing page too.
