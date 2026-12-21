# Lab slot play

The landing page of tour 3 (2026-12-21), at `/lab/play` on the beta build only (`apps/site/src/lib/lab.ts`). Tour 1 (2026-12-20) built it as the playful first screen; the owner made it the base of the whole page ("ganz cool so, wie sie ist. Bisschen verspielter, bisschen mutiger") and asked for one identity across it (verdicts v10 to v19 in `docs/design/verdicts.md`). Tour 2 built the whole page; the owner called it "a good trajectory", and tour 3 changes only what he named (v20 to v32). Its words are `apps/site/src/strings.lab-play.ts`, its page and look `apps/site/src/components/lab-play/`. `/lab/calm` and `/lab/mix` stay as they were, to compare.

## The identity

The card is the page's one motif: real cards, the value in the middle and in two corners, float in a blue-lit grid round the wordmark on the white chip, lie round the demo and make up the decks you type.
The table is the stage: the demo is the room's own table on the band's rail, playing by itself until the visitor reaches for it, with a result of chip towers (one block a vote) beside it, and its felt and rail carry into the decks, the devices and the tickets.

## The page, top to bottom

- **Hero** (SiteBand night): basalt-ui's `mesh-field` (the brand's light, drifting) under a faint grid that fades from the top: v1's grid and blue, quieter (v20); no stars. Six real cards of the deck float in it (v21). The h1 is the wordmark "Free-Planning-Poker.com" (v12) on the v1 white chip, then "The simplest way to estimate story points with your team." (v23); under it "Share a link and play. No sign-up, unlimited rounds." and one call to action, "START PLANNING" in capitals, larger than any other control (v23). Under it the all-time totals of `/analytics` (votes, rounds, rooms created) counting up once with basalt-ui's `count-up`, and the day they were read (v32). From 96 rem, chip towers on the rail on both sides of the demo read as a result: one block a vote, the card on top, 2 to 13 (v21).
- **Demo** (`#demo`): the landing's game at full width, 81 rem, `client:idle`, with a "Live demo" tag; five real cards lie half under its tray from 64 rem and drift (beta `/`, v26).
- **What the room does** (`#features`): nine tiles on six columns, no corner values and no deal-in on scroll (v26). Each tile lights its edge under the pointer with basalt-ui's `border-light` (`data-basalt-follow`: basalt's site script, no island), quieter than beta `/`'s light (v18). Inside, the room moves a little: a topic and a deck's card come up in turn, reactions rise, the timer's arc sweeps, a language lights, a caret blinks after the room's name.
- **Make your own deck** (`#deck`, v25): what the room's settings take (up to 20 cards, each a number or a name of up to 8 characters with its number), shown as two decks a person might type, fruit and buildings, each as the typed line and the hand it deals on the felt. The page builds both with room-core's `parseDeck`, so a deck the room would refuse fails the build. No themed deck is offered and none is claimed.
- **Works on every device** (`#devices`, v27): the claim and "30 players at one table" over a drawn laptop whose table seats thirty, with the live phone (`SitePhoneFrame`, `client:interaction`) in front of it. The chips "Opens in the browser" and "Light or dark" are gone.
- **Use it with your planning tool** (`#tickets`, v28): Jira, Linear, Azure DevOps and GitHub by name; paste keys or links or drop a CSV export, the felt, copy as Markdown or export as CSV; Jira and Linear connections flagged "Planned", no date.
- **Open source and privacy** (`#open`, v29): one card of the page's surface with a hairline, the clone line, the ways to read on (GitHub, self-hosting, privacy policy) and six promises on the card itself; no grey panel, no grey cells.
- **Close** (SiteBand night, v30): the same light and grid, the cards, no stars; the wordmark, "Estimate your story points" (his words), "Open a room, send the link, and the team is in." and the same capitals call to action.

## The demo

- **It plays by itself** (v11): from the moment it is awake it picks the visitor's card (`NEAR_PICKS`), the bots answer, the countdown runs out, the cards turn and it rests on the outcome; after a first split it votes again once, else it opens the next topic, round after round. Its rest on an outcome is 1.8 s, half of tour 2's (v24, `AUTO_REST_MS`). The line under the table says "Demo. It plays by itself until you reach for it." with a "Take a seat" button.
- **It stops when the visitor reaches for it**: a pointer over it, focus in it or a touch hands it over; the topic it was voting on opens fresh, waiting for the visitor's card. "Take a seat" does the same and puts the focus on the hand. It never starts again on its own. With `prefers-reduced-motion: reduce` it never plays by itself.
- **While it plays it counts nothing** (no `demo_round_done`) and says nothing to a screen reader; the sound switch shows only after the visitor's own round.
- **Bots vote near the visitor** (v10): on the first topic the bots' cards are down before the page loads, a spread around a typo's estimate (2, 1, 2). On the others they wait for the visitor's card and vote within two deck places of it (`plays.ts` `NEAR_PLAYS`, `dealer.ts` `answer`): the second topic lands near, the third splits, and on the vote after the split they meet the visitor's card. A `?` or a break leaves each bot its own card. Held by `dealer.test.ts`; a browser run on 2026-12-21: a 13 on the second topic drew 13, 21 and 13.
- The landing page `/` is unchanged: it passes neither `auto` nor leaning plays.

## Taken from each

