# The landing page

The landing page `/` and its five translations (`/de`, `/es`, `/fr`, `/zh`, `/pt-br`, drafts on the beta host until a speaker has read them), since the final round of the design sitting (2026-12-21, verdict v55: "make that the new landing page"). It began as lab slot play: tour 1 (2026-12-20) built it as the playful first screen; the owner made it the base of the whole page ("ganz cool so, wie sie ist. Bisschen verspielter, bisschen mutiger") and asked for one identity across it (verdicts v10 to v19 in `docs/design/verdicts.md`). Tour 2 built the whole page, tour 3 changed what he named (v20 to v32), tour 4 made it calmer and nearer v1 (v33 to v47), the final round (v48 to v54) fixed his last points before it replaced the old landing page, and his tour of the live page (v56 to v66) brought back v1's spotlights; the lab slots calm, mix and play are gone. Its words are `apps/site/src/strings.landing.<locale>.ts`, its page and look `apps/site/src/components/landing/` (`page.astro`, `page.module.css`).

## The identity

The card is the page's motif, quietly: subtle cards drift in the night bands as on `/`, lie round the demo and make up the decks you type.
The table is the stage: the demo is the room's own table under the hero, running by itself until the visitor reaches for it, with a result of vote stacks beside it in the result card's own tones.

## The greys and the one hue (v68)

Below the first screen the eye goes to one phrase a tile: in each of the nine bento tiles the title stands in the full ink, and what its picture says (the link's room, the decks' card values, the topics, the password, the countdown) is muted, as the text under it is. A topic or a deck's card still comes up to the full ink in turn (motion unchanged). The result card is the room's own table and keeps its inks. The brand ink marks the lead icons only: the privacy shield and the icons heading the guide and the contact cards. The first screen stays as v67 left it: users, estimates and their caption quiet on purpose.

## The page, top to bottom

