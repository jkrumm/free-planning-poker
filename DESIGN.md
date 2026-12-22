# free-planning-poker — Design

> Seeded by `basalt-ui init`, then yours: `sync` never rewrites it and no version is stamped here
> (run `basalt-ui doctor` for the version). It records this app's intent and its narrow deltas; the law is in
> the `basalt-*` rules the `AGENTS.md` block lists. The managed `AGENTS.md` block states the precedence once and does not
> import this file, so an agent reads it by name before it designs a screen.

## Identity

free-planning-poker inherits the basalt-ui identity. Every color is derived by `basalt-ui tokens:css` from
the flags recorded in `.basalt/manifest.json`, so this region names no value. Silence means "the defaults, unchanged".

- **Accent hue:** blue (one accent, spent where a decision turns on it)
- **Palette flags:** none set. Record a non-default `--accent`, `--neutral`, `--vibrancy` or `--accents` here, with its reason.
- **Density:** the `data-density` default (`dense`, `normal` or `comfortable`) if not `normal`, with its reason. Radius has no knob and the three faces ship in `fonts.css`.
- **Mark:** the app icon leads: `public/favicon.svg` (the coloured chip on black) stands over the wordmark Free-Planning-Poker.com in the hero and the close of the landing page (verdicts v12, v33, v67). Version 1's white chip was the owner's choice of 2026-12-20 ("logo, yes"); the app icon is that chip in its colours.
- **Motif:** the card. A planning poker card with its value in the middle only, as the game's cards (v49): drifting in the night bands, lying round the demo, stacked as votes in the result card's tones (v21, v39) and dealt as your own deck. The night bands take two beams of the brand's light, from above at the top and from below at the close (v48).
- **Instead of:** a free planning poker tool that stops after a few rounds or players (Planning Poker Online caps a free game at 9 rounds and 5 issues, `apps/site/src/content/vs/planning-poker-online.md`), or an old interface that is hard to use.
- **Their words:** not yet sourced from a user. The owner's account of them: "was die Leute halt nervt, ist, dass sie nach ein paar Votes dann nicht mehr weitermachen können".
- **Taken:** no sign-up, one shared link, and a poker table that is fun to play at; free, with no cap on rounds or rooms.
- **checked:** 2026-12-21 (the landing page of the design sitting, `docs/design/landing.md`); 2026-12-20, against `docs/v9/UX.md` (30 players a room, no account, no cookie) and `src/content/vs`.
- **References:** P-06 (Linear) and P-07 (Kizupi) on `docs/design/shelf.md`.

The owner's verdicts on this product's look and words are in `docs/design/verdicts.md`. No agent writes a rule from one note.

## Direction

Drafted on 2026-12-20 from the owner's dictation (his words in `docs/design/verdicts.md`); he corrects it.

Free Planning Poker is the simplest way for an agile team to run planning poker: no sign-up, share a link, and everyone sits at a gamified poker table that is fun to use. It does one job and does it well, and it stays free. A page that sells it is straight: it shows the room working, explains the features plainly, and claims nothing it cannot back. The room is the product; the site keeps its tone simple and never overcomplicated.

## Series

The color of a metric is authored once, as a `{ light, dark }` pair under `series.<group>.<key>` in
apps/room/src/basalt.tokens.ts; a chart takes the pair, an HTML mark `groupTokens('<group>', …)`'s variable. A
series earns a hue for a trend, a status or a split a reader must tell apart; the rest stay neutral. A counted thing
keeps its one hue everywhere (group `counts`); page views stay neutral.

| Series | Key | Why it earned a hue |
|-|-|-|
| `counts` | `users` | users, on the site's charts and in the room |
| `counts` | `estimates` | votes and rounds: the site's history, the Insights panel's rounds line and winning-card bars |
| `counts` | `rooms` | rooms, told apart from users where one chart draws both |
| `table` | `chalk` | white on the felt in every scheme; a brand fill's ink turns dark under higher contrast |
| `table` | `felt` | the table's felt (packages/table), the game's one authored colour |
| `table` | `rail` | the table's flat brown rail, the owner's pick (docs/v9/evidence/table-pick.md) |
| `table` | `cardFace` | a card's face, basalt's inset (light) and raised (dark) resolved for the table |
| `table` | `cardBack` | a card's back and the viewer's own plate, basalt's brand fill mixed into ink or canvas |
| `table` | `glow` | the light on the felt and the celebration of a consensus |

## Deviations

A deviation only narrows a default (a smaller set, a stricter limit) and carries its reason on the
same line, set off by " — ", " -- ", " because " or "reason:" (`- no dark charts — print needs light`). A deviation that widens the law is an eject or a waiver, recorded where it lives.

- _none yet_
