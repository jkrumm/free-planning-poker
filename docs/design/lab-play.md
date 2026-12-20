# Lab slot play

The playful end of the design sitting of 2026-12-20, at `/lab/play` on the beta build only (`apps/site/src/lib/lab.ts`). Its words are `apps/site/src/strings.lab-play.ts`, its page and look `apps/site/src/components/lab-play/`.

## Position and reference

- Axis: how playful the first screen is. This slot is the far end: the table in a game world, one highlighted word, "try it" in the hero.
- Reference: Kizupi (shelf P-07, `sheet/O-kizupi`). Taken from it: a night sky across the whole first screen, a very large two-line promise centred over it with one word set on its own block, two buttons and a small pill under them, a world object (its planet: here the white chip) beside the promise, and the scene's ground at the first screen's foot. Not taken: its words, marks, characters, pixel art or pictures.

## What the first screen holds

- SiteBand's night tone with two irregular star fields, the white chip of version 1 as the moon (home.module.css draws it), six cards of the deck floating in the sky (from 64 rem).
- The h1 "Free planning poker. Share a link and play." with "play" dealt on a tilted card: the raised surface, an ink edge, the word in the brand's ink (stylelint refuses a brand fill as a background).
- "Start planning" to `/room/new`, "Try a round" to the table (`#play`), and the pill "No ads, no banner, open source".
- The landing's game island (`components/landing/game.tsx`, imported unchanged, `HERO_PLAYS`) standing on a skyline of chip towers in the table's felt and rail, the brand and the page's ink, with two speech bubbles: "Three teammates have voted" and "Your turn: pick a card". Both are true of the HTML's table: the bots' cards are down and it waits for the visitor's. They hide once the visitor reaches the table (the island wakes and drops its `ssr` attribute, before any move), so they never speak over a later state; with no script the table stays as the HTML has it and so do they.
- Below it one bento of eleven tiles, each a claim with a picture in HTML and CSS. Nothing else below.
- Motion: the cards deal in and float, the stars twinkle, the word lands on its card, the bubbles pop in; the chip spins in and turns. All inside `prefers-reduced-motion: no-preference`. A "Pause motion" control (a checkbox in a label, so it works with no script) stops every loop; it is hidden where nothing moves.

## Claims and their sources

| Claim on the page | Source |
|-|-|
| Free; free, and it stays free | docs/v9/UX.md:12 ("nothing paid"); the owner, 2026-12-20: "wir sind und bleiben kostenlos" |
| The simplest way to run planning poker | the owner's promise, docs/design/verdicts.md v1 |
| No sign-up; nobody signs up or makes an account | docs/v9/UX.md:11, :14 ("no account") |
| Share a link and play; one link seats the team | docs/v9/UX.md:11 ("one click, one name field"); docs/v9/UX.md:37 ("the same link is the invitation") |
| No cap on rounds; as many rounds and rooms as you need | docs/v9/UX.md:12 ("unlimited rounds and rooms") |
| 30 players a room | docs/v9/UX.md:12 ("30 players per room") |
| No ads | docs/v9/UX.md:12 ("No cap on rounds or rooms, no ads") |
| No banner; we do not set a cookie | docs/v9/UX.md:14 ("No account, no cookie, no banner") |
| Open source; Source on GitHub | the repository, https://github.com/jkrumm/free-planning-poker |
| Fibonacci, T-shirt sizes, powers of two or your own cards | apps/site/src/content/docs/settings.md:24; the fan's cards are `DECKS.fibonacci` (packages/room-core) |
| Topics by paste or CSV of Jira, Linear, GitHub or Azure DevOps | apps/site/src/content/docs/topics.md:3, :22 |
| Reactions: throw an emoji at a teammate | apps/site/src/content/docs/settings.md:27; docs/v9/UX.md:125; the emoji are `REACTIONS` (components/landing/table-messages.ts) |
| Lock with a password; the invite link carries it | apps/site/src/content/docs/invite-and-lock.md:3 |
| Spectators; remove a seat that left | docs/v9/UX.md:37 ("may … remove someone … A spectator does all of that without a card") |
| Summary as Markdown or CSV | apps/site/src/content/docs/summary.md:3, :22 |
| Six languages; the room follows each player's browser language | packages/i18n/locales/*/ (en, de, es, fr, zh, pt-BR); .claude/rules/strings.md ("else the browser's") |
| Three teammates have voted; your turn | the game's first topic: its HTML holds the bots' cards down, waiting for the visitor's (components/landing/AGENTS.md, The game) |

Never claimed: a user count, rating, logo or testimonial; "the only"; "anonymous", "no tracking", "no personal data", "GDPR compliant"; 100 players; a competitor's name.

## Floors

Run on 2026-12-20 over the beta build (`basalt-ui shot /lab/play.html --dist dist/beta --landing /lab/play.html --film`, then `shot detect`):

- `shot detect`: 3 findings, none in this slot's own markup. Two P0 shot errors are the game island's two design sizes: the wide table is `display: none` at 390 px and the tall one has no anchor at 1800 px (game.module.css shows one per width). One P1 hit-floor is the island's Votes table sort buttons, 24 px tall less a fraction (`@fpp/table`). An overlap of the h1's two lines was fixed with a gap between them.
- `--film`: the copy and the table are in their place from the first frame; the cards deal in within 0.8 s, the word lands on its card and the bubbles pop in by about 1 s. The loops (the chip's turn, the floating cards, the twinkle) run 4.8 to 8.8 s each, so the hero offers "Pause motion"; with reduced motion nothing moves and the control is hidden.
- Page budget: `make site` passes (the 13 kB HTML budget, the script allowlist, links and the SEO audit cover `lab/play.html`).
