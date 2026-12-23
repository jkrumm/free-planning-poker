# v9 product and UX concept

What the rewritten product does and how it feels. The three figures are wireframes drawn from the planned seat geometry: they show structure and states, not the final look, which the table arena settles. `ARCHITECTURE.md` says how it is built and `PLAN.md` in which order; where they disagree with this file on behaviour, this file wins. Competitor facts and platform limits are from `research/r07-ux-competitive.md`, `r06-rendering-motion.md` and `r04-spa-stack.md`.

## Position

Free, no-signup planning poker is a crowded category: about ten new entrants in 24 months, most of them open source. "Free and no account" no longer sets a tool apart. What users complain about is caps (9 rounds, 7 or 10 participants), ads, paywalled basics and dated interfaces. v9 competes on five claims, each one checkable:

| Claim | How it is kept |
|-|-|
| From the landing page to a seat in under 10 seconds | one click, one name field, no account, no dialog wall |
| No cap on rounds or rooms, no ads | unlimited rounds and rooms, 30 players per room where free tiers elsewhere stop at 7 to 10, nothing paid |
| Nobody sees a vote before the reveal, not even in the network tab | the server withholds values until the reveal |
| No account, no cookie, no banner, and no name in any record | visits are counted by cookieless Umami; an anonymous device id counts the days you estimated and is never stored with a room or a vote. History knows seats by number, not by name |
| A reload, a sleeping phone or a deploy never costs you your seat or your vote | seat tokens, resume, handoff between server versions; a browser that blocks site data keeps no token, so a reload there does cost the seat, and the room says so once |

Beyond the five claims, the result view is where v9 differs in use. Estimation practice has moved from "what is the number" to "where do we disagree": the spread is the useful output, the average is not. v9's result view leads with the spread and names who should talk.

## Who uses it

- **A team of 3 to 9 in a refinement or planning meeting**, on a video call, each on a laptop. The main case; the table is designed for it.
- **A large group of 10 to 30**, a department or a workshop. The room must stay readable and nobody may wait on an absent seat.
- **Someone joining from a phone**, on the couch or in a meeting room without a laptop. Everything works; the layout is different.
- **The person who runs the meeting.** Shares the link, sets the topic, reveals, decides on a re-vote, wants a record at the end. Most often sits out as a spectator: in v1, 57 % of the last year's rounds had a spectator, 36 % exactly one.

## Principles

1. **The table is the interface.** Who is here, who has voted and who everyone is waiting for are readable at a glance, without opening a panel.
2. **The spread is the product.** Results show agreement and outliers first.
3. **The fast path is never slower than v1.** Every animation is short and skippable, every action has a key.
4. **Play is optional and earned.** Celebration happens on consensus, not on every click. One switch turns the game feel off.
5. **Desktop first, phone complete.** No action is missing on a 360 px screen.
6. **Quiet by default.** Sound is on, as in v1, and starts after the first tap on the page, which a browser requires; the settings switch it off; nothing loops; nothing moves while the user reads.

## The room

A room is a URL. Opening `/room/<slug>` seats you after you give a name; the same link is the invitation. A room has no owner. Every seat may reveal, settle, move on, change settings, remove someone, lock the room and name it, as in v1, because small teams trust each other. A spectator does all of that without a card, because the person who runs the meeting usually sits out. Spectators never block a reveal.

One thing is new and optional. A room can be **locked** with a password that someone types or lets the room generate. From then on the invite link carries it, so whoever has the link is in. Whoever has only the room's number is asked for the password once; everyone at the table can see it and read it out, and the device remembers it. It keeps strangers out and is no secret among colleagues, which the field says before anyone types a password they use elsewhere.

A room is reached by its **number**, and by a **name** if the team books one. "Start planning" draws a six-digit number, as in v1: it reads the same in every language and is quick to type on a phone. A team that comes back books a name, `team-alpha`, at any time; the number then forwards for 30 days. A number stays with its room for three months after the last visit, a booked name for six. After that the room still opens for whoever comes back, until the address is handed to a new room. With 900,000 numbers and fewer than 5,000 rooms in v1's three years, that almost never happens, so the room shows no notice before a hold ends.

What a team estimates is a **topic**: typed, pasted as a list, or left unnamed. A round is one attempt at it and has two states. **Voting:** players pick a card, can change it, and see only who has voted. **Revealed:** values are fixed and the result view is shown. From there the team settles the **final value**, votes again on the same topic, or moves on.