- **calm**: the bento's content and its claims, tile by tile (result card, one link, decks, topics, reactions, password, spectators, six languages). Not its "Play" tile ("overwhelming"); its "Free and open source" tile grew into the open-source section, its summary and 30-player tiles into the tickets and devices sections.
- **mix**: the denser grid with one large tile over two rows. Not its content ("viel weaker") and not its top-right chip (v16).
- **beta `/`**: the bento's finish (each picture on a canvas well, the words lined up at the foot of each tile), its edge light under the pointer and the small loops inside the tiles (as basalt-ui's own `border-light`, quieter), the cards round the demo (v26), the privacy panel and the phone with a live table, the night close with the one action. Not its centred logo, its "Pause motion" button, its deck tool or its strong hover light (v18).
- **v1 (free-planning-poker.com)**: the grid and the blue light (v20), quieter; the counted totals under the action (v32), from v9's own statistics.
- **play (tour 1)**: the night band, the floating cards, the chip towers on the rail, the turning chip, the table standing on the rail.

## Claims and their sources

| Claim on the page | Source |
|-|-|
| Free-Planning-Poker.com; the simplest way to estimate story points with your team; share a link and play | the owner, 2026-12-21, verdicts v12, v23 |
| The totals: votes, rounds and rooms created, all time, as of the day read | `/analytics` (`apps/site/src/pages/analytics.astro`): the same build snapshot (`apps/site/src/lib/stats-snapshot.ts`, `totals` and `computedAt` of `components/stats/contract.ts`); "All time" is its word (`strings.stats.en.ts`, `allTime`) |
| Estimate your story points (the close) | the owner, 2026-12-21, verdicts v23, v30 |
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
| Make your own deck: up to 20 cards, each a number or a name of up to 8 characters with its number; the number is what the statistics compare | apps/site/src/content/docs/settings.md:33; packages/room-core/src/decks.ts:42, :88-:112; apps/room/src/features/settings/custom-deck.ts |
| The two typed decks (fruit, buildings) | built at build time with `parseDeck` (page.astro): the room takes them; an emoji counts as two of the 8 units |
| Every deck also has ? and the break card | apps/site/src/content/docs/settings.md:31 |
| Jira, Linear, Azure DevOps, GitHub: paste keys or links, or drop the CSV export; each key and link stays | apps/site/src/content/docs/topics.md:21-22; packages/room-core/src/paste.ts:4, :50-:94 (links of all four), csv.ts |
| Every topic with its final value, copied as Markdown or exported as CSV | apps/site/src/content/docs/summary.md:3 |
| Planned: connections to Jira and Linear after the launch (no date) | docs/v9/STRATEGY.md:221-227 |
| Open source under the AGPL-3.0 license; Source on GitHub; the clone line | LICENSE; https://github.com/jkrumm/free-planning-poker |
| Run it yourself | apps/site/src/pages/self-hosting.astro, run by .github/workflows/selfhost.yml |
| We do not set a cookie, so no banner | docs/v9/UX.md:14 |
| Hidden votes: no card leaves the server before the reveal | docs/v9/ARCHITECTURE.md, Invariants ("a vote leaves it only after the reveal") |
| No ads | docs/v9/UX.md:12 |

Never claimed: "the only", "GDPR compliant", "no personal data", "anonymous", "no tracking", 100 players, a user count, a rating, a logo or a testimonial, v1's figures, "latest release", a competitor's name, a date for a connection. Themed decks the room would offer (fruit, skyscrapers, money) and a deck switch on the page (v17, v25) are not built: the two typed decks are what a person types into the custom deck, not decks offered. A total of users: the statistics answer has no all-time user count (`components/stats/figures.tsx`), so the page counts votes, rounds and rooms.

## Floors (2026-12-21, tour 3)

- `basalt-ui shot /lab/play.html --dist dist/beta --out shots-t3e --landing /lab/play.html --film`: 78 shots, 0 failed.
- `shot detect`: one P1, `craft-1/off-scale-radius` on basalt-ui's own `SitePhoneFrame` (issue_9001, below). Fixed on the way: the phone over the devices heading (a picture over text) and a card round the demo over its foot's link (text over text).
- Motion: the cards deal in and float once, the chip spins in and turns once, the totals count up once; loops: the demo (stopped by any reach), basalt's `mesh-field` light, the cards round the demo and the small loops in the tiles and the hands, all slow, none flashing, all off under `prefers-reduced-motion: reduce`. There is no pause control (v18 asked for none prominent).
- Page budget: `lab/play.html` 10,950 bytes of 13,312 gzip outside its islands; the landing pages unchanged (index 12,259, zh 12,945 bytes, the same as master's build).
- basalt-site-reviewer on round shots-t3c (1800 and 390, light and dark, both first-screen crops): taken, the phone over a third of the laptop's seats (it overlaps the bezel only now), the result towers missing from the 1440 first screen (small towers in the gutter from 88 rem, full size from 96 rem), the "Live demo" tag over the topic at 390 (it sits above the tray), the tool names reading as integrations ("Tickets from" before them), a card round the demo bleeding into the next section. Not taken: the hero line's ten words and the close's second line (the owner's own words, v23, v30), the cards half under the demo's tray (beta `/`'s cards round the demo, v26), the phone frame's radii (upstream).

## Upstream

- basalt-ui issue_9001: `SitePhoneFrame`'s radii (2.75 rem and 2.25 rem) fail basalt's own `shot detect` radius steps (5, 8, 10, 14), on the landing page too.