- **Hero** (SiteBand night): v1's spotlights, exactly (v56): per side three radial beams turned 45 degrees from the top corners, 1 to 4 % of the night band's brand ink, fading in over 5 s and swaying 170 px over 9 s in opposite phase, over v1's faint grid (the ink at 1.2 % on 8 steps, fading out downwards), drawn by basalt-ui's `spotlight` class. Six subtle cards drift in the gutters, their value in the middle only, as the game's cards (v49). The h1 is the app icon (`public/favicon.svg`, v33) over the wordmark "Free-Planning-Poker.com", both on the middle axis, the wordmark falling from the full ink to the faint one as v1's does, then "Estimate your story points" in the muted ink, and everything below it but the actions in the faint ink (v67, v57, v38); under it "Share a link and plan. No sign-up, unlimited rounds." (v57). The call to action "START PLANNING" in capitals with an arrow neither lifts nor changes its fill on hover: basalt's beam turns round its edge and the arrow steps on (v51). Beside it "Join existing room" is a second button that opens the join field (v58), and a device with rooms gets "Back to …" with them as chips, its line held open from the first paint so nothing jumps (v45, v52, v60). Then, as on v1, the caption "Loved by agile teams worldwide" over the totals of `/analytics`, each a small label in capitals over its figure: Estimates, and Users once the API answers it (v53, v59, `docs/plan/analytics/done/an-users-total.yaml`), each total counting up once with its language's separator. The totals and the band's grey edge come in with the hero (v60). The band ends on that edge (v50), and from 88 rem the vote stacks stand on it on both sides of the demo: one block a vote, the card on top, in the result card's tones (warn for the lowest and the highest, who explain first; the brand for the card to offer; the rest neutral; v39).
- **Demo** (`#demo`): the landing's game at full width, 81 rem, its wide table 580 px tall, `client:idle`, with the tilted "Live demo" badge of tours 2 and 3 (v50) and no bar under the table (v61); it stands from the first paint, not rising in (v61); five subtle cards lie half under its tray from 64 rem and drift.
- **Feature-packed** (`#features`, v62): the heading alone over nine tiles on six columns, a hairline on the page and no grey (v40, v54: "really like the Bento Grid how it is now"); each tile lights its edge under the pointer with basalt-ui's `border-light`; inside, the room moves a little. The five reactions sit on one line. Under it, at its end, a small "Pause motion" control (WCAG 2.2.2; never prominent, v18).
- **Make your own deck** (`#deck`, v25, v41, v54): what the room's settings take, as two decks a person might type, each one family of emoji: fruit (🫐 🍒 🍎 🥥 🍍 🍉) and animals by size (🐭 🐰 🐶 🐴 🐘 🐋), each as the typed line and the hand it deals on the felt; the two cards light their edge as the bento's (v64). Both are room-core's `THEMED_DECKS`, built by its `parseDeck`, so a deck the room would refuse fails the build.
- **Works on every device** (`#devices`, v42, v63): the claim and "30 people at one table" next to a phone with its bezel and notch, the live game (`client:interaction`) on its screen; left out under 48 rem, where the demo itself runs on the phone.
- **Integrate your planning tool** (`#tickets`, v43): Jira, Linear, Azure DevOps and GitHub after "Tickets from"; paste keys or links or drop a CSV export, copy as Markdown or export as CSV, two cards that light their edge as the bento's, no felt between them (v64); Jira and Linear connections flagged "Planned", no date.
- **Open source and privacy** (`#privacy`, v1's anchor, v44): the shield, the title, one line, the ways to read on (GitHub, self-hosting, privacy policy) and six promises in a row.
- **Guide and contact** (v44): the planning poker guide with its five chapters, and "Reach out" with "Write me", the issues and the roadmap, in the first person (a solo developer).
- **Planning poker compared** (`#compare`, v44, v65): without an "Ahead of us on" column and without a dated note; every cell links the page it was read from, and no cell says "Not stated".
- **Close** (SiteBand night, v43): the hero again, simpler, under the same v1 spotlights (v56): the icon and the wordmark, "Share a link and plan", "No sign-up, unlimited rounds, open source." and the same call to action; under it the published languages once more than one is published.

## The demo

- **No bar under the table** (v61): how a round came out is said to a screen reader only; the way to a real room is the hero's action above it.
- **It plays by itself** (v11): from the moment it is awake it picks the visitor's card (`NEAR_PICKS`), the bots answer, the countdown runs out, the cards turn and it rests on the outcome; after a first split it votes again once, else it opens the next topic, round after round. Its rest on an outcome is 1.8 s, half of tour 2's (v24, `AUTO_REST_MS`).
- **It stops when the visitor reaches for it**: a pointer over it, focus in it or a touch hands it over; the topic it was voting on opens fresh, waiting for the visitor's card. It never starts again on its own. With `prefers-reduced-motion: reduce` it never plays by itself.
- **While it plays it counts nothing** (no `demo_round_done`) and says nothing to a screen reader; it plays no sound.
- **Bots vote near the visitor** (v10): on the first topic the bots' cards are down before the page loads, a spread around a typo's estimate (2, 1, 2). On the others they wait for the visitor's card and vote within two deck places of it (`plays.ts` `NEAR_PLAYS`, `dealer.ts` `answer`): the second topic lands near, the third splits, and on the vote after the split they meet the visitor's card. A `?` or a break leaves each bot its own card. Held by `dealer.test.ts`; a browser run on 2026-12-21: a 13 on the second topic drew 13, 21 and 13.

## Taken from each

- **calm**: the bento's content and its claims, tile by tile (result card, one link, decks, topics, reactions, password, spectators, six languages). Not its "Play" tile ("overwhelming"); its "Free and open source" tile grew into the open-source section, its summary and 30-player tiles into the tickets and devices sections.
- **mix**: the denser grid with one large tile over two rows. Not its content ("viel weaker") and not its top-right chip (v16).
- **the old landing page `/`** (until 2026-12-21): the bento's words lined up at the foot of each tile, its edge light under the pointer and the small loops inside the tiles (as basalt-ui's own `border-light`, quieter), the subtle cards (v36) and the cards round the demo (v26), the privacy panel, the guide and the contact, the free plans (v44), the join field and "Back to …" (v45), the night close with the one action. Not its "Pause motion" button, its deck tool or its strong hover light (v18).
- **v1 (free-planning-poker.com)**: the spotlights from above (v36), the app icon (v33), the muted lines under a bright wordmark (v38) and the estimates under the action (v37), from v9's own statistics.
- **play (tour 1)**: the night band, the floating cards, the vote stacks.

## Claims and their sources

