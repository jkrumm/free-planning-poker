# /analytics

- **Who opens it:** someone deciding whether the tool is used: a visitor, a journalist, the owner.
- **Question:** is Free Planning Poker used, does it grow, and how do teams estimate with it?
- **The six answers, top to bottom:** used now (votes, rounds, new voters and rooms of the last seven complete days, this week so far and all time under each), growing (the history over 3 months, 12 months or all), who finds it (visits and page views, then countries, sources, devices), how teams estimate (the rounds that end within one card, full agreement by table size, votes per card), who comes back (returning users and rooms, then a line per year of new voters), when they play (rounds by weekday and hour, the busiest one named).
- **Colour:** each chart wears the hue of what it counts (`DESIGN.md`, Series): votes and rounds teal, users blue, rooms orange, in the figure too. Visits and page views stay in ink, a change in a neutral tone.
- **Names:** a new voter has voted for the first time; who opened the app is more people and has its own label.

Layout, refresh and the definitions: `../site-stats.md`. No prose above the figures and no section headings: each card's title names what it shows.

## Shot rounds

- 2026-12-14 stats-2: basalt-design-reviewer, 7 P1 (it could not write `last.json`: basalt-ui issue_7193). Fixed: the period on the consensus and deck cards, the consensus line starting at the first round. Left: no last week figure before a week of data is behind it (decided, `../site-stats.md`), one accent on all four charts, the sparklines without a caption, a deck without its unplayed cards (fixed since, issue_7194), zero weeks drawn as bars (issue_7192), the unhydrated chart (issue_7191).
- 2026-12-14 stats-3: detect 100 (P0 0, P1 0).
- 2026-12-22 shots-a5: basalt-design-reviewer, 5 P1. Fixed: the retention switch read as a date filter ("Rolling 30-day count"), "Opened the app" without its period, the years' end labels swapped and the visits' label leader read as a spike (both charts take a legend), y ticks under the lines at 390 (a gutter). Left, P3: two bar labels on leaders at 390, one Retry note per failed visits card.
- 2026-12-22 shots-a6, six languages at rest, empty, loading and error: detect one P1, the retention dates of pt-BR overlapping at 390; fixed with month ticks.
- 2026-12-22 shots-a7: detect 100, basalt-design-reviewer P0 0, P1 0. Fixed after it: the retention subtitle says what a day counts, the visits' axis reads whole numbers. Left: the draft notice of a translated page has no inset (P2, `base.astro`, every draft page).
