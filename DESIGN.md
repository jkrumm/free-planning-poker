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

## Direction

_A person writes this: what the app is for, who reads it, the tone it keeps. Agents leave it empty._

## Series

The color of a metric is authored once, as a `{ light, dark }` pair under `series.<group>.<key>` in
apps/room/src/basalt.tokens.ts; a chart takes the pair, an HTML mark `groupTokens('<group>', …)`'s variable. A
series earns a hue for a trend, a status or a split a reader must tell apart; the rest stay neutral.

| Series | Key | Why it earned a hue |
|-|-|-|
| `insights` | `rounds` | the Insights panel's line of rounds per session, the trend a reader follows |
| `insights` | `wins` | the bars of the cards that won, a count of another kind than the line above |
| `table` | `felt` | the table's felt (packages/table), the game's one authored colour |
| `table` | `rail` | the table's flat brown rail, the owner's pick (docs/v9/evidence/table-pick.md) |
| `table` | `cardFace` | a card's face, basalt's inset (light) and raised (dark) resolved for the table |
| `table` | `cardBack` | a card's back and the viewer's own plate, basalt's brand fill mixed into ink or canvas |
| `table` | `glow` | the light on the felt and the celebration of a consensus |

## Deviations

A deviation only narrows a default (a smaller set, a stricter limit) and carries its reason on the
same line, set off by " — ", " -- ", " because " or "reason:" (`- no dark charts — print needs light`). A deviation that widens the law is an eject or a waiver, recorded where it lives.

- _none yet_