| Claim on the page | Source |
|-|-|
| Free-Planning-Poker.com; estimate your story points; share a link and plan | the owner, 2026-12-21, verdicts v12, v34, v57 |
| Users (shown once `/api/stats` answers `totals.users`) | `totals.users`: v1's count of `fpp_users` plus the devices new since (`docs/v9/evidence/import-rehearsal.md`); the label and v1's caption "Loved by agile teams worldwide" are v53 |
| Estimates | `/analytics` (`apps/site/src/pages/analytics.astro`): the same build snapshot (`apps/site/src/lib/stats-snapshot.ts`, `totals.estimates` of `components/stats/contract.ts`): everybody at the table in every revealed round, spectators included, v1's imported (`apps/api/src/core/stat-metrics.ts`, `votes` and `spectator_seats`); v1 called them estimations and counted the same people (the owner, 2026-12-22: spectators count) |
| Share a link and plan; no sign-up, unlimited rounds, open source (the close) | the owner, 2026-12-21, verdicts v34, v57; LICENSE |
| Join existing room; Back to … with this device's rooms | the landing page's ways in (`strings.landing.en.ts`, `join`, `back`; `components/landing/ways.client.ts`, `ways.ts`: `fpp:v9:recent` of this device) |
| The vote stacks' tones | the result card's (`packages/table/src/voters.tsx`, `toneOf` and `BAR`: talk is warn, offer is the accent), through basalt-ui's `Swatch`, one a stack cut into a block a vote |
| No sign-up; no account; open a room and share the link | docs/v9/UX.md:11, :14 |
| Unlimited rounds | docs/v9/UX.md:12 ("unlimited rounds and rooms") |
| The result card: who voted which card, the average, who explains first | the landing's result tile (strings.landing.en.ts, `features.result`), drawn by the room's own table |
| One link seats the team | docs/v9/UX.md:11; apps/site/src/content/docs/invite-and-lock.md:3 |
| Fibonacci, modified Fibonacci, T-shirt sizes, powers of two or your own values; ? and a break card in every deck | docs/v9/UX.md:171; apps/site/src/content/docs/settings.md:24, :31; the cards are `DECKS` (packages/room-core) |
| A round needs no topic ("Untitled topic"); type one or paste a list | apps/site/src/content/docs/topics.md:14, :20 |
| Reactions | apps/site/src/content/docs/settings.md:27 |
| Password-protected rooms; the invite link carries it | apps/site/src/content/docs/invite-and-lock.md:3 |
| Spectators; vote again in one step | docs/v9/UX.md:54 |
| Timer and auto reveal | apps/site/src/content/docs/settings.md:25-26; docs/v9/UX.md:173 |
| Six languages; the room follows the browser's language | packages/i18n/locales (en, de, es, fr, zh, pt-BR); .claude/rules/strings.md |
| Works on every device: phone, tablet, laptop; the table fits the screen | docs/v9/UX.md:92-93 (the room's layout by width, a phone on its side included) |
| 30 people at one table; 30 people a room (the free plans) | docs/v9/UX.md:12 ("30 players per room") |
| Make your own deck: up to 20 cards, each a number or a name of up to 8 characters with its number; the number is what the statistics compare | apps/site/src/content/docs/settings.md:33; packages/room-core/src/decks.ts:42, :88-:112; apps/room/src/features/settings/custom-deck.ts |
| The two typed decks (fruit, animals, each one family of emoji) | `THEMED_DECKS` (packages/room-core/src/themed-decks.ts), which the room's settings offer too; each emoji is one code point, two of the 8 UTF-16 units |
| Jira, Linear, Azure DevOps, GitHub: paste keys or links, or drop the CSV export; each key and link stays | apps/site/src/content/docs/topics.md:21-22; packages/room-core/src/paste.ts:4, :50-:94 (links of all four), csv.ts |
| Every topic with its final value, copied as Markdown or exported as CSV | apps/site/src/content/docs/summary.md:3 |
| Planned: connections to Jira and Linear after the launch (no date) | docs/v9/STRATEGY.md:221-227 |
| Open source under the AGPL-3.0 license; Source on GitHub | LICENSE; https://github.com/jkrumm/free-planning-poker |
| Planning poker guide and its five chapters | apps/site/src/pages/guide.astro (the anchors of `strings.landing.en.ts`, `guide`) |
| Reach out: write me (the contact form, answered by me), open an issue, see the roadmap | apps/site/src/pages/contact.astro, roadmap.astro; the GitHub issues; one developer, so "me" (v44) |
| Free plans compared: each cell | the fact of `apps/site/src/content/vs/<tool>.md` that names the cell's column, linked, read 2026-12-09 to 2026-12-11, the ads cells 2026-12-21; our row `apps/site/src/data/compare-ours.ts`. Ads (v65): a browser check on 2026-12-21 opened a free room of PlanITpoker, Planning Poker Online, Scrum Poker Online and The Planning Poker as an anonymous visitor and read its network: none showed an ad or loaded an ad network; Planning Poker Online loads Google Ads and LinkedIn tags once its cookie banner is accepted ("None seen; ad trackers"); Parabol's site and sign-in showed none, its meetings need an account and were not opened ("None seen outside meetings"). People a room, Parabol: "Unlimited users a team", its pricing page's "Unlimited Users" counted per team, as its fact says; no figure per meeting is stated |
| Run it yourself | apps/site/src/pages/self-hosting.astro, run by .github/workflows/selfhost.yml |
| We do not set a cookie, so no banner | docs/v9/UX.md:14 |
| Hidden votes: no card leaves the server before the reveal | docs/v9/ARCHITECTURE.md, Invariants ("a vote leaves it only after the reveal") |
| No ads | docs/v9/UX.md:12 |

Never claimed: "the only", "GDPR compliant", "no personal data", "anonymous", "no tracking", 100 players, a user count of our own making, a rating, a logo or a testimonial, v1's figures, "latest release", a competitor's name, a date for a connection. A deck switch on the page (v17, v25) is not built. The room's settings offer the two typed decks since 2026-12-22 (`THEMED_DECKS`, one source for both); the page still shows them as decks a person types, and names no offer. A total of users (v37, v53) is `/api/stats`'s `totals.users`, v1's definition (one device that opened the app), answered once a v1 import has stored v1's count. `/api/stats/history` has `estimatorsNew` a day from 2024-01-19 (v1's first imported day), which sums to 7,455 on 2026-12-21, but it is no true count: a device counts as new again after 13 months without a visit (`docs/v9/evidence/stats-rollups.md`, device memory), and a v1 user who comes to v9 is a new device; a v1 device that opened v1 without voting is in both. So the page never sums that series: it renders Users only when the answer carries `totals.users` (`components/stats/contract.ts`, optional).

## Floors (2026-12-21, final round)

- Shots: `basalt-ui shot / --dist dist/beta --out shots-f2 --landing /` and `shot /de.html … --out shots-f2-de`: 114 shots each, 0 failed (1440 and 1800, 390, light and dark).
- Page budget, gzip outside islands (`test/budget.site.test.ts`, 13,312): beta build en 12,433, de 12,890, es 12,822, fr 12,981, zh 13,250, pt-BR 12,763; fixture-production en 12,101, de 12,481. To fit, the icons became masks in `icon.module.css`, the guide's numbers and the arrows CSS, a stack one swatch cut into blocks, the table's caption its heading (`aria-labelledby`), and the deck's note (the decks tile says it) went; zh's longest lines were tightened. Users adds about 50 bytes in zh when the API answers it.
- Lighthouse (`make lab-site`, median of 3): `/` mobile LCP 1,505 ms, CLS 0, TBT 117 ms; desktop LCP 366 ms, CLS 0, TBT 0 ms. The demo hydrates on idle, inside the TBT budget.
- Motion: the cards deal in and float once, the totals count up once, the beam turns round the action on hover; loops (the demo until reached, the cards round the demo, the small loops in the tiles and the hands) are slow, none flashing, all off under `prefers-reduced-motion: reduce`, and the "Pause motion" control under the bento rests them all (WCAG 2.2.2).
- basalt-site-reviewer on shots-f2 and shots-f2-de: taken, the German, Spanish, French and Portuguese first demo topics shortened (cut at 390) and a ticket key kept on one line. Not taken: the free plans' links and missing lead-in (v44: the owner dropped the dated note; each cell links its source), the privacy panel's frame (`/`'s, v44), the custom deck's corner numbers (an emoji card needs its value; v49 is the floating cards), the grey mouse and elephant on a dark card (the brief's family), the result card's stripes (the room's own card), the call to action's hover beam not caught by the hover shot (basalt's `border-beam-hover`), the monospaced comma.

## Upstream

- basalt-ui issue_9063 (fixed in 3.41.0): `count-up` dropped the thousands separator while it counted; each total is one `count-up`, and a language whose separator is not a comma redefines `basalt-count-separator` in the page.
- basalt-ui issue_9065 (fixed in 3.41.0 as `cta-shine`, not used): the page uses `border-beam-hover` and the arrow.
- basalt-ui issue_9066 and issue_9228 (both settled by 3.42.0): its `spotlight` class draws v1's beams, and the page uses it.
