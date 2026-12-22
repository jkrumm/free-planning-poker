# The table brief

You are building one entry in the table arena of Free Planning Poker, an open-source planning poker app: a team opens a room, everyone picks a card in secret, the cards are revealed together. Your entry is the table: the surface where the seats sit, the cards are played and the reveal happens. Entries are built against this same brief and the owner picks the pieces he keeps. This file is everything you need; you do not have to read anything else in the repository.

**This is round 2.** Round 1 built eight directions (grid, list, board game, paper and more) and the owner kept none: most were not a poker table at all, the cards were blank boxes, and nothing showed at a glance who voted what. Round 2 builds one thing, as well as it can be built: **a poker table that feels like a real card game.** The table is Free Planning Poker's signature. An entry that is not recognisably a poker table is out, however good it is otherwise. Name your take on it in one line in the manifest's `direction`.

## The goal

The owner judges each point on the screenshots and the recordings. Every point must hold.

1. **A real poker table.** An oval table with a padded rail of warm, matte wood around a felt surface, seen from above (the owner, 2026-12-05: wood, not a band in the felt's colour). The felt is calm: a soft light falling off towards the rail, no repeating dot, grain or noise pattern. On a laptop with 2 to 9 people the table fills the box and every seat sits at the rail.
2. **Cards that are playing cards.** Portrait, rounded corners, a plain modern face with the value once, large and centred in neutral ink (no corner indices, no suit marks, no brand blue), on a soft surface rather than stark white, and a designed back in a quiet, deep tone (a pattern built from the game tokens, the same on every card). A face-down card shows that back, never a blank box.
3. **Thirty people, still a table.** 10 to 30 seats stay around the rail on the laptop and the wall screen: the table grows, seats shrink in steps, long names truncate with the full name in the accessible name. Never a fallback to a plain grid there.
4. **Phone first.** At 360 × 640 the table turns portrait (a tall oval) with your seat and your hand at the bottom, inside thumb reach, and everyone else on the rail. 9 seats read without zooming; at 16 and 30 the rail holds compact seats (picture and card) and the names live in the result.
5. **Who voted what, at a glance.** After the reveal the result groups people by value: one group per played value, low to high, each showing the value, the count and the names of who played it (names, no pictures), with the lowest and the highest group marked quietly, by words or position rather than icon badges. This is a result panel, not a summary on the felt: on the laptop and the wall screen it sits beside the table, on the phone under it, and the felt keeps only the round's state and the outcome headline. The panel reads as a professional data view that still belongs to the game, as v1's sidebar did, built from basalt-ui's charts, table and cards: the distribution, the suggested value, the lowest and highest, who voted what. It builds while the cards turn, so the motion explains the result. Spectators have a clear, quiet place beside the table.
6. **Motion that means something.** A vote: your card leaves the hand and lands face down at your seat; the others' cards land face down at their seats as they vote. The reveal: the cards turn in one quick wave around the table (a 3D flip), then the groups assemble. Consensus: the cards gather into one stack in the centre and one celebration plays. Springs over linear tweens; nothing loops; the reveal ends within 1.6 s; with reduced motion every end state appears at once.
7. **Finished like a game, not a form, and modern.** Depth from light and shadow (a highlight on the rail, card shadows that lift while a card moves), crisp type, and nothing clipped or overlapping in any scenario, container or theme. Quiet and professional, never the look of a generic online poker room: round 1's `felt` is the benchmark for restraint. Name plates stay put while cards land, turn and group.

Not wanted: a grid, list, chat or board-game look; a busy felt texture; blank rectangles as cards; motion that only decorates.

### Work like this

- Build the 9-seat split reveal on the laptop to its final look first, then the phone, then 30 seats, then every other scenario.
- After every `make arena-score`, Read these screenshots under `arena/scores/<name>/shots/` and judge each of the seven points on each: `laptop-light/9-split-reveal.png`, `laptop-dark/9-voting.png`, `phone-light/9-split-reveal.png`, `phone-dark/9-voting.png`, `laptop-light/30-split-reveal.png`, `phone-light/30-split-reveal.png`, `wall-light/16-unanimous-reveal.png`. Write the verdict per point and shot in `arena/entries/<name>/NOTES.md`, then fix the weakest point first.
- A green scorecard is the floor, not the goal. Stop when every point holds on every one of those shots, after three rounds at the least.

## What is fixed

**The contract.** Your entry is one React component and one manifest, exported from `arena/entries/<name>/index.tsx` as `entry`. The component gets what one person sees of the room and reports what that person wants to do. It knows no socket, no store and no server, so the same component later runs in the room, in the arena and on the landing page.

**The scenarios.** The arena plays the same scripted sessions to every entry, frame by frame:

| Dimension | Values |
|-|-|
| Seats | 2, 5, 9, 16, 30 |
| Phase | voting, countdown, unanimous reveal, split reveal, second vote, settled |
| People | someone away, someone reconnecting, spectators (more of them in larger rooms) |
| Container | 360 × 640 (phone), 1280 × 800 (laptop), 1920 × 1080 (wall screen) |
| Preferences | light and dark, reduced motion on and off |

**The floor.** The scorecard checks each rule; an entry that fails one is not judged further.

| Rule | How the scorecard checks it |
|-|-|
| Seats and cards are real elements in reading order with accessible names | one element with `data-seat="<index>"` per seat, in the DOM order of `view.seats`, each with a non-empty accessible name; after a reveal, every played card is an element with `data-card="<label>"` and `data-card-of="<seat index>"` and an accessible name |
| Everything can be done from the keyboard | it tabs through your table and presses Enter (then Space; where Enter opened a menu, End and then Space) on every stop; every intent type must be reported at least once (vote, clear, reveal, reset in voting; cancel in the countdown; settle (the button reads "Decide"), revote, next after a reveal; react and kick anywhere) |
| With reduced motion the reveal shows its end state at once | a screenshot two frames after the reveal equals one taken after `settle` (the reveal's CSS animations have ended); a script-driven move after the first paint is not sampled |
| At 30 seats the reveal keeps a median frame of at most 20 ms | Chrome's CPU slowed four times, every frame of the 2 s after the reveal measured, on the laptop and the phone container |
| At most 60 kB gzip of your own code | your directory built with every package left out |
| No colour literal outside the tokens | your source is scanned for hex colours, colour functions (`rgb(`, `oklch(`, …) and named colours; `color-mix()` of two tokens is fine |
| Imports only the contract and stays inside its directory | no relative import leaves your directory; no import of the room client, the server code or the simulator |

Beside the floor, the scorecard fails when the entry throws in any scenario, container or theme, when two runs of one scenario differ (read no clock but `now` and no chance), and when two copies of the entry side by side in the gallery's compare mode do not show the same frame. A part you load lazily puts an element with `data-pending` in its fallback, so the scorecard waits for it before it looks.

## What is free

Everything the goal does not fix: the rail's material, the cards' back, the lighting, how a card travels, the layout steps between 9 and 30 seats, sound, a canvas layer under the elements. Whatever you do, the result must lead with the spread, the reveal must end within 1.6 seconds, and nothing may animate in a loop.

## The contract

The types live in `@fpp/table/contract`. Read `packages/table/src/contract.ts`: every field has a comment. In short:

| Prop | What it is |
|-|-|
| `view` | What this person sees (`View` from `@fpp/room-core/types`): `self` (their seat index), `room` (name, settings, deck), `seats` (index, name, role `player` or `spectator`, presence `active`, `away`, `reconnecting` or `gone`), `topics` (the active one has `state: 'active'`, a decided one a `final`), `activity.rounds` and `activity.current` (the current round's `state` is `voting` or `revealed`, `votes` lists who voted; another seat's `card` is `null` until the reveal, your own is set; `countdown` is set while an automatic reveal counts down) |
| `now` | The room's clock in ms. Count the countdown against it, never against `Date.now()` |
| `size` | Your box in CSS pixels. The host renders you into exactly this box with `overflow: hidden` and `container-type: size`, so container queries work; scroll inside yourself if you must |
| `preferences` | `calm` (no reactions, no confetti, no sound), `reducedMotion` (no movement at all), `sound` (you may play sounds), `theme`; optionally `haptics` (a 10 ms vibration when your own card lands) |
| `messages` | Every word you show or announce, already in the person's language: labels, accessible names, counts, the outcome line. You write no visible string yourself |
| `onIntent` | Report what the person does: `vote` (with a card), `clear`, `reveal`, `reset` (start the round again while people vote, offered where `messages.reset` is given), `cancel` (the countdown), `settle` (decide the round on a card that has a number; the person reads "Decide"), `revote`, `next`, `react` (an emoji at a seat or at the table), `kick` (remove another person from the room, labelled `messages.remove(name)`), `poke` (nudge a player with no card yet, labelled `messages.poke(name)`; only where the host passes `pokes`, which the arena does not). Intents name no round: the host fills it in |
| `center` | Optional content the room puts at the table's centre, such as an invitation while someone sits alone. Draw it when given |
| `effects` | Reactions and pokes in flight: `{ id, kind, from, to, emoji, at }`. Draw them or ignore them, but survive any number, including one aimed at a seat that has left |
| `docked` | Optional. The host shows the round's top strip beside you (the room's round dock): the topic, the round and the timer. Leave those out and give their room to the table; keep every action |
| `part` | Optional, and yours to ignore. `felt`: draw the seats, the pot, the centre and the cards on the felt only. `dock`: draw the reactions, the hand and, once revealed, the cards to decide on or the outcome only. Neither draws the result, Vote again or Next topic, which the host offers. Absent or `all`: everything |
| `keyHints` | Optional. The key that votes each card of the hand, by the card's label: draw it as a small badge on that card, `aria-hidden` and moving nothing. The room passes it only while the keyboard is in use |
| `quietUntil` | Optional. A time on the clock of `now`: play no sound, tick or confetti for a change that arrives before it (the room sets it after its own reconnect) |

Two helpers you may import: `distribution(deck, votes)` from `@fpp/room-core/view` (votes per card in deck order) and `SPECIAL_CARDS` from `@fpp/room-core/types` (`?` and `☕`, offered after the deck's cards). The table shows names, not pictures (the owner's verdict of 2026-12-05); never draw a picture of your own. Your imports are limited to React, `motion`, `@fpp/table/contract`, `@fpp/room-core/types`, `@fpp/room-core/view`, `basalt-ui`, `basalt-ui/charts`, `basalt-ui/table`, `basalt-ui/cards` (for the result panel) and files in your directory. An entry that builds on basalt-ui's parts is declared as a `parts` root of its own and as `bespoke` in `.basalt/manifest.json` (then `basalt-ui sync`), and may then import `basalt-ui/ui/*` too: its controls are basalt-ui's `Button` and `Pressable`, not raw buttons. Three groups of words are optional, so a host may leave them out: `messages.result` (the panel), `messages.decide` (the label before the cards a round may be decided on) and `messages.timer` (the voting time, counted from the round's `startedAt` to `now` and stopped at `revealedAt`).

A minimal entry:

```tsx
// arena/entries/my-entry/index.tsx
import type { Entry, TableProps } from '@fpp/table/contract'
import styles from './table.module.css'

function Table({ view, messages, onIntent }: TableProps) {
  const round = view.activity.rounds.find((candidate) => candidate.id === view.activity.current)!
  return (
    <section className={styles.table} aria-label={messages.table}>
      <ul>
        {view.seats.map((seat) => {
          const vote = round.votes.find((candidate) => candidate.seat === seat.index)
          const status = vote === undefined ? 'waiting' : round.state === 'revealed' ? 'revealed' : 'voted'
          return (
            <li key={seat.index} data-seat={seat.index} aria-label={messages.seat({ name: seat.name, self: seat.index === view.self, status })}>
              {seat.name}
              {vote?.card ? (
                <span data-card={vote.card.label} data-card-of={seat.index} role="img" aria-label={messages.card(vote.card)}>
                  {vote.card.label}
                </span>
              ) : null}
            </li>
          )
        })}
      </ul>
      {round.deck.cards.map((card) => (
        <button key={card.label} type="button" aria-label={messages.voteFor({ card, selected: false })} onClick={() => onIntent({ type: 'vote', card })}>
          {card.label}
        </button>
      ))}
    </section>
  )
}

export const entry: Entry = {
  manifest: { name: 'my-entry', direction: 'One line that names your direction', author: 'As the prompt names you', dependencies: [] },
  Table,
}
```

The reference entry, `arena/entries/reference`, is the same idea complete: every intent, every status, the countdown, the outcome. Copy it to start: `cp -r arena/entries/reference arena/entries/<name>`, then change `manifest.name` to `<name>`. `author` is the name the prompt gives you, or `unnamed`. It is plain on purpose and is never a candidate.

## How to build it

- **Styles.** Use CSS modules (`*.module.css`), so your class names cannot collide with another entry shown beside yours. Use logical properties (`margin-inline-start`, `inset-inline`), never left and right: the room will be translated into right-to-left languages.
- **Colours and type** come from the tokens below, as CSS variables, never as values.
- **Motion.** Animate `transform` and `opacity`. Keep every duration and easing of your entry in one file (`motion.ts`), built on the motion tokens. Read basalt-ui's motion guideline, `node_modules/basalt-ui/docs/motion.md`, before the first animation; the tokens and that one file are the rule. The motion tokens are `0ms` under reduced motion, but also read `preferences.reducedMotion` and render the end state directly: the scorecard fails a reveal that still moves. The `motion` library (14.14.0) is installed for you; CSS alone is equally welcome. The React Compiler is not on in the arena.
- **Sound** plays only when `preferences.sound` is on and `calm` is off. Assets count towards your 60 kB.
- **Text** only from `messages`. Card labels, seat names and topic titles come from the view and are shown as they are.
- **Large rooms.** 30 seats is a real case: names of 20 characters, a Chinese name, three spectators, two people away. Test it first, not last.

### Tokens

The arena defines these for light and dark on your box.

| Kind | Tokens |
|-|-|
| Surfaces | `--basalt-canvas`, `--basalt-inset`, `--basalt-card`, `--basalt-raised` |
| Text | `--basalt-ink`, `--basalt-ink-muted`, `--basalt-ink-faint` |
| Lines and states | `--basalt-hairline`, `--basalt-input`, `--basalt-hover`, `--basalt-selected`, `--basalt-scrim` |
| Accent | `--basalt-brand` (as text), `--basalt-brand-fill` (as fill), `--basalt-on-brand` (text on that fill) |
| Status | `--basalt-good`, `--basalt-warn`, `--basalt-bad`, `--basalt-info` |
| The game | `--fpp-felt`, `--fpp-rail` (the table's wooden rail), `--fpp-card-face`, `--fpp-card-back`, `--fpp-glow` |
| Depth and shape | `--basalt-shadow-raised`, `--basalt-shadow-overlay`, `--basalt-radius-card`, `--basalt-radius-ctrl`, `--basalt-radius-chip`, `--basalt-hit` (44 px touch target) |
| Type | `--basalt-font-sans`, `--basalt-font-head`, `--basalt-font-mono`, `--basalt-text-xs` to `--basalt-text-display`, `--basalt-weight-body`, `-medium`, `-strong` |
| Motion | `--basalt-dur-fast` (150 ms), `--basalt-dur-base` (250 ms), `--basalt-dur-slow` (400 ms), `--basalt-ease`, `--basalt-ease-enter`, `--basalt-ease-exit`, `--basalt-spring`, `--basalt-spring-bouncy`, `--basalt-stagger` |

A shade you need and do not see is a `color-mix()` of two tokens, e.g. `color-mix(in srgb, var(--fpp-felt) 80%, var(--basalt-ink))`. These are the names of the owner's design system, basalt-ui 3; when it is installed, the real values replace the arena's, and your entry keeps working.

## Running it

Do this from the repository root, after `bun install`:

| Command | What it does |
|-|-|
| `make arena` | builds the gallery with every entry and renders every entry through every frame of every scenario (fails on a crash), about 5 s |
| `bun run --filter @fpp/arena preview` | serves the built gallery for a person to look at: choose the entry, the scenario and the container, play, pause, step and scrub, compare two entries side by side; the address bar holds the whole selection |
| `make arena-score ENTRY=<name>` | the scorecard, about 2 minutes: writes `arena/scores/<name>/index.html` with every end-state screenshot, recordings of the split reveal at 9 and 30 seats, frame times, axe's accessibility findings, your bytes and the floor; exits non-zero when a rule of the floor or one of the checks beside it fails; `arena/scores/<name>/score.json` says which, with the scenario and the element |
| `make check-fast` | format, lint, types and the unit tests of the repository; must pass before you open the pull request |
| `make fmt` | formats every file when the format check fails |

If you cannot watch a browser, read the screenshots under `arena/scores/<name>/shots/` (one per scenario, container and theme): they are what the owner sees first. Never start a dev server that keeps running.

## Submitting

- One directory, `arena/entries/<name>` (lowercase letters, digits and dashes), and one pull request into `master`. Nothing outside the directory changes. The one exception is a package you need that is not installed: add it with an exact version to `arena/package.json`, commit the `bun.lock` change, and list it in `manifest.dependencies` as `name@version`. The table's own colours (felt, rail, card face, card back, glow) may also change, light and dark together: they are authored in `apps/room/src/basalt.tokens.ts` and `apps/arena/src/game-tokens.css` aliases them as `--fpp-*`.
- The pull request says your direction in its first line, then the floor table from your scorecard and the frame times, and attaches three screenshots: `laptop-light/30-split-reveal.png`, `phone-dark/9-voting.png` and `wall-light/5-unanimous-reveal.png`.
- No CI job scores an entry since the arena closed (2026-12-07): run the scorecard yourself.
- Commit messages follow `<type>: <subject>`, at most 80 characters, with no scope: for example `feat: a felt table under a lamp`.

## How entries are judged

1. The floor, by machine: an entry that fails it is out.
2. The scorecard's numbers, read side by side: frame times, bytes, accessibility findings.
3. The owner, in the gallery and on his phone. Does it feel like a round of cards? Does it read at 30 seats? Does it hold on a phone? Does the reveal land?

The pick may take the table from one entry and the reveal from another, so a strong piece in an entry that is weak elsewhere still counts. Make one thing excellent rather than everything adequate.
