# Lab slot play

The landing page of tour 4 (2026-12-21), at `/lab/play` on the beta build only (`apps/site/src/lib/lab.ts`). Tour 1 (2026-12-20) built it as the playful first screen; the owner made it the base of the whole page ("ganz cool so, wie sie ist. Bisschen verspielter, bisschen mutiger") and asked for one identity across it (verdicts v10 to v19 in `docs/design/verdicts.md`). Tour 2 built the whole page; the owner called it "a good trajectory", and tour 3 changed only what he named (v20 to v32). On tour 3 he said "wir kommen da jetzt echt ganz gut hin"; tour 4 (v33 to v47) makes it calmer and more professional, nearer the live v1 site and the landing page `/`: less white text, less flash. Its words are `apps/site/src/strings.lab-play.ts`, its page and look `apps/site/src/components/lab-play/`. `/lab/calm` and `/lab/mix` stay as they were, to compare.

## The identity

The card is the page's motif, quietly: subtle cards drift in the night bands as on `/`, lie round the demo and make up the decks you type.
The table is the stage: the demo is the room's own table under the hero, running by itself until the visitor reaches for it, with a result of vote stacks beside it in the result card's own tones.

## The page, top to bottom

- **Hero** (SiteBand night): two spotlights from above, as v1's (v36): basalt-ui's `mesh-field` on two beams that lean in from the top corners; no grid, no stars. Six subtle cards of the deck drift in it (v36, as `/`'s). The h1 is the app icon (`public/favicon.svg`: the chip's gradient on black, v33) and the wordmark "Free-Planning-Poker.com", then "Simply estimate your story points" in the muted ink (v47, v38); under it "Share a link and estimate. No sign-up, unlimited rounds." (v34) and one call to action, "START PLANNING" in capitals with an arrow, which lifts, steps its arrow on and turns basalt's beam round its edge on hover (v35). Under it "Have an invite? Join a room" opens the join field, and a device with rooms gets "Back to …" with them (v45, the landing page's ways in). Then one figure, the estimates of `/analytics`, counting up once with its thousands separator (v37). The band fades into the page: no rail between hero and page (v39). From 88 rem the vote stacks stand on both sides of the demo: one block a vote, the card on top, in the result card's tones (warn for the lowest and the highest, who explain first; the brand for the card to offer; the rest neutral; v39).
- **Demo** (`#demo`): the landing's game at full width, 81 rem, `client:idle`, with a quiet "Live demo" tag; five subtle cards lie half under its tray from 64 rem and drift.
- **What the room does** (`#features`): nine tiles on six columns, a hairline on the page and no grey (v40); each tile lights its edge under the pointer with basalt-ui's `border-light`; inside, the room moves a little. The five reactions sit on one line.
- **Make your own deck** (`#deck`, v25, v41): what the room's settings take, as two decks a person might type: fruit and buildings, both in emoji (🛖 🏠 🏢 🏬 🏙️ 🏰), each as the typed line and the hand it deals on the felt. The page builds both with room-core's `parseDeck`, so a deck the room would refuse fails the build.
- **Works on every device** (`#devices`, v42): the claim and "30 people at one table" beside the phone alone: the live game (`client:interaction`) in one bezel flush on its edge; no laptop, no inner frame or padding.
- **Integrate your planning tool** (`#tickets`, v43): Jira, Linear, Azure DevOps and GitHub after "Tickets from"; paste keys or links or drop a CSV export, the felt, copy as Markdown or export as CSV; Jira and Linear connections flagged "Planned", no date.
- **Open source and privacy** (`#open`, v44): the landing page's privacy panel: the shield, the title, one line, the ways to read on (GitHub, self-hosting, privacy policy) and six promises in a row.
- **Guide and contact** (v44): the landing page's two cards: the planning poker guide with its five chapters, and "Reach out" with "Write me", the issues and the roadmap, in the first person (a solo developer).
- **Free plans compared** (`#compare`, v44): the landing page's table without its "Ahead of us on" column and without its dated note; every cell still links the page it was read from.
- **Close** (SiteBand night, v43): the hero again, simpler: the same light and cards, the icon and the wordmark, "Share a link and estimate", "No sign-up, unlimited rounds, open source." and the same call to action.

## The demo

- **It plays by itself** (v11): from the moment it is awake it picks the visitor's card (`NEAR_PICKS`), the bots answer, the countdown runs out, the cards turn and it rests on the outcome; after a first split it votes again once, else it opens the next topic, round after round. Its rest on an outcome is 1.8 s, half of tour 2's (v24, `AUTO_REST_MS`). The line under the table says "Demo. It runs by itself until you reach for it." with a "Take a seat" button.
- **It stops when the visitor reaches for it**: a pointer over it, focus in it or a touch hands it over; the topic it was voting on opens fresh, waiting for the visitor's card. "Take a seat" does the same and puts the focus on the hand. It never starts again on its own. With `prefers-reduced-motion: reduce` it never plays by itself.
- **While it plays it counts nothing** (no `demo_round_done`) and says nothing to a screen reader; the sound switch shows only after the visitor's own round.
- **Bots vote near the visitor** (v10): on the first topic the bots' cards are down before the page loads, a spread around a typo's estimate (2, 1, 2). On the others they wait for the visitor's card and vote within two deck places of it (`plays.ts` `NEAR_PLAYS`, `dealer.ts` `answer`): the second topic lands near, the third splits, and on the vote after the split they meet the visitor's card. A `?` or a break leaves each bot its own card. Held by `dealer.test.ts`; a browser run on 2026-12-21: a 13 on the second topic drew 13, 21 and 13.
- The landing page `/` is unchanged: it passes neither `auto` nor leaning plays.

