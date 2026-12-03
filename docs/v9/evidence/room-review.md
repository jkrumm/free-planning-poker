# The room, reviewed before it takes its look

Plan row `v9-room-review`, Issue 4467, the owner's gate. The Spec below is revision 1 as submitted; the owner's verdict and what changed after it are at the end.

## Build

1. This page: seven challenges with what v1's users do, three open choices, screenshots, and (folded) the room of `UX.md` and the stage 2 rows.
2. After your verdict: `UX.md`, the stage 2 rows without an Issue and `PLAN.md` Stage 2 changed as it says; a row with an Issue gets a note; a cut row moves to "After launch". Every edit is listed below with the verdict line it follows. No code.

## Decided

- v1's numbers: aggregate counts from production's MariaDB on 2026-12-03, last 12 months unless stated (16,026 rounds, 4,179 voters); no name or id read out.
- Shots: the plain room on the beta host (German: the browser's language); basalt-ui's parts in its playground at 3.0.0, since the room holds none yet.

## The challenge

| # | Where the concept is weakest | v1's users today | Cost in stage 2 | Recommendation |
|-|-|-|-|-|
| 1 | Spectators "watch" in a rail; the person running the meeting has no place | 57 % of rounds have a spectator, 36 % exactly one: the facilitator sits out | none extra | A spectator runs the round with every control and no card, visible at every width |
| 2 | Layout steps at 9, 17 and 25 seats, polish measured at 30 | 92 % of rounds have 2 to 9 voters, 4.7 % 10 to 16, 0.2 % (36 rounds) 17 or more; maximum 28 | seat steps, grid rules, a 30-seat polish pass | Design and polish for 3 to 9 at 1280 px; 10 to 30 must work in the grid, not shine |
| 3 | The room as an installable app | 6.7 % of voters on a phone, 5 tablets | `v9-room-pwa` (service worker, updates between rounds, offline list) | Cut to after launch; keep "no action missing at 360 px" |
| 4 | Embedding before any host exists | no embed; Teams shows up as a referrer only | `v9-room-embed` (message protocol, frame policy, snippet, test host) | Defer next to the first host app (Jira, Teams); container queries stay in the shell |
| 5 | Numbers inside the room: Insights with a heatmap, personal record, badges, streak | half of all room-days play 3 rounds or fewer; v1's sidebar shows six plain figures. rooms used on 5 or more days carry 60 % of all rounds since 2024 | `v9-room-insights`, `v9-room-record`, badges, streak | Insights = v1's figures plus the card distribution and the room's history; cut the record, badges and streak |
| 6 | The address lifecycle on screen: a notice before a hold ends | 4,711 rooms since January 2024 among 900,000 numbers; 352 named, carrying 27 % of rounds; 75 renames a year | half of `v9-room-address` | Keep booking and changing a name; cut the hold notice. The changed-hands screen exists already and only gets the look |
| 7 | Chinese among the five launch languages | voters by country: Spanish-speaking 12 %, Brazil and Portugal 7.8 %, German-speaking 6.4 %, French-speaking 4.3 %, Chinese-speaking 2.7 %; India 16 % | same pass, CJK in the screenshot tests | Brazilian Portuguese instead of Chinese in 9.0.0, once Umami's browser languages confirm it (v1 stored a country only) |

## Open choices

1. **The frame.** basalt-ui's app shell (sidebar, tab bar on the phone) or a bare top bar with panels as sheets. I lean to the bar: a room is one screen, and the sidebar takes 215 of 1280 px from the table.
2. **Settings.** basalt-ui's settings page as a route, or one sheet over the table. I lean to the sheet: settings change mid-round.
3. **How far the chrome follows the table.** basalt-ui's plain look around a bespoke table (as planned), or a frame tinted by the table's game tokens. I lean to plain, settled after `v9-table-pick`.

## Screenshots

Each: 1280 px light and dark on top, 360 px below.

In the Spec artifact on Issue 4467 (links there expire after seven days): The plain room: /room; The plain room: two seats, one voted; The plain room: revealed; basalt-ui 3: app shell; basalt-ui 3: sheet; basalt-ui 3: side panel (aside); basalt-ui 3: settings page; basalt-ui 3: command palette; basalt-ui 3: charts. Taken with the shared headless Chrome, the room on the beta host and basalt-ui's playground served from its 3.0.0 build.

<details><summary>The room as UX.md describes it, on one page</summary>

**Who and what.** A team of 3 to 9 on a video call, each on a laptop, is the main case; 10 to 30 in a workshop; someone on a phone; and the person who runs the meeting. A room is a URL, `/room/<number>` or a booked name. Nobody owns it: every player reveals, settles, moves on, changes settings, removes someone, locks and names it. Spectators never block a reveal.

**Screens.** `/room` (recent rooms with head counts, pin, remove; join by number or name), `/room/new` (draws a number and seats you), the room, the locked room's password field, the changed-hands notice, the session summary.

**The room.** Header: room name, Invite (copies the link, opens a panel with the share sheet and, when locked, the password), the room switcher, the menu. Centre: the table with your seat at the bottom, seats showing thinking, voted (face-down card), away (dimmed), reconnecting, spectator (in a rail). Round bar: topic editable in place, "7 of 9 voted" as a segmented meter, who is missing after 20 s with a poke, reveal, auto-reveal ring of 3 s, optional timer of 30, 60 or 120 s. Hand: the deck along the bottom, keys 1 to 0 and arrows. Side panel: people, insights, settings.

**Flows.** First visit: Start planning, a seat with the name field focused, Enter; the link is copied and the empty table shows it. Joining: one name field over the visible table; a returning device is seated at once. A round: pick, reveal (Enter), and the result leads with the spread ("Spread 3 to 13, Anna lowest, Ben highest"); agreement settles the final value by itself and celebrates once; otherwise a click on a bar settles, or a re-vote. Topics: typed, pasted as a list or a tracker's CSV, up to 200, ticket keys kept. Ending: a summary per topic with final value, spread, rounds and duration, as Markdown and CSV. Locking: a typed or generated password that travels in the link.

**Layout by size** (container width): 1100 px and more a ring of seats, the hand docked, one side panel; 700 to 1099 px a smaller ring, panels as sheets; under 700 px a status strip, a seat grid of four or five columns, the hand as a bottom sheet with two rows of large cards, panels full screen. Seats step down at 9 and 17; the grid takes over at 25 seats; a Table/Grid switch overrides.

**Around it.** Five sounds off by default, a haptic tick on Android, emoji reactions, a streak counter, confetti on consensus, calm mode; a personal record on the device; Insights with charts; a PWA; `?embed=1` with a message protocol; five languages; the command palette lists every key.

**The plain room today** (`v9-room-plain`, unstyled HTML on basalt-ui's provider) already does all of the room's commands: seats, roles, kick, leave, rename, deck, auto reveal with countdown, timer, reveal, final value, re-vote, next topic, the topic queue with paste and reorder, invite link, lock with a typed or generated password, booking a name, the changed-hands screen, recent rooms, the language switch. Stage 2 gives it the look and adds what is new on the client.

</details>

<details><summary>The stage 2 rows and what each delivers</summary>

| Row | State | Delivers | Challenge |
|-|-|-|-|
| `v9-table-pick` | Issue 4439, gate | the scorecard of every arena entry, your pick, `packages/table` from the picked pieces | - |
| `v9-room-ui-tests` | Issue 4441 | component tests with axe, screenshots of named room states in a pinned container, the pseudo-locale, `make ui-shots` | - |
| `v9-api-basalt-server` | Issue 4442 | `apps/api` on basalt-server | - |
| `v9-room-shell` | waiting | layout by size, header, people rail, connection states, themes, the settings surface, the feature registry | 1, 2, choices 1 to 3 |
| `v9-room-round` | waiting | round bar: topic in place, voted meter, who is missing and poke, reveal with confirmation, auto-reveal ring, countdown, shortcut sheet | 1 |
| `v9-room-settings` | waiting | profile and avatar, decks with custom values, auto reveal, timer, sounds, calm mode, haptics, view, theme, language | choice 2 |
| `v9-room-access` | waiting | Invite button and panel with share sheet, the invitation on an empty table, lock with typed or generated password, the locked screen | - |
| `v9-room-address` | waiting | booking and changing a name, display name, the notice before a hold ends, the changed-hands screen | 6 |
| `v9-room-home` | waiting | `/room` with recent rooms, head counts, pin and remove, create and join; the switcher in the header | - |
| `v9-room-topics` | waiting | topic queue: type, paste, CSV drop, ticket links, reorder, rename, remove, final values in the list | - |
| `v9-room-summary` | waiting | session summary per topic, Markdown and CSV through the API | 5 (badges) |
| `v9-room-insights` | waiting | Insights panel from the room history with basalt-ui charts | 5 |
| `v9-table-feel` | waiting | sounds, haptic tick, reactions and poke, streak, celebration, calm mode, reduced motion | 5 (streak) |
| `v9-room-pwa` | waiting | manifest, service worker for `/room`, updates between rounds, install offer, offline recent rooms | 3 |
| `v9-room-embed` | waiting | `?embed=1`, versioned postMessage protocol, frame-ancestors, snippet, test host page | 4 |
| `v9-room-errors` | waiting | browser errors and connection states as OTLP logs | - |
| `v9-room-record` | waiting | personal record kept on the device | 5 |
| `v9-room-feedback` | waiting | the feedback form in the room, as v1 | - |
| `v9-room-translations` | waiting | glossary, Spanish, French and Chinese by back-translation, the "beta" mark | 7 |
| `v9-room-polish` | waiting | measured pass: arena scenarios in the real shell, 360 px reach, five languages, axe, keyboard, budgets | 2, 3 |
| `v9-room-verdict` | waiting, gate | the finished room on the beta host and your verdict | - |

</details>

## The verdict

On 2026-12-03 the owner gave the verdict **looks good** on revision 1, which accepts the seven recommendations, with three comments:

- V1, on challenge 7: "or both. Maybe Chinese are especially not using it because it isnt chinese same maybe for other big languages as korean japanese or so?"
- V2, on open choice 1: "Yes a Bar but the room prefers custom rendering anyways probably because it is game"
- V3, on open choices 2 and 3: "I am expecting immensely beatiful rendering and UI concept in the style of BasaltUI but probably very custom implementations"

V0 below is the verdict itself, which accepts each recommendation as written.

## Changes after the verdict

| Change | File and place | Follows |
|-|-|-|
| A spectator runs the room: every command but voting; the person running the meeting named as the usual spectator | `UX.md` Who uses it, The room, seat table, Flows (A round, A locked room); `v9-room-round` step 0, step 3, step 5, an acceptance line, what; `v9-room-settings` contract line; `v9-room-shell` step 4 | V0, challenge 1 |
| Designed and polished for 3 to 9 players at 1280 px; 10 to 30 must work; the seat steps at 17 and 25 gone from UX.md | `UX.md` Layout by size; `v9-room-shell` step 2; `v9-room-polish` why and step 7; `PLAN.md` polish line | V0, challenge 2 |
| The PWA cut from stage 2 | row `v9-room-pwa` removed; `UX.md` Phone (was Phone, install, embed) and Not at launch; `v9-room-shell` step 6 and scope; `v9-room-home` scope; `v9-room-verdict` why and step 2; `v9-room-translations` after; `PLAN.md` Stage 2 table and After launch item 9 | V0, challenge 3 |
| The embedded room deferred to the first host app | row `v9-room-embed` removed; `UX.md` Phone, Layout by size, Not at launch, the landing page's bento tile; `v9-room-shell` scope; `v9-room-translations` after; `PLAN.md` Stage 2 table and After launch item 3 | V0, challenge 4 |
| Insights kept small (v1's figures, winning cards, the room's history, no heatmap); personal record, round badges and streak cut | `UX.md` Insights, Game feel without fatigue, The reveal step 4, What changes for a v1 user; row `v9-room-record` removed; `v9-room-insights` why, steps 2 and 3, scope; `v9-room-summary` step 5 removed; `v9-table-feel` title, why, what, steps 5 and 7, acceptance, scope; `v9-room-settings` step 4 and scope; `PLAN.md` Stage 2 table | V0, challenge 5 |
| No notice before a hold ends; the changed-hands screen stays | `UX.md` The room, third paragraph; `v9-room-address` title, what, step 5, acceptance; `v9-room-home` scope; `PLAN.md` address line | V0, challenge 6 |
| Brazilian Portuguese added and Chinese kept: six languages in 9.0.0; Japanese and Korean the next candidates, by Umami's browser languages | `UX.md` Languages and Not at launch; `v9-room-translations` title, why, what, step 0 (registering pt-BR, a basalt-ui pack filed upstream), steps 1, 2, 5, 7, acceptance, scope; `v9-room-settings` why and step 6; `v9-room-polish` title, step 1, acceptance; `v9-room-verdict` step 2; the fallback line of every room row; `PLAN.md` translations line and After launch item 9 | V1 |
| The frame is one bar over the table, no app shell; the room draws itself as a game | `UX.md` new section The frame and its look; `v9-room-shell` why, step 3; `PLAN.md` shell line | V2 |
| Settings in one sheet over the table at every width | `UX.md` Layout by size table and The frame and its look; `v9-room-shell` step 8; `v9-room-settings` why | V3, open choice 2 |
| basalt-ui's look, a high bar, in parts of the room's own where the game needs them, built from basalt-ui's primitives or as a bespoke surface; never a copied part; gaps filed upstream | `UX.md` The frame and its look; the conventions step of every room row (round, settings, access, address, home, topics, summary, insights, feedback); `PLAN.md` Stage 2 paragraph | V3, open choice 3 |
| A note on the open Issue of `v9-table-pick` (4439) | the frame, the 3-to-9 target and the cut streak, for the table it builds | V0 and V2 |
| A signal for the stage 3 rows this touches (`v9-site-landing-i18n`, `v9-site-landing`, `v9-site-docs`): a sixth language, no "room inside a ticket" tile, no embed directory | `factory signal`, not an edit: stage 3 is outside this row | V0 and V1 |

`docs/v9/ARCHITECTURE.md` is corrected by the rows that build each change (`v9-room-round` for the spectator rule, `v9-room-translations` for six languages), as `UX.md` wins on behaviour. `docs/v9/STRATEGY.md` keeps the owner's answers of 2026-11-21 as they were given.

