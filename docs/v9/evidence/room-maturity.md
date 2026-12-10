# The matured room against the owner's targets

Measured on 2026-12-09 on `master` at `b6ac2f9ff16a31e13624461c3df9f93dd1bb8527`, with `e2e/polish/maturity.e2e.ts` on top (the one file added; it changes no number here). Host: the mini (M2 Pro, 12 cores, Docker VM with 4 CPUs), warm, one measurement at a time, 1-minute load average 3 to 10, Bun 1.4.5 (`package.json` pins 1.4.4). Targets: the owner's of 2026-12-08. A miss is reported, not fixed.

## Numbers

| Line | Target | Measured | Command | Verdict |
|-|-|-|-|-|
| `check-fast` | 30 s | 43.9, 44.3, 44.6 s | `make check-fast-steps` in `factory slot run`; `make check-fast` itself 44.8 s, exit 0 | **not met** |
| Unit step | 15 s | 25.6, 26.7, 26.9 s (1446 tests, 144 files) | the `Ran ...` line of those runs | **not met** |
| Slowest test file | 3 s | `packages/table/src/table.test.tsx` 3.0, 3.2, 3.2 s | `FACTORY_JUNIT_DIR=<dir>` on those runs, `<dir>/unit.xml` read with `parseJunit` of `scripts/unit-times.ts` | **not met** |
| Simulator, per seed | at most 50 ms | 13.0 ms CPU (10.7 s wall for 1000) | `bun run sim --seeds 1000`; `--seeds 200 --max-ms-per-seed 50` exits 0 | met |
| Room seeds in `check-fast` | 50 | 50 | `SEEDS` in `packages/room-core/test/sim.test.ts` | met |
| Client seeds per run | 100 | 100, in 0.63 s for the whole file | `bun test packages/room-client/test/sim.test.ts` | met |
| Property runs | 1000 | 1000 | `RUNS` in `packages/room-core/test/properties.test.ts` | met |
| Server tier | 20 s | 9.2, 12.2, 12.9 s (95 tests) | `make test-server` in `factory slot run` | met |
| Interface cases | about 280 | 289 | `make ui-test`; CI shards of 145 and 144 | met |
| Interface time | 150 s | CI jobs 144 and 117 s; 446 s on the mini | run 48223002346; `make ui-test` | met in CI, **not on the mini** |
| End-to-end journeys | at most 12, one job | 12, one job | `e2e/node_modules/.bin/playwright test -c e2e/suite/playwright.config.ts --list` | met |
| End-to-end time | 90 s | CI job 88 s (86 s in run 48221944117); 52 s on the mini | run 48223002346; `E2E_MODE=image make e2e` | met, 2 s to spare |
| CI runner minutes per pull request | none, a baseline | 18.5 min without site and arena (baseline 20); 26.2 min with every lane (baseline 27) | `gh run view <id> --json jobs` | below the baseline |
| Presence flicker on a reload | 0 | 0 changes on the other page, 0 on the own seat | `make e2e-polish POLISH=full E2E_ARGS='--grep maturity'` | met |
| Layout shift on a reconnect | 0 | `table` and `deck` moved 0 px; layout shift 0.00066 | the same | **not met** |
| Own card across two tabs | the same card | the same card, both ways | the same | met |

The polish subset of a pull request, `make e2e-polish`, passed: 25 tests, 3 skipped (the maturity ones), 399 s on the mini.

## CI runs

| | Newest merged pull request of lane app (#605) | One with every lane (#604) | Baseline (run 48007685312) |
|-|-|-|-|
| Run | 48223002346 | 48221944117 | 48007685312 |
| Runner time | 18.5 min | 26.2 min | 20 min without site and arena, 27 min with |
| Jobs that ran | 9 | 11 | not recorded |
| Longest job | `polish`, 301 s | `polish`, 292 s | `ui`, 282 to 402 s |
| Wall | 7.1 min | 7.1 min | 6.7 min |

The interface job is no longer the critical path; `polish` is, and the wall time did not fall with it.

## The three measures in the room

```
maturity flicker: 0 changes on A (), 0 on B's own seat ()
  ✓  1 [polish] › e2e/polish/maturity.e2e.ts:49:1 › maturity: a reload flickers no presence (5.4s)
maturity reconnect: layout shift 0.000658326890733507, table and deck moved 0 px after it, 0 px while down; shifted: <div> in room: 1068.265625,8 195.734375x28 to 1013.015625,8 250.984375x28; <div> in room: 1013.015625,8 250.984375x28 to 1068.265625,8 195.734375x28
  ✘  2 [polish] › e2e/polish/maturity.e2e.ts:147:1 › maturity: a reconnect moves nothing (9.3s)
maturity two pages: voted 8, the other page shows ["8"]
maturity two pages: voted 13, the other page shows ["13"]
  ✓  3 [polish] › e2e/polish/maturity.e2e.ts:201:1 › maturity: the own card shows in both pages of one seat (1.3s)

  1 failed
  2 passed (16.9s)
```

Each test also proves its recorder counts: a seat that leaves is recorded as a change, and a block put above the page as a shift.

What they do not cover: all three run at 1280 by 720, so the phone frame is not measured. The reload of this run was back inside the 3 s grace; a slower one shows `reconnecting` to the others by design.

## Misses

- `check-fast`: about 44 s against 30 s.
- Unit step: about 26 s against 15 s. #605, merged just before this measurement, took the tier from 4 workers to 2 for the memory budget (`UNIT_WORKERS` in the `Makefile`); with 4, at `41540d3b`, it took 21 to 23 s.
- Slowest test file: `table.test.tsx` at up to 3.2 s against 3 s. The gate lets it pass with its ceiling of 5 s (`EXEMPT` in `scripts/unit-times.ts`).
- Interface suite on the mini: 446 s against 150 s. The CI job, which the target of `docs/development.md` names, is within it.
- Layout shift on a reconnect: 0.00066 against 0, the same in all five runs. When the status in the bar changes to its word for a lost connection, the group at the right of the bar widens from 196 to 251 px and moves its start 55 px left, and back on reconnect. The table and the hand do not move. The assertion stays red in the nightly until a row fixes it.

## Since 2026-12-10

The numbers above are the measurement of 2026-12-09 and stay as they were. Two things changed after it:

- The layout shift on a reconnect is 0: the status chip in the bar is as wide as the longest of its words (`make e2e-polish POLISH=full E2E_ARGS='--grep maturity'`, 5 passed, "maturity reconnect: layout shift 0, table and deck moved 0 px after it, 0 px while down").
- The fixed speed targets are replaced by rules per test or per case (`docs/development.md`, Budgets).