## Taken from each

- **calm**: the bento's content and its claims, tile by tile (result card, one link, decks, topics, reactions, password, spectators, six languages). Not its "Play" tile ("overwhelming"); its "Free and open source" tile grew into the open-source section, its summary and 30-player tiles into the tickets and devices sections.
- **mix**: the denser grid with one large tile over two rows. Not its content ("viel weaker") and not its top-right chip (v16).
- **beta `/`**: the bento's words lined up at the foot of each tile, its edge light under the pointer and the small loops inside the tiles (as basalt-ui's own `border-light`, quieter), the subtle cards (v36) and the cards round the demo (v26), the privacy panel, the guide and the contact, the free plans (v44), the join field and "Back to …" (v45), the night close with the one action. Not its "Pause motion" button, its deck tool or its strong hover light (v18).
- **v1 (free-planning-poker.com)**: the spotlights from above (v36), the app icon (v33), the muted lines under a bright wordmark (v38) and the estimates under the action (v37), from v9's own statistics.
- **play (tour 1)**: the night band, the floating cards, the vote stacks.

## Claims and their sources

| Claim on the page | Source |
|-|-|
| Free-Planning-Poker.com; simply estimate your story points; share a link and estimate | the owner, 2026-12-21, verdicts v12, v34, v47 |
| The estimates (148,582 on 2026-12-21) | `/analytics` (`apps/site/src/pages/analytics.astro`): the same build snapshot (`apps/site/src/lib/stats-snapshot.ts`, `totals.votes` of `components/stats/contract.ts`): every vote of every revealed round, v1's imported (`apps/api/src/core/stat-metrics.ts`, `votes`); v1 called them estimations |
| Share a link and estimate; no sign-up, unlimited rounds, open source (the close) | the owner, 2026-12-21, verdict v34; LICENSE |
| Have an invite? Join a room; the rooms you opened on this device | the landing page's ways in (`strings.landing.en.ts`, `join`, `back`; `components/landing/ways.client.ts`, `ways.ts`: `fpp:v9:recent` of this device) |
| The vote stacks' tones | the result card's (`packages/table/src/voters.tsx`, `toneOf` and `BAR`: talk is warn, offer is the accent), through basalt-ui's `Swatch` |
| No sign-up; no account; open a room and share the link | docs/v9/UX.md:11, :14 |
| Unlimited rounds | docs/v9/UX.md:12 ("unlimited rounds and rooms") |
| It plays by itself until you reach for it | components/landing/game.tsx (`auto`) |
| The result card: who played which card, the average, who explains first | the landing's result tile (strings.landing.en.ts, `features.result`), drawn by the room's own table |
| One link seats the team | docs/v9/UX.md:11; apps/site/src/content/docs/invite-and-lock.md:3 |
| Fibonacci, modified Fibonacci, T-shirt sizes, powers of two or your own values; ? and a break card in every deck | docs/v9/UX.md:171; apps/site/src/content/docs/settings.md:24, :31; the cards are `DECKS` (packages/room-core) |
| A round needs no topic ("Untitled topic"); type one or paste a list | apps/site/src/content/docs/topics.md:14, :20 |
| Reactions | apps/site/src/content/docs/settings.md:27 |
| Password-protected rooms; the invite link carries it | apps/site/src/content/docs/invite-and-lock.md:3 |
| Spectators; vote again in one step | docs/v9/UX.md:54 |
| Timer and auto reveal | apps/site/src/content/docs/settings.md:25-26; docs/v9/UX.md:173 |
| Six languages; the room follows the browser's language | packages/i18n/locales (en, de, es, fr, zh, pt-BR); .claude/rules/strings.md |
| Works on every device: phone, tablet, laptop; the table fits the screen | docs/v9/UX.md:92-93 (the room's layout by width, a phone on its side included) |
| 30 people at one table | docs/v9/UX.md:12 ("30 players per room") |
| Make your own deck: up to 20 cards, each a number or a name of up to 8 characters with its number; the number is what the statistics compare | apps/site/src/content/docs/settings.md:33; packages/room-core/src/decks.ts:42, :88-:112; apps/room/src/features/settings/custom-deck.ts |
| The two typed decks (fruit, buildings, both emoji) | built at build time with `parseDeck` (page.astro): the room takes them; an emoji counts as two of the 8 UTF-16 units, 🏙️ (with its variation selector) as three |
| Every deck also has ? and the break card | apps/site/src/content/docs/settings.md:31 |
| Jira, Linear, Azure DevOps, GitHub: paste keys or links, or drop the CSV export; each key and link stays | apps/site/src/content/docs/topics.md:21-22; packages/room-core/src/paste.ts:4, :50-:94 (links of all four), csv.ts |
| Every topic with its final value, copied as Markdown or exported as CSV | apps/site/src/content/docs/summary.md:3 |
| Planned: connections to Jira and Linear after the launch (no date) | docs/v9/STRATEGY.md:221-227 |
| Open source under the AGPL-3.0 license; Source on GitHub | LICENSE; https://github.com/jkrumm/free-planning-poker |
| Planning poker guide and its five chapters | apps/site/src/pages/guide.astro (the anchors of `strings.landing.en.ts`, `guide`) |
| Reach out: write me (the contact form, answered by me), open an issue, see the roadmap | apps/site/src/pages/contact.astro, roadmap.astro; the GitHub issues; one developer, so "me" (v44) |
| Free plans compared: each cell | the fact of `apps/site/src/content/vs/<tool>.md` that names the cell's column, linked, read 2026-12-09 to 2026-12-11; our row `apps/site/src/data/compare-ours.ts`. "Not stated" stays wherever that fact says the tool's page says nothing (ads: Parabol, PlanITpoker, Planning Poker Online, Scrum Poker Online, The Planning Poker; people a room: Parabol); none of them says "none", so no cell was changed to it |
| Run it yourself | apps/site/src/pages/self-hosting.astro, run by .github/workflows/selfhost.yml |
| We do not set a cookie, so no banner | docs/v9/UX.md:14 |
| Hidden votes: no card leaves the server before the reveal | docs/v9/ARCHITECTURE.md, Invariants ("a vote leaves it only after the reveal") |
| No ads | docs/v9/UX.md:12 |

Never claimed: "the only", "GDPR compliant", "no personal data", "anonymous", "no tracking", 100 players, a user count, a rating, a logo or a testimonial, v1's figures, "latest release", a competitor's name, a date for a connection. Themed decks the room would offer (fruit, skyscrapers, money) and a deck switch on the page (v17, v25) are not built: the two typed decks are what a person types into the custom deck, not decks offered. A total of users (v37): `/api/stats` has no all-time count of people. `/api/stats/history` has `estimatorsNew` a day from 2024-01-19 (v1's first imported day), which sums to 7,455 on 2026-12-21, but it is no true count: a device counts as new again after 13 months without a visit (`docs/v9/evidence/stats-rollups.md`, device memory), and a v1 user who comes to v9 is a new device. So the page shows the estimates alone, and a users figure waits for an API row that counts people once.

## Floors (2026-12-21, tour 4)

- `basalt-ui shot /lab/play.html --dist dist/beta --out shots-t4e --landing /lab/play.html --film`: 98 shots, 0 failed.
- `shot detect`: no findings (score 100); issue_9001's P1 is gone with `SitePhoneFrame`. Fixed on the way: the join summary under the 24 px hit floor, the comparison's short links at 390, the bezel's radius step on the game.
- Motion: the cards deal in and float once, the estimates count up once, the call to action lifts on hover; loops: the demo (stopped by any reach), basalt's `mesh-field` beams, the cards round the demo and the small loops in the tiles and the hands, all slow, none flashing, all off under `prefers-reduced-motion: reduce`. There is no pause control (v18 asked for none prominent).
- Page budget: `lab/play.html` 13,111 bytes of 13,312 gzip outside its islands; the landing pages unchanged (index 12,260, zh 12,953 bytes). The ways in are now a chunk both pages import (`test/script-allowlist.ts`), one request more after the first paint, gone with the lab slot.
- basalt-site-reviewer on shots-t4e (1800 and 390, light and dark, both first-screen crops): no finding taken. Not taken: the phone as a frame in a frame (the inner line is the game's own edge, flush in the one bezel; v42 asked for that), the free plans' "Not stated" and lead-in (each checked against its source above; the owner dropped the note), the result card's stripes (the room's own card, `packages/table`), the four tools beside "Planned" (paste and CSV work for all four today), the privacy panel's border (`/`'s, v44), the hero's greys (v1's, v38), the stacks near the edge at 1440 (the gutter is 72 px), the cards half under the demo (`/`'s, v26).

## Upstream

- basalt-ui issue_9063: `count-up` drops the thousands separator while it counts; the page counts only the leading group (page.astro names the seam).
- basalt-ui issue_9064: `SitePhoneFrame` has no flush variant (an inner frame and 24 px of padding); the page draws one bezel as an outline instead. Its radii are issue_9001.
- basalt-ui issue_9065: no animated call to action within the tokens; the page uses a lift, the arrow and `border-beam-hover`.
- basalt-ui issue_9066: `mesh-field` cannot be aimed; the spotlights are two masked `mesh-field` beams.
