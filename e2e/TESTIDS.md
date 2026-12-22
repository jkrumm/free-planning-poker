# Test ids of the room

The `data-testid` of every interactive element and every seat of the room (`apps/room`), and of the hand the table draws (the entry `apps/room/src/table-entry.ts` mounts). Stage 2 keeps these ids when it gives the room a look: an end-to-end test selects by them and by role, never by text, because the text is in the user's language. `apps/room/test/rules.test.ts` fails when this list and the source differ.

Words follow `docs/v9/UX.md`: seat, card, reveal, final value, next topic, topic, topic queue, access code, invite link.

| Id | What |
|-|-|
| **Page** | |
| `home` | link to /room, in the header of every page and in the room's bar |
| `language` | the language select in the header, and in the room's settings sheet; its value is a language code |
| `language-beta` | in the settings sheet, while the language is one nobody who speaks it has read: the beta mark and what it means |
| `language-catalogue` | its link to the catalogues in the public repository |
| `status` | the connection status in the room's bar (a dot named by the status word below 700 px); `data-status` is the client status (`connecting`, `locked`, `live`, `reconnecting`, ...) |
| `part-failed`, `part-reload` | the line that a part of the room did not load, and its button that reloads the page |
| `room` | the room's frame; `data-layout` is `wide` (1100 px and more), `regular` (700 to 1099 px) or `narrow`; `data-keys` is `ready` once the keys and the command palette answer, which follows the table |
| `table` | the box the table's felt is drawn in (the hand and reactions stand under it, in `stage`); Escape in the rail's panel gives it the focus |
| `table-result` | the result card in the round's column under the round's bar, from 700 px of the room's width (beside the felt from a 680 px stage, under the hand below); while people vote the card lists who has voted and who has not |
| `stage` | the stage from 700 px: the felt with its hand, and the round's column |
| `status-screen` | the card a status that covers the table shows (`connecting`, `reload-required`, `kicked`, `gone`, `no-room`, `locked`, `changed-hands`) |
| `announcer` | the live region |
| **The phone frame** (below 700 px of room width, and a phone on its side) | |
| `phone-bar` | the 48 px bar: home, the room's name on one line, `invite`, `status`, `help` |
| `phone-felt` | the box between the strip (`round`) and the dock; the table's felt scrolls inside it |
| `phone-dock` | the bottom dock: the hand and reactions over the action bar; a column at the right on its side |
| `phone-people` | action bar button: the Room sheet at its People segment; `data-present` and `data-seated` count the seats here and seated |
| `phone-more` | action bar button: the menu with `clear-vote`, `revote`, `phone-reset`, four `phone-segment` and `open-settings` |
| `phone-segment` | menu item: opens the Room sheet at the segment in `data-segment` (`people`, `result`, `topics` or `insights`) |
| `phone-reset` | menu item while people vote: start the round again |
| `phone-outcome` | the strip after the reveal: how the round came out; opens the Room sheet at its Result segment |
| `show-results` | button of the phone's dock after the reveal, under the cards to decide on: opens the Room sheet at its Result segment |
| `open-settings` | the rail's Settings button from 700 px of room width (`data-panel` is `settings`, `aria-pressed` while open), below that the bar's settings button where a status covers the table, else an item of `phone-more` and the gear of the Room sheet |
| `room-menu` | button in the bar below 700 px of room width, where a status covers the table: open the room's menu; none in the phone frame |
| `help` | button in the bar from 700 px of room width and in the phone frame: open Shortcuts and Send feedback |
| `help-shortcuts` | its item: open the command palette |
| `help-feedback` | its item: open the feedback panel |
| `help-docs` | in the help menu and the room menu: the documentation, in a new tab |
| `open-panel` | a rail button that opens a panel, from 700 px of room width; `data-panel` is the panel, `aria-pressed` while it is open |
| `open-palette` | menu item: open the command palette |
| `panel-sheet` | below 700 px the Room sheet (`data-rests`: the points it was given, `data-opens`: the one it opens at), or the feedback form's sheet |
| `sheet-segment` | a segment of the Room sheet (`aria-selected`); `data-segment` is `people`, `result`, `topics` or `insights` |
| `sheet-primary` | the Room sheet's footer: the dock's next step again, as its one button |
| `settings-sheet` | the settings: the sheet below 700 px, the body of the rail's Settings panel from there |
| `settings-more` | button in a group: show or hide what is needed seldom (`aria-expanded`); `data-group` is `room` or `device` |
| `settings-section` | one part of it; `data-section` is the feature (a feature may have several) |
| `theme` | the colour scheme switch in the settings sheet (system, light, dark) |
| `notices` | the one slot over the top of the table that holds `notice`, `connection-slot` (the newer of the two first) and `room-notice` |
| `connection-slot` | the banner of a lost connection, a restarting server or a vote that waits for the line |
| `notice` | a command the room refused, that went nowhere offline, or a vote that came after the reveal; gone with the next welcome, or after 6 s in a live room |
| `unsent-card` | the word on the outline of the person's own card that has not reached the room |
| `room-notice` | a passing line a feature shows above the table, such as a poke aimed at you |
| `notice-action` | the button in it, where the line offers a step (the summary once the queue is estimated) |
| **Home (/room)** | |
| `start` | button: create a room and open it; on the empty table while the device knows no room |
| `create-name-open` | button: show or hide the field for a name (`aria-expanded`) |
| `create-name` | field: a name to book with the new room, optional; there after `create-name-open` |
| `create-name-state` | what the typed name is; `data-state` is `invalid`, `free` or `taken` |
| `create-failed` | alert: no room was created; `data-reason` is `invalid`, `taken` or `failed` |
| `join-address` | field: a room link, number or name |
| `join` | button: open that room |
| `join-invalid` | alert: no link, number or name |
| `join-free` | alert: there is no room at that address |
| `join-create` | button beside it: create one |
| `recent` | list of rooms this device visited, on /room (as tables) and in the switcher |
| `recent-room` | one of them; `data-slug`, `data-pinned` |
| `recent-open` | its link; `aria-current` is `page` for the room you are in |
| `recent-count` | the people in an open room now; `data-count` |
| `recent-visit` | when this device was last there, for a room with nobody in it or no answer |
| `recent-state` | a room with no count; `data-state` is `locked`, `free` or `changed` |
| `recent-menu` | button on a room on /room: open its menu |
| `recent-pin` | menu item: pin to the top, or unpin |
| `recent-remove` | menu item: drop it from the list |
| `recent-all` | button under the first six rooms: show them all |
| `recent-removed` | the line after a removal |
| `recent-undo` | its button: bring the room back |
| `recent-empty` | the page while the device knows no room: an empty table to start at |
| `switcher` | the room's name in its bar from 700 px, and over a status screen: a button that opens the same list; the phone frame has none |
| `switcher-panel` | the panel it opens |
| `back-to-rooms` | link on the page for an address the app has no page for |
| **Creating (/room/new)** | |
| `new-creating` | status on the join screen while the room is created |
| `new-failed` | alert: it failed |
| `new-retry` | button: try again |
| **Entering a room** | |
| `join-screen` | the screen before a seat, on a device without a name |
| `door` | its line under the room's name; `data-state` is `asking`, `open`, `locked`, `released`, `changed`, `silent` or `own` (a room this page has just made), `data-people` the people inside |
| `name-input` | field: your name (a device without one) |
| `join-room` | button: take a seat |
| `code-input` | field: the room password (on the join screen, or status `locked`) |
| `code-submit` | button: enter the room |
| `code-refused` | alert: wrong password |
| `code-paused` | alert: too many wrong passwords, with the seconds until the next try |
| `accept-new-room` | button: take the address as a new room (status `changed-hands`) |
| `to-rooms` | link: to /room instead (status `changed-hands` or `no-room`, or `connecting` for over 10 s) |
| `rejoin` | button: take a seat again (status `kicked` or `gone`) |
| `no-room-create` | button: make the room at this address, or a new one where the address is no name (status `no-room`) |
| `reload` | button: reload (status `reload-required`, or `connecting` for over 10 s) |
| **Seats** | |
| `seats` | the list |
| `seat` | one seat; `data-seat` (index), `data-role`, `data-presence`, `data-state` (`thinking`, `voted`, `revealed`, `spectator`), `data-self` |
| `seat-name`, `seat-role`, `seat-presence`, `seat-vote` | the parts of a seat; `seat-vote` shows a card only after the reveal (and your own card to you) |
| `kick` | button on every seat but your own: remove that seat, after `kick-confirm` |
| `kick-dialog` | dialog: remove that seat from the room? (asked of the one who removes) |
| `kick-confirm`, `kick-cancel` | buttons: remove, keep the seat |
| **Round** | |
| `round` | the round bar; `data-state` is `voting` or `revealed` |
| `round-topic` | button: the topic being estimated, edited in place |
| `round-topic-input` | field: its title, while it is edited |
| `elapsed` | how long the round has run |
| `timer` | the round timer's ring; `data-seconds` is what is left |
| `vote-meter` | "n of m voted", one segment per player |
| `deck` | the hand of cards, drawn by the table while the round is open and the seat is a player |
| `key-hint` | the badge with a card's key on a card of the hand, only while the keyboard is in use (decoration, `aria-hidden`) |
| `card` | one card of the hand; `data-card` is its label; `aria-pressed` for your vote |
| `clear-vote` | button: take your vote back |
| `reveal` | button of the phone's dock, or of the round bar where the felt has none: reveal the cards (else `centre-reveal`) |
| `confirm-reveal` | dialog: players are still thinking |
| `reveal-confirm`, `reveal-cancel` | buttons: reveal anyway, keep voting |
| `missing` | who is still thinking, 20 s into a round: the Votes card's second list from 700 px, above the people in a phone's sheet |
| `missing-seat` | one of them; `data-seat` |
| `poke` | button: poke that seat |
| `countdown` | the ring: the automatic reveal is coming |
| `cancel-reveal` | button: stop it, where the felt has none (a phone, or the invitation in the felt's middle; else `centre-cancel`) |
| `result` | the votes after the reveal: the table's result card, and in the Room sheet the segment's body; a played card is `[data-face]` in it |
| `result-summary` | the average and the decision, the first line of the result card in the Room sheet (not under the table, where the felt says them) |
| `final-values` | in the phone's Room sheet: the row of cards that can be the final value |
| `final-value` | one of them; `data-card` |
| `decided-card` | the card the room decided on, over the middle of the felt; none over the stack of a consensus |
| `final-value-result` | the line a reader hears on the felt once the topic is decided; `data-card` is the final value |
| `revote` | button of the round bar or the phone's menu: vote again on the same topic, where the felt does not offer it (`centre-revote`) |
| `next-topic` | button of the round bar or the phone's dock: close this topic and move on, where the felt does not offer it (`centre-next`) |
| `centre-reveal` | button in the table's centre while people vote: reveal the cards; disabled with no vote in |
| `centre-cancel` | button in the table's centre during the countdown: stop the automatic reveal |
| `centre-reset` | the quiet button under it: start the round again |
| `centre-revote` | button of the whole table after the reveal (the arena and the landing page; the room's felt has none, see `revote`): vote again on the same topic |
| `centre-next` | button of the whole table after the reveal (the arena and the landing page; the room's felt has none, see `next-topic`): close this topic and move on |
| `decide` | group of buttons of the table after the reveal: the cards to decide on, one button each |
| `decide-card` | one of them, and one of the other cards in the open menu; `data-card` |
| `decide-other` | button after them: opens the rest of the deck's numbered cards |
| **Topics** (the panel) | |
| `topic-queue` | the panel's content; a CSV file may be dropped anywhere on it |
| `topic-paste` | field: new topics, one per line; Enter adds them |
| `topic-add` | button: add them |
| `topic-csv` | the drop zone and file button for a tracker's CSV export |
| `csv-error` | alert: the file is no export; `data-reason` is `type`, `size`, `unreadable`, `no_title` or `no_topics` |
| `csv-preview` | what a chosen file holds, before anything is added; `data-count` |
| `csv-line` | one of its first topics |
| `csv-beyond` | alert: how many of them do not fit; `data-count` |
| `csv-add`, `csv-cancel` | buttons: add them, drop the preview |
| `topic-overflow` | alert after an addition: not everything went; `data-count` is how many did not fit |
| `topic-places` | how many places the queue still has; `data-count` |
| `topic-empty` | hint: nothing is queued |
| `topic` | one topic; `data-state` (`queued`, `active`, `done`, `skipped`), `data-topic` (id). Its handle, the button before it, moves it by drag or the arrow keys |
| `topic-name`, `topic-state` | its title, its state |
| `topic-ref` | its ticket reference: a link where the topic has an address, else the key as text |
| `topic-final`, `topic-no-final` | its final value (`data-card`), or the words that it has none |
| `topic-activate` | button: estimate this one next |
| `topic-edit` | button: open or close its editor |
| `topic-editor` | the open editor |
| `topic-title` | field: rename |
| `topic-rename` | button: save the title |
| `topic-settle` | button per card: set or correct the final value; `data-card` |
| `topic-up`, `topic-down` | buttons: move it |
| `topic-remove` | button: remove it, while it is queued |
| **Summary** (the panel) | |
| `summary` | the panel's content; `data-phase` is `loading`, `failed` or `ready` |
| `summary-copy`, `summary-download` | buttons: copy the route's Markdown, save its CSV as a file |
| `summary-refresh` | button: read the summary again |
| `summary-outcome` | what the last copy or export did; `data-outcome` is `copied`, `downloaded` or `failed` |
| `summary-loading`, `summary-failed`, `summary-empty` | the words while it loads, an alert when it did not, the hint when the room has no topic |
| `summary-list` | the list of topics |
| `summary-topic` | one topic; `data-topic` (id), `data-open` (`true` while it has no final value) |
| `summary-title` | its title, a link where the topic has an address |
| `summary-open` | the mark on a topic without a final value |
| `summary-value` | its final value, or its most common card while open (`data-card`) |
| `summary-spread`, `summary-rounds`, `summary-duration` | its lowest to highest card, its rounds (`data-count`), its time |
| **Your seat** | |
| `rename-input`, `rename` | field and button: change your name |
| `role-toggle` | button: become a spectator or a player |
| `hand-role` | the same swap in the hand's place: at the end of the reactions' row for a player, where the cards would be for a spectator |
| `spectators` | the people who only watch, in their card under the result (`packages/table` `voters.tsx`); absent where nobody watches |
| `leave` | button: leave the room |
| **Settings** (in the settings sheet) | |
| `settings-room`, `settings-profile`, `settings-device` | the groups of the room, the profile and this device |
| `setting-deck` | select: the deck; `custom` shows the field for its cards |
| `deck-cards` | text: the cards of the room's deck |
| `deck-later` | text: the deck is not the open round's, it applies from the next round |
| `custom-deck`, `custom-deck-save` | field and button: the cards of a custom deck |
| `custom-deck-error` | alert: what is wrong with the typed cards |
| `auto-reveal` | switch: reveal when everyone has voted |
| `setting-countdown` | select: the wait before it |
| `setting-timer` | select: the round timer |
| `setting-reactions` | switch: reactions for everyone |
| `profile-name`, `profile-name-save` | field and button: your name, kept on this device and shown at your seat |
| `pref-sound`, `pref-calm`, `pref-haptics`, `pref-notices`, `pref-shortcuts` | switches: sound, calm mode, vibration, join and leave notices, single-key shortcuts |
| `pref-reset` | button: ask to set this device's preferences back to their defaults |
| `pref-reset-ask`, `pref-reset-confirm`, `pref-reset-cancel` | the question, and its two buttons |
| **Inviting** | |
| `invite` | button in the bar: copies the invite link and opens the panel |
| `invite-icon` | the button's icon; `data-copied` is `true` for a moment after a copy, as a check |
| `invite-panel` | the panel the button opens |
| `invite-outcome` | status in the panel: the link was copied or not; `data-outcome` is `copied` or `failed` |
| `invite-center` | the invitation at the table's centre, while a person sits alone |
| `invite-link` | readonly field, in the panel and at the centre: the link; in a locked room it ends in `#<password>` (`encodeURIComponent`) |
| `invite-copy` | button: copy the link |
| `invite-share` | button: open the system's share sheet, where the device has one |
| `access-code` | the password of a locked room, to read out: in the panel, at the centre and in the lock section |
| **The lock (settings sheet)** | |
| `access-state` | text; `data-access` is `open` or `locked` |
| `lock-code`, `lock-typed` | field and button: lock with a typed password, or change to it |
| `lock-generated` | button: lock with a generated password, or change to one |
| `sign-out` | switch: everyone else enters again |
| `unlock` | button: unlock |
| `access-outcome` | status of the last lock request (in the lock section) or name request (in the address section); `data-outcome` |
| **Address (settings sheet)** | |
| `room-address` | text: the room's primary address, a number or a name |
| `book-name`, `book-name-submit` | field and button: book a name, or change it |
| `name-check` | status of what is typed; `data-state` is `invalid`, `checking`, `free`, `taken`, `mine` (a former name of this room), `current` or `unknown` |
| `room-title`, `room-title-save` | field and button: the room's display name |
| `name-rule` | text under a name field while it holds a name the room refuses; `data-state` is `characters` or `long` |
| **Feedback (the panel)** | |
| `feedback-form` | the form: a title and optional details, sent to the factory's door |
| `feedback-title` | field: the title, required, at most 200 characters |
| `feedback-text` | field: the details, optional, at most 2,000 characters |
| `feedback-count` | the count of the details, "n of 2,000 characters" |
| `feedback-send` | button: send the feedback |
| `feedback-refused` | alert: a send that did not go; `data-outcome` is `untitled`, `invalid`, `busy`, `unavailable` or `failed`; the text stays |
| `feedback-sent` | the thank-you line that replaces the form once a message is sent |
| `feedback-again` | button: send another message |
| **Insights (the panel)** | |
| `insights` | the panel's content; `data-phase` is `loading`, `error`, `empty` or `ready` |
| `insights-loading` | the cards while the room's history is being read |
| `insights-empty` | the empty state: no round has been revealed in this room yet, and it says to reveal the first |
| `insights-error` | alert: the history could not be read; `data-reason` is `refused` or `unavailable` |
| `insights-retry` | button: read it again |
| `insights-rounds` | the figure of the rounds played; `data-count` is every round of the room |
| `insights-more` | button: show or hide the cards, the history and who took part (`aria-expanded`) |
| `insights-sessions` | the card with the line of rounds per session |
| `insights-consensus` | the figure with the share of rounds with consensus; `data-share` is 0 to 1 |
| `insights-spread` | the figure of the typical spread; `data-positions` is the median distance between the lowest and the highest card in deck positions |
| `insights-reveal` | the figure of the time to reveal; `data-seconds` is the median |
| `insights-wins` | the card with the bars of how often each card was the final value; `data-cards` is how many cards won |
| `insights-votes` | the votes per round; `data-votes` is the votes of every round |
| `insights-spectators` | the spectators per round; `data-count` is the spectators of every round |

## The panel rail

From 700 px of room width the rail and its panel are basalt-ui's `PanelRail`. Its buttons take the ids above; the rest is found by the part's slots.

- The icons: `[data-slot=panel-rail-strip] button`, each with `data-panel` (`people`, `topics`, `insights`, `settings`).
- A count on an icon (spectators on People, topics without a final value on Topics): `[data-slot=panel-rail-badge]` beside the button, absent at zero.
- The open panel: `[data-slot=panel-rail-panel]` with `data-panel` (those four or `feedback`) and `data-state` `docked` (beside the table, from 1280 px) or `overlay` (over it).
- Its title and close button: `[data-slot=panel-rail-title]`, `[data-slot=panel-rail-close]`.
- An icon's tip, the bar's included (basalt-ui's `RichTooltip`): `[data-slot=tooltip]`.