| Seat state | Shown as |
|-|-|
| thinking | avatar, empty card slot |
| voted | a face-down card slides into the slot |
| away (tab hidden 30 s) | dimmed; does not block auto reveal |
| reconnecting | outline pulse, after 3 s of lost connection; your own page says so at once when the device goes offline |
| your own card, not sent yet | a dashed outline with "Not sent yet"; no count holds it, and the hand still marks the card |
| spectator | sits in the rail beside the table, no card slot, every control of the round |
| you | accent ring, always at the bottom centre |

The switch between player and spectator is one step in the hand's place: "Spectate" at the end of the reactions' row for a player, "Become a player" where the cards would stand for a spectator. In a narrow hand it is its icon alone, for a player and, once the cards are up, for a spectator. People keeps the same control, and the palette has it (`W`).

Presence, vote and role combine: an away seat that has voted keeps its face-down card and is dimmed.

![The table at 6, 12, 20 and 30 players, with the seat states](img/table-sizes.svg)

Avatars are generated from a random seed in a few shapes and token colours, re-rolled in settings. No uploads, no photos.

## Flows

**First visit.** Landing page → "Start planning" → the join screen ("Before the seat" below) → Enter → the table with your seat. A device that already has a name skips it. "Take a seat" also copies the invite link of a room this person has just made, where the browser allows it, and the centre of the empty table says so and shows the link. No modal opens over the table.

**Joining by link.** The join screen; the table follows. A returning visitor is seated at once with the stored name. Someone who joins mid-round sees who has voted and votes in that round.

**Inviting.** One button, always in the header. It copies the link at once, its icon turns into a check for a moment, and it opens a small panel with the link and, where the device has one, the system's share sheet. In a locked room the link includes the password, and the panel shows it for reading aloud. While you are alone, the invitation is the centre of the table until the cards are revealed; the revealed cards gather there in its place.

**A round.** The topic sits in the round bar and is editable in place. Players choose a card with a click, with the arrow keys and Enter, or by typing its value: `5` votes the 5, `1` then `3` within 600 ms votes the 13, `q` votes `?` and `c` the break card. A deck of letters has no value keys. `X` takes the vote back, `R` resets the round (after the reveal: vote again), `N` goes to the next topic, `E` edits the topic and `Esc` cancels the countdown. The bar shows "7 of 9 voted" as a segmented meter, and it repeats no step the table holds: it offers Reveal, Vote again and Next topic only where the table on screen does not (from 700 px after the reveal, where the felt says how the round came out, and the invitation to a person alone). On a phone it is the other way round: the dock and its menu hold Reveal and Reset, and the felt draws neither; after the reveal the dock holds Results under Decide, which opens the Room sheet at Result as the strip's outcome does. After 20 seconds anyone at the table, a spectator included, can poke whoever is missing: from 700 px in the Votes card, which names them from the start, on a phone in the People sheet, which lists them from then on. Reveal with the button or Enter; with auto reveal on, a three-second ring starts when the last active player votes, and anyone at the table can cancel it.

**Agreement.** When every card is the same, that value is the topic's final value at once, and the room celebrates. Nobody clicks anything.

**Disagreement.** The result card counts the votes per card, marks the lowest and the highest and names who played what. "Decide" under the table offers up to three cards between the median and the average, the highest of them marked as the suggestion, and "Other…" beside them opens every other card of the deck with a number; one click settles the final value. Until then the other action is a re-vote, which keeps the topic and clears the cards. The final value shows in the topic list and can be corrected there.

**A locked room.** With the full link there is nothing to do: the password is in it. With only the room's number or name, a visitor gives a name and the password on the same screen; one who has a name already meets the password field alone. A wrong password says so and nothing else; the room's display name and who is in it stay hidden until it is right. Anyone at the table locks, unlocks or changes the password in the room's settings and decides whether the people already seated stay. The device remembers the password with the room, so a bookmark without it opens the room without a question.

**A large room.** The table steps down to smaller seats, and on a phone it scrolls (rules under "Layout by size"). There is no grid. Spectators stay in the rail. Auto reveal ignores away seats, so one absent person never stalls 29.

**Coming back.** `/room` shows the rooms this device has visited as small tables, newest first, each with a card for everyone who is in it right now, its name and one line: who is there, that it is locked, or the last visit. Six stand on the page, the rest behind "Show all". A room can be pinned to stay on top, or removed, in its menu; an unpinned one drops off after six months without a visit. A device that knows no room gets one empty table with "Start planning" on it. The field for a room's own name is behind "Choose a name", because few book one; the field to join by link, number or name is always in the first 900 px. The same list opens from the room's name in its bar, so moving between two teams' rooms is two clicks: the seat in the old room is given up as Home does (another tab of that room keeps it), and the old table stands, out of reach, until the new one answers, 300 ms at most; then the room says that it is connecting. The landing page shows the top three as "Back to …", which works because site and room share one origin. v1's jump from the home page into the last room is dropped: it surprised people who wanted the home page. If a remembered address has been handed to another room in the meantime, the device notices and says so before it seats you. The browser tab is titled with the room's name.

