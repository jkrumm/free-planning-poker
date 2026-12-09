---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.e2e.ts"
  - "packages/test-kit/**"
  - "e2e/**"
---

# Tests

Many leads run their suites on one host at once, each in its own worktree, with nobody watching. A test that shares a port, a database or the wall clock fails for someone else's reason.

## The rule

- **A port** comes from `freePort()` (`basalt-server/test`). No test listens on a fixed port, 7738 to 7740 included. A wait on another process is `until(check, label, timeoutMs)` from the same module.
- **A database** comes from `startTestDatabase()` (`basalt-server/test`): a database and its own role in one private cluster per `bun test` run, from `PG_BIN_DIR` (or the `initdb` on PATH), on a free port; `stop()` drops it. Only a test that stops and restarts Postgres takes `startTestCluster()` (`basalt-server/test`, with `halt` and `resume`), a cluster of its own. No test touches the mini's `fpp` database or any shared one. A file that starts Postgres is named `*.server.test.ts` and runs in `make check`, not in `check-fast`. Use nothing newer than PostgreSQL 16: the factory's step host runs 16, CI and production 18.
- **Unit test files run in parallel** (`bun test --parallel`, `UNIT_WORKERS` in the `Makefile`), each in a fresh global: a test writes only into a temporary directory of its own, never into the checkout, where another file may be reading. The tier's timeout is `UNIT_TIMEOUT_MS`, not bun's 5 s: tests that spawn a CLI run past that on a loaded host. Server test files run in parallel too (`SERVER_WORKERS`, `SERVER_TIMEOUT_MS`).
- **A test process has 2048 MiB** (`scripts/test-memory-guard.ts`): over it the process is killed with a message naming `FPP_TEST_MEM_LIMIT_MIB`. A matcher on a DOM node prints one line (`@fpp/test-kit/dom-inspect`, installed by each `dom.ts`): a test tree that mounts React registers its DOM through it.
- **No sleep.** Time arrives through the injected clock or Effect's test clock; wait on an event, never on a timer.
- **No module mocks.** Replace an adapter with its in-memory twin from room-core or `/sim`.
- **Red first, lowest tier first.** The first commit of a change is a failing test at the lowest tier that can say the acceptance, in this order: a room-core pure test or a simulator seed, a client simulator seed, a happy-dom component test (`apps/room/src/**/*.test.tsx`), a server test (`*.server.test.ts`), an interface case (`apps/room/test/ui`), an end-to-end journey (`e2e/suite`). The commit says it is red and the next commit makes it green. A tier above the lowest needs one line in the pull request saying why the lower tier cannot express it.
- **A failing simulator seed is replayed before it is fixed**: `bun run sim --seed <n>` prints the same trace. A bug found at any tier becomes a seed or counterexample in room-core first, where the room's rules can reproduce it; it is committed red, then fixed.
- **One end-to-end journey in, one out.** `e2e/suite` holds at most 12 tests, none made by a loop; a new journey removes or merges one. `e2e/suite/cap.ts` holds the number: `make check-fast` fails above `JOURNEY_CAP`, which only goes down.
- **No flake is tolerated.** A test that fails once without a code change is fixed or deleted in the next row that touches its area; never retried into green.
- `@fpp/test-kit` is imported by test files only. A test sits beside its code as `*.test.ts`; Playwright files end in `*.e2e.ts` so `bun test` never runs them.
- A new test target writes JUnit to `$FACTORY_JUNIT_DIR` only when it is set (the `JUNIT` macro in the `Makefile`).
- A heavy suite (end to end, component, load) runs inside a slot, `factory slot run -- <command>`, and locally only to reproduce a CI failure.

## Why

`docs/v9/ENGINEERING.md`, Built for the factory and Targets (flaky tests: none tolerated); `docs/v9/ARCHITECTURE.md`, Testing.

## The check

`boundaries.toml` marks `@fpp/test-kit` `tests_only`, so `make check-fast` refuses it in source. `make check-fast` skips `*.server.test.ts`; `make check` and CI run them with PostgreSQL 18. Sleeping and fixed ports have no script yet: review refuses them.
