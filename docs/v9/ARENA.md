# The table arena: its record

This page is the record of the table arena, which closed on 2026-12-07. An entry is one directory under `arena/entries`; its brief is `docs/v9/TABLE-BRIEF.md`, and that file is all an entrant gets.

## The outcome

The arena closed on 2026-12-07; its entries stay beside the reference. The pick is `table-fable`, built into `packages/table` and listed as the entry `table` (`docs/v9/evidence/table-pick.md`). No new entry is started; the gallery and the scorecard stay for work on the table. What the rounds taught: eight directions gave tables that were not poker tables, and cheap seats stopped at a green scorecard; the pick came from one direction on the strongest seats.

## Score an entry

`make arena-score ENTRY=<name>` from the repository root, about two minutes; No CI job scores an entry since the arena closed; it stays in the repository as a gallery. The command writes `arena/scores/<name>/index.html`. Read it top down:

| Section | Read it as |
|-|-|
| Floor | every row must say pass; a fail is not judged further, its detail says where |
| Size | own code against the 60 kB limit; "adds" is what the room's bundle grows by, its libraries included |
| Reveal frame times | the 30-seat rows decide; a median near 16.7 ms is a reveal that costs nothing, a worst frame over 50 ms is a stutter you will see on a phone |
| Determinism | must say identical; otherwise the entry reads the wall clock or chance |
| axe | serious and critical findings count against the entry even though they do not fail it |
| The split reveal | the two recordings: the reveal as a person sees it, at 9 and at 30 seats |
| End states | every scenario in every container and theme; look at the phone column first |

## See it in the gallery

At https://next.free-planning-poker.com/arena/, or locally: `make arena`, then `bun run --filter @fpp/arena preview` and open the address it prints. The beta host gets the gallery with every deploy of the site (`make site-deploy` copies it into the beta build), so an entry is there once it is merged; scorecards are not deployed, so its scorecard link works only locally. Choose the entry, the scenario and the container; play, step or scrub; pick a second entry under "Compare with" to run both in step. The address bar holds the whole selection, so a link shows anyone the same frame. Each entry links its scorecard.