**Ending a session.** The summary lists every topic with its final value, spread, number of rounds and duration, with copy as Markdown and export as CSV. A topic without a final value shows its most common card, marked as open.

## Before the seat

Every screen without a table is one picture: the room's table in small, `@fpp/table/small`, on the page itself with no card round it.

- **The join screen** is that table with the room's name on the felt, a card face down for each person inside, a line that counts them, and the reader's own place at the bottom with the name they type on its plate. It counts and never names: names are for the people at the table. Under it stand the name field, focused and prefilled, "Take a seat" and "Free, no sign-up". The field works before the address has answered, and an answer changes the line and moves nothing.
- **What the address may answer**: people, nobody yet, quiet for a while and still open, locked (that and nothing else; the password field joins the name's), no room (an offer to make one; an address no room can have says so without asking), or no answer yet, which stops nobody. The table stands at the same height in every one of them.
- **Before any file has come** the page's HTML already draws the header bar, the felt, the field and the button as shapes without words, in the device's scheme, where the screen then puts them (`apps/room/index.html`).
- **`/room/new`** is the same screen on the same page while the room is made: the address changes, the text and the focus stay, and "Take a seat" may be pressed before the room is there.
- **Into the room**: the screen lies over the room until it has answered, a second at most, then fades as the table comes up; its header works throughout, so a network that lets no connection through leaves nobody without a way out. A connection shows its own screen only after 300 ms, so a quick one is never seen.
- **A state that covers the table** (removed, seat given up, locked, out of date, no such page) is the empty table with the state's sign on it, the words and the one next step under it.
- **A pasted link** unfurls as "Join team-alpha" or "Join room 482913", from the address alone, whichever room it is: the address already stands in the pasted link, and the page tells neither the room's display name nor whether it is locked. The picture is one for every room (`apps/room/public/link-preview.png`).

| Motion | What | How long |
|-|-|-|
| cards land | one after the other, when the count arrives | 250 ms each, over in half a second |
| own card | lands as the seat is taken | a spring |
| join screen to table | a fade of each | 250 ms |
| copied | the share sign turns into a check | 150 ms, back after 1.5 s |
| a room under the pointer | the light over its table turns up; nothing moves | 150 ms |

Calm mode and reduced motion show the end state at once.

## Layout by size

The layout follows the width of the room container, by container queries, so a narrow window, and later an embedded frame, gets the right layout too.

One rule from 700 px, one frame below it; the matrix of viewports and round states it is checked against, and why the round's bar stands where it does: `evidence/room-layout.md`.

| Width | Table | Hand | Round's bar and result | Panels |
|-|-|-|-|-|
| 700 px and more | the felt in the table column, as high as the window leaves it: lying where its box is at least 1.25 times as wide as high and the seats fit, standing otherwise | under the felt, in the table column | the round's column, 360 px, beside the table column: the round's bar (topic, timer, who has voted, the steps the felt does not hold) over the result card, which lists who has voted and who has not while people vote; under 680 px of stage it stands under the hand | an icon rail on the right (People, Topics, Insights, Settings), one panel at a time, 400 px (320 to 560 by its handle); from 1280 px it pushes the table column, which slides to its new place, and leaves the round's column where it was; below, it lies over the stage. It is basalt-ui's `PanelRail`: calm mode or reduced motion fades the panel and moves nothing, and Escape in it gives the table the focus and leaves it open |
| under 700 px, and a phone on its side | the ring in a box of its own between a pinned bar with a status strip and the bottom dock; it scrolls from about 10 players | pinned in the bottom dock over the action bar (people, the next step, a menu); a right column on its side | the strip under the bar: the topic and the count; the result in the Room sheet | one Room sheet over a live page (People, Result, Topics, Insights, a gear for settings), opening at a third, half or full height by what opened it; the settings sheet |

![Room layout at three container widths](img/layouts.svg)

The room is designed and polished for 3 to 9 players at a laptop's width: in v1, 92 % of the last year's rounds had 2 to 9 voters, 4.7 % had 10 to 16, and 36 rounds had more (28 at most). From 10 players the room may step down to smaller seats, and a phone’s table scrolls (`packages/table/src/layout.ts`); 10 to 30 must work, not shine. There is no switch: the layout follows the room's size alone, and v1's "prefer card view" is not carried over.

Seats are spaced by arc length around the table edge, with the viewer always at the bottom centre. The geometry is therefore a pure function of seat count and container size, and it is tested without a browser.

## The frame and its look

The room is one screen and draws itself as a game, so its frame is one bar above the table: the room's name, which opens your other rooms, Invite and a `?` button holding Shortcuts, Documentation and Send feedback (a menu with the panels in its place under 700 px). Resting on one of them, or reaching it by keyboard, shows a tip with its name, a line of what it does and its key. There is no app shell with a sidebar or a tab bar. Panels open from the rail or as sheets by the rules above; settings are the rail's Settings panel (a sheet under 700 px), so they change mid-round without leaving the table.

The look is basalt-ui's, held to a high bar: the room should be beautiful, not merely tidy. Its tokens, type, motion and primitives are used everywhere, and its shipped parts where they fit. Where the game needs something no shipped part does, the room builds its own part from those primitives, or draws it as a bespoke surface the way the table is drawn. A gap that another app would want too goes back into basalt-ui.

## The reveal

The reveal is the only choreographed sequence. It takes at most 1.6 seconds:

![The reveal as first drawn, in four frames: voting, flip, sort, result. The built table does not sort the cards.](img/reveal.svg)

1. Cards flip in seat order, 320 ms each, the stagger scaled so that 30 seats finish as fast as 6.
2. The cards stay at their seats, face up. The distribution is a bar per card in the result card beside the table, with who played what; it rises once every value it draws has turned, so no result stands before its card. The own card turns at its seat like every other.
3. The middle of the table shows the average for numeric decks. The spread is announced to screen readers.
4. On consensus the cards gather into one stack and confetti fires once.

A decision is the second moment: the chosen card rises into the middle of the table in 400 ms with "Decided" under it and one low, quiet tone, no confetti. So a decided round and a consensus end in the same picture, one card over one line; the average leaves the table with it. After a second vote on a topic the result also names what the round before ran from and to.

Enter, Space or a click on the table skips to the end state. With reduced motion the cards swap faces without movement and the histogram simply appears. Distance between cards is measured in deck positions, so the rules work for T-shirt sizes as well as numbers.

## Motion, sound, touch

- **Motion** runs on transform and opacity, with durations and easings from basalt-ui's motion tokens: 150 ms and 250 ms today, a slow step and spring presets on the list for basalt-ui 3. Whether CSS alone carries the table or the `motion` library basalt-ui already depends on, the arena decides. Nothing animates in a loop.
- **Sound** is eight short samples: card placed, somebody else's vote, everyone has voted, reveal, consensus, a decision, poke, someone joined. On for new users as in v1, starting after the first tap on the page, one toggle, remembered on the device. Users who had sound off in v1 keep it off. A leave plays the joined sample lower. Somebody else's vote is quieter than one's own card and sounds at most once a second; "everyone has voted" sounds once per round, in place of the last vote. What is seen with them is already there and moves no layout: the card on its seat, the count on the felt, the reveal button emphasised (owner, third room verdict). Every sample plays at half its recorded level (owner, third room verdict).
- **Haptics** are a 10 ms tick on Android when a card lands. iOS offers none to web pages; nothing depends on it.
- **Reactions** are emoji thrown at a seat: an arc, a small bounce, gone. One every two seconds per person, never stored. The same mechanism carries the poke. A competitor's operator calls throwing things their most loved feature; it costs one ephemeral message type.

## Game feel without fatigue

A tool opened every day must not perform every day. The rules:

- Celebration happens only on consensus, once per round.
- No streaks, no badges and no personal record: a typical session is three rounds or fewer, too short for a score to mean anything.
- **Calm mode**, per person, turns off reactions, confetti and sound. A room setting can disable reactions for everyone.

## The table arena

The table's look is picked from competing entries, not designed once on paper. Several entries build the same table against the same harness, by different models and from different briefs, and the owner picks the pieces. The reason: the table decides whether the product feels like a round of cards or like a form, and no concept settles that in words.

**Fixed for every entry**

- **The contract.** An entry is one component. It takes a seat's view, the container's size and the person's preferences, and reports intents. It knows no socket and no store, so the same entry runs in the arena, in the room and on the landing page.
- **The scenarios.** The simulator plays one script for everyone, over these dimensions:

| Dimension | Values |
|-|-|
| Seats | 2, 5, 9, 16, 30 |
| Phase | voting, countdown, unanimous reveal, split reveal, second vote, settled |
| People | someone away, someone reconnecting, spectators |
| Container | a 360 px phone, a laptop, a wall screen |
| Preferences | light and dark, reduced motion on and off |

- **The floor**, each line with what it protects:

| Rule | Protects |
|-|-|
| Seats and cards are real elements in reading order | screen readers, the keyboard, and text that stays sharp at any zoom |
| Everything can be done from the keyboard | people who never touch the mouse in a meeting |
| With reduced motion the reveal shows its end state at once | people who set that preference |
| At 30 seats the reveal keeps a median frame under 20 ms in Chrome with the CPU slowed four times | a phone in a large room |
| At most 60 kB gzip of the entry's own code | the room's load time |
| Colours and type come from basalt-ui's tokens | light and dark, and one look across table and chrome |

**Free for every entry:** everything else. The shape of the table, the cards, how a card travels, what the reveal does with them, light, depth, sound, haptics, a canvas layer under the elements. The sections "Layout by size" and "The reveal" describe the starting point, not a rule. An entry may replace either, as long as the result still leads with the spread and the reveal ends within 1.6 seconds. Each entry names its direction in one line ("a felt table under a lamp", "paper and ink", "arcade"), so the entries explore the space and do not converge.

**Judging.** The arena runs on the beta host, so it opens on any device. It shows two entries side by side on the same scenario, in step. A scorecard per entry holds what a machine can measure: frame times during the reveal, bytes, accessibility findings, screenshots of every scenario, a recording of the reveal. The rest is judged by the owner. Does it feel like a round of cards? Does it read at 30 seats? Does it hold on a phone? The pick may take the table from one entry and the reveal from another; the row `v9-table-pick` then builds `packages/table` from the pieces.

**Who enters, and where it runs.** The factory builds the arena itself: the contract, the scenarios, the gallery and the scorecard are ordinary engineering. The entries are not factory work. They are made in sessions the owner starts when the room's interface foundation stands: several directions, several models from several labs through his launchers, as many rounds as the result needs. The brief is one file, the harness one command, an entry one directory and one pull request, so any coding agent can enter without knowing the rest of the repository.

## Decks and facilitation

- **Decks** are data: Fibonacci (default, as v1), modified Fibonacci, T-shirt, powers of two, two themed decks (Fruit and Animals: emoji on Fibonacci numbers, custom decks on the wire, `THEMED_DECKS` in `packages/room-core/src/themed-decks.ts`), and custom values; `?` (abstain) and a break card are available in each. Every card carries a number behind its label, and T-shirt sizes map onto the Fibonacci numbers, so history and statistics compare across decks.
- **Topics.** Type a topic, paste a list, one per line, or drop a tracker's CSV export. A line that starts with a ticket key ("SHOP-123 Checkout redesign") or is a tracker link keeps that reference, so the result can find its way back later. The queue feeds the round bar, survives the weekend, and holds up to 200 topics.
- **Timer.** Optional countdown of 30, 60 or 120 seconds as a ring on the round bar. When it runs out with auto reveal off, nothing happens. With auto reveal on, it starts the same cancellable three-second ring as the last vote does.

Not at launch, in the order they are likely to come:

- webhooks that send each result to an address a player sets, including Slack and Teams, with recipes for Zapier, Make and n8n
- a route that lets a script or an automation fill a room's queue
- a Jira app that frames the room on an issue or a board and writes the story points back
- a Teams tab; Zoom and Meet when asked for
- further activities in the room, under "More than poker"
- asynchronous rounds
- the room as an installable app (a PWA): 6.7 % of v1's voters are on a phone
- the embedded room: `?embed=1` with its message protocol, built with the first host app that frames it (Jira, Teams)
- languages beyond the six of 9.0.0, Japanese and Korean first in line, chosen by the browser languages Umami records
- an AI seat

Dropped by the owner on 2026-12-22: the silent observer seat for support. A seat nobody can see contradicts a room where everybody sees who is there.

None of these changes a table or the protocol when it arrives: the topic already carries its tracker reference, every result already leaves the room in one shape, and every command already names its activity (`ARCHITECTURE.md`, "Built for what comes next").

## More than poker

The room is built to host other things a team decides together. What belongs to the room stays: the link, the people, the roles, the lock, the topic queue. An activity is what the table shows at the moment.

| Activity | What it is | Why it fits |
|-|-|-|
| Confidence vote | everyone shows 0 to 5 at once ("fist of five") | it is a round with one small deck |
| Dot voting | each person spends a few dots on the topics in the queue | it ranks the queue the team then estimates |
| Wheel | picks who speaks first, or the order of a stand-up | the server spins, so every screen shows the same result |
| Timer | a shared countdown | it is already in the round bar |

The likely order is confidence vote, dot voting, wheel. Each of the three gets a page on the site that opens a room with that activity chosen. They are reasons to stay, not ways to be found: "planning poker" is searched about 33,000 times a month, each of these under 4,400 (`research/r23-team-activities.md`).

Retrospective boards are not on the list. They need anonymous free text, grouping and columns, which is a different model and a crowded market of its own.

## Insights

- **In the room:** v1's figures (rounds, time, votes and spectators per round), the share of rounds with consensus, the typical spread, the time to reveal, how often each card wins, and the room's rounds over its history. Built from basalt-ui's chart kinds: bars, a line, sparklines in stat cards. One panel, not a dashboard: half of v1's sessions play three rounds or fewer, while rooms used on five or more days carry 60 % of its rounds. A session is the rounds revealed on one calendar day in the viewer's time zone; "typical" is a median; the spread is measured in deck positions, and a round of a custom deck against the room's current custom deck, since a round does not store its cards. The panel reads `GET /rooms/:slug/topics` and builds every figure on the client.
- **As it opens** (Settings and Insights alike): less than one screen at 1280 by 800, holding what is needed often; the rest stands behind one step whose label names what it holds, closed again when the panel closes. Insights opens with the share of rounds with consensus, the typical spread, the time to reveal and the rounds played; behind the step are the winning cards, the rounds per session, who took part per round and the time spent in all. Settings stands in three groups by whom a change reaches: **the room** (open: deck and automatic reveal; behind: countdown, timer, reactions, lock, address and display name), **the profile** (the name) and **this device** (open: sound; behind: colour scheme, language, calm mode, vibration, notices, reset). The list with each question: `evidence/room-panels.md`.
- **Public statistics page** at `/analytics`, as today but honest: totals, card popularity, consensus rate, when the world estimates, tables open right now. v1 shows invented fallback numbers when its database is down; v9 shows the last known figures with their date.

## Phone

- **Phone.** The layout is the under-700 px row above. Every card is reachable with one thumb, and names in the people's list wrap rather than truncate. The socket drops when the browser is backgrounded; coming back restores the seat without a prompt. 6.7 % of v1's voters are on a phone: the room is complete there, and polished where the teams are, on a laptop.

Installing the room as an app and embedding it in another page come after launch (see "Not at launch").

## Accessibility

Seats are a list in DOM order with arrow-key movement; the ring is presentation. One live region, the room's, queues its lines: progress ("7 of 9 voted", at most every 3 s and when all have voted), the countdown, the result, the decision and the new topic, never anything that would hint at a vote before the reveal; the table announces nothing. When the focused control leaves the page, focus goes to its successor (the first card, the first Decide button, Next topic, else the table), and a held Enter does not press it. A voted seat is marked by shape, not colour alone. Every action has a key, listed in the command palette (`Cmd+K`). The single keys (letters, digits, `\`, `?`) can be switched off per device under "Keyboard shortcuts" (WCAG 2.1.4); `Cmd+K`, `Enter` and `Escape` stay. The hand is one tab stop, and so are the reactions and the other seats on the felt: the arrows, Home and End move in it, a card is played by pressing it and a seat's menu opens with Enter or Space. Each list of the result card, before the reveal and after it, is one tab stop in either layout, and its heads open no menu: beside the table the stop is the list itself, which the arrows scroll where it is too narrow; under the table it is one row, the arrows move to the others and a row opens its sheet. Card titles are level 2 headings, every control lies in a landmark, and the words on the felt take the full chalk (4.5:1). Contrast comes from basalt-ui's derived tokens. Reduced motion is honoured by the system setting and by calm mode.

## Copy

Product copy follows the `broad` register of the voice guide:

- Labels are verb plus object: "Copy invite link", "Reveal cards", "Start new round".
- An error says what happened and what to do.
- An empty state points at the first action.
- One word per thing everywhere: room, seat, round, card, reveal, topic.

## Languages

The room speaks its visitor's language from the first release: English, German, Spanish, French, Simplified Chinese and Brazilian Portuguese in 9.0.0. The landing page is built in the same six. Portuguese joined because v1's voters from Brazil and Portugal outnumber its French- and Chinese-speaking ones; Chinese stays, because a product that speaks no Chinese cannot learn how many Chinese teams would use it. Japanese and Korean are the next candidates for the same reason, chosen by the browser languages Umami records.

- The language is each person's own. It follows the browser on the first visit and a switch in the settings afterwards; going into a room from a translated page of the site stores that page's language where none is stored; and a room link never carries it, so a mixed team shares one link.
- Nothing a person reads is written into a component. Counts, dates and numbers follow the language's rules, and the layout holds German's longer labels and a right-to-left script.
- Room numbers and generated passwords use digits and Latin letters only, so they can be read out in any language.
- Translations are files in the repository. All six are complete in every change and the checks insist on all of them. Spanish, French, Chinese and Portuguese were filled in one pass when the room was whole, against a glossary of the fixed terms, and each was checked by translating it back.
- No language is marked "beta" (the owner, 2026-12-22): each is read through by independent readers before 9.0.0 (`docs/v9/evidence/search-words/`, the rows la-words-*). The settings link to the files, so somebody who spots a wrong word can correct it.
- The landing page exists in all six languages, each a whole page at its own address under a language prefix (`/de/`, `/es/`, `/fr/`, `/zh/` and one for Portuguese), each listing the others for search engines. All of them go live with 9.0.0 (the owner, 2026-12-22, in place of "when a speaker has read it"); until the row la-open has landed they are drafts that only the beta host shows. Nothing redirects by browser language: the page offers the other languages as links.
- Every page of the site that exists in more than one language lists them in the header, each under its own name: a menu under the current language's code (EN, DE), part of the phone menu on a small screen. A page in one language shows no menu.
- Guides, the glossary, the comparisons, the blog and the documentation are to be translated into the five languages (the owner's expectation, 2026-12-16) and go live with them, one switch per language in the code. An article is translated whole or not at all, and a missing translation is a missing page, never an English page under a translated address (`research/r25`).

## The marketing site

Static pages whose JavaScript is the 4 kB analytics script and a few small scripts of the site's own, each listed with its reason in `apps/site/test/script-allowlist.ts` (an article's counts the click into the app), plus islands that load when a visitor reaches for them. Light and dark follow the system and can be switched, on the site and in the room; both paint the theme's own canvas. The site is laid out for a desktop first (judged at 1440 and 1920 px wide), and a phone gets the same page stacked.

**The landing page**, top to bottom (the design sitting's page, which the owner made the landing page on 2026-12-21; its sources and verdicts: `docs/design/landing.md`):

1. **The night band.** The app icon and "Free-Planning-Poker.com", "Simply estimate your story points", one sentence (share a link and estimate; no sign-up, unlimited rounds) and the ways in: "Start planning" (one click, you are seated and the invite link is copied), a second button that opens the join field, and on a device that has been here "Back to …" with its last rooms. Under them the totals `/analytics` prints: the estimates, and the users once the API counts them.
2. **The live demo.** The room's own table with the visitor and three bots. It runs by itself until the visitor reaches for it; then they pick a card, the bots vote near it, the countdown turns the cards and the result card fills, and the table's own next steps work (vote again, decide, the next topic). Sound is off and offered after the first round; a button skips the round.
3. **What the room does**, as a bento of nine tiles: the result card, one link, the decks, topics, reactions, the password, spectators, the timer and the six languages.
4. **Your own deck, every device and your planning tool**: the custom deck as a person types it, the live table in a phone for up to 30 people, and tickets pasted or imported from a tracker with the estimates copied or exported back (connections are flagged as planned).
5. **Open source and privacy**: the code on GitHub, run it yourself, no account, "we do not set a cookie", nothing leaves the server before the reveal, no ads.
6. **The guide and the contact**, as two cards.
7. **The free plans compared**: one row per published comparison page: account, rounds, ads, cookies and people a room, every cell a link to the page it was read from.
8. **A close** repeating the hero with one call to start, and the published languages.

| Page | Job |
|-|-|
| `/` | the landing page above |
| `/guide` and `/guides/*` | the pillar: planning poker and story points explained, then one page per practice: decks, when a spread means split the story, running a large room |
| `/glossary/*` | one short page per term a team looks up |
| `/vs/*` | honest comparison pages, each fact dated and sourced |
| `/data` | once a year, what a year of anonymous rounds shows: how often teams agree, which cards win, how long a round takes. Figures from the product's own rounds |
| `/analytics` | public statistics, live |
| `/blog` | articles from a content collection |
| `/docs` | every feature explained for users, with a static search; the contributor's overview stays in the repository |
| `/roadmap` | changelog from releases, and what is next; replaces the Todoist-backed page |
| `/self-hosting` | one compose file |
| `/privacy`, `/imprint`, `/contact` | what is measured and how, in plain words; the imprint as it stands |

Every existing URL keeps its path. A page that states an opinion or makes a claim about another product (the cluster guides, the glossary, the comparison pages, `/data`, blog posts, a translated landing page) is merged as a draft: the beta host shows it, production does not until the owner has read it and removes the flag. Each page gets its own title, description, canonical link, social image and structured data, none of which v1 has. Room pages stay out of every index.

### Being found

By search engines, and by the assistants people now ask instead. What the evidence says, heaviest first (`research/r20-ai-search-visibility.md`):

| What counts | Evidence | What we do |
|-|-|-|
| Others mention the product | the strongest measured signal, as a correlation and not a proven cause. Across 75,000 brands, mentions on YouTube (0.74) and on other sites (about 0.7) track being named by an assistant; a site's own page count barely does (0.19) | a demo video, listings in tool directories and curated lists, real answers where teams ask. This part is the owner's, and on this evidence the one most likely to matter |
| The text is in the HTML | the crawlers of ChatGPT, Claude and Perplexity ran no JavaScript when last measured | Astro renders every word at build time |
| The crawlers are let in | Cloudflare blocks AI crawlers by default on new zones; search, user-triggered and training bots are separate | an explicit `robots.txt` that allows all three kinds, and the zone's bot settings checked at launch. A model trained on pages about the product can name it without searching |
| Something worth citing | dated, sourced claims and original figures are what gets quoted | `/data`, the live statistics, comparison pages with dates and sources |
| One topic, covered properly | practitioner consensus, thin evidence | one pillar guide with cluster pages and a glossary, written by a person, with the product's own numbers. No generated page farms: Google's policy on scaled content names them |
| Structured data | a cheap baseline with no measured effect on assistants. FAQ markup no longer produces a rich result in Google (ended 2026-05-07), but it costs one component and other engines and parsers may still read it | Organization, WebSite, SoftwareApplication, Article, BreadcrumbList, and FAQPage on the pages that hold questions. The questions and answers are on the page as text first; the markup repeats them |
| Speed | the thresholds stand: LCP 2.5 s, INP 200 ms, CLS 0.1 | static pages, islands on visibility, budgets in CI |
| Bing | its index feeds Copilot, and IndexNow tells it about changes | Bing Webmaster Tools and an IndexNow ping on deploy |
| `llms.txt` and Markdown twins | 97 % of published files were not fetched once in a month; no assistant is shown to read them | one generated `llms.txt` and a `.md` twin per content page, because they cost one build step. Nothing depends on them |

The repository's README is a landing page too. It says what the product is in one sentence and shows a recording of a round, then the live link, the five claims, self-hosting in one command and the licence. It is rewritten for 9.0.0.

Visibility is measured with what is free: Search Console, Bing's AI performance report, referrers from assistant domains in Umami, and Cloudflare's view of which crawlers came.

## What changes for a v1 user

| v1 | v9 |
|-|-|
| Room by name in the URL | unchanged |
| Fibonacci 1 to 21 only | default deck, plus three more and custom, with `?` to abstain |
| A round ends at the reveal | the team settles a final value, kept per topic |
| Anyone with the link gets in | unchanged by default; a room can be locked with a code that travels in the link |
| No owner of a room | unchanged: every seat runs the room, a spectator's included, including its lock and its name |
| A new room is a six-digit number | unchanged. A custom name is now a booking, and numbers and names nobody uses return to the pool |
| A room keeps its number and its name for ever | a number is released three months after the last visit, a booked name after six. A released one still opens until it is handed to a new room |
| "Show votes" only when everyone has voted | reveal any time after the first vote, with a confirmation when seats are still thinking |
| Auto flip exists on the server without a switch | a setting, with a cancellable countdown |
| Spectator, kick, leave, rename | unchanged |
| Home (Your rooms) | a deliberate leave, like the People panel's button: the seat is given up before the page moves, so the others read "<name> left" and never a seat held as reconnecting; with another tab of the same device in the room the seat stays; a reload, a closed tab or Back keep the grace |
| Table or card view | One table at every size, no switch |
| Elapsed-time counter | kept, plus the optional countdown |
| Four sounds, on by default | eight sounds, on by default, a leave sounds like a join, lower |
| Confetti on a unanimous vote | kept |
| Room statistics in the sidebar | the Insights panel |
| Home page jumps into the last room | recent rooms at `/room`, on the landing page and as a switcher in the room |
| Name and settings in localStorage | read once and kept |
| Feedback form | unchanged |
