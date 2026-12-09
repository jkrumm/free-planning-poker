---
paths:
  - "apps/api/src/app/**"
  - "apps/api/src/db/**"
  - "apps/api/src/jobs/**"
---

# Effect in the API's adapters and jobs

Effect is for code in `apps/api` that waits on something that can fail: the Postgres store (debounced snapshot writes, retry with backoff, the wait during an outage), the jobs (sweeps and rollups on a schedule), startup and the drain (resources acquired in order, released in reverse), and later the webhook relay.

## The rule

- `effect` and `@effect/*` are imported in `apps/api/src/app`, `src/db` and `src/jobs` only. `infra/` is the one exception: an Alchemy stack is an Effect program, in its own workspace, pinned to the same version (`infra/AGENTS.md`).
- The ports stay plain TypeScript `interface`s that return promises. The core, the room loop, the simulator, every test double and the browser never see Effect: the composition root in `src/app` runs an Effect program behind a port.
- Effect is pinned exactly in `apps/api/package.json`, with every `@effect/*` package, at the versions of basalt-server's `versions.json` (doctor's `pin` names a mismatch); `infra` follows the same pin. Before writing Effect, load the library's own guidance for version 4 and run its type-aware lint rules (`make check-fast` runs them, over these three folders): models trained on 3.x mix the two APIs (`docs/v9/research/r18-effect.md`).
- A failure the caller can act on is a typed error in the Effect's error channel (`DbUnavailable`, `Refusal`); a bug is a defect (`DbDefect`), recorded once at the boundary. No hand-rolled retry loop: use `Schedule`.
- The composition is one layer: `composeApi` hands it to basalt-server's `bootRuntime`, which builds it as a boot step and disposes it as a drain step (marked `last`, after the rooms are written). No `Scope` held by hand, no `try`/`finally` join in `main.ts`.
- An Effect module tagged `@stability unstable` is no reason to reject it: pin exactly, and name it in `allowedUnstableApis` of the `@effect/language-service` plugin in `tsconfig.json`; the lint rule `unstable-api-usage` refuses any other.
- Time comes from Effect's `Clock` or the injected clock, so tests run on `TestClock` (`effect/testing/TestClock`) and never sleep: `resilience.test.ts` runs the backoff that way. The fault tests against real Postgres stay on the wall clock.

## Why

Hand-rolled retries and half-released resources are where an outage turns into lost rounds; a runtime inside pure code gives it nothing to manage and makes the browser carry it. `docs/v9/ENGINEERING.md`, Code patterns ("Effect where I/O fails"); `docs/v9/ARCHITECTURE.md`, Server.

## The check

Effect's rules ship in `@effect/tsgo` (the `effecttsgo/*` rules; `@effect/language-service` is its TypeScript 5 and 6 plugin and does not apply on TypeScript 7). Stock oxlint cannot load them: `effect-tsgo oxlint` runs oxlint with the patched binding and `oxlint-tsgolint`, configured in `apps/api/oxlint.effect.json` (the tool's recommended preset and basalt-server's `oxlint-effect.json`, with oxlint's own categories off so only Effect findings show; the folders are `basaltServer.layout` in `apps/api/package.json`, and doctor checks the config names them). The preset's strict set for `src/services` (no `async`, `try`, `Date`, `fetch`) is switched on here only for the rules these folders already pass: they are adapters to promise ports, so `async` and `Date` stay. `make check-fast` runs it over `src/app`, `src/db` and `src/jobs` with `--deny-warnings`. The two oxlint binaries, `@effect/tsgo` and `oxlint-tsgolint` are pinned together in the root `package.json`: move them as a set, to versions the `@effect/tsgo` README lists as supported.

oxlint (`.oxlintrc.json`, restricted imports) shows a misplaced import in the editor, and `scripts/boundaries.ts` in `make check-fast` refuses `effect` outside the three folders and `infra/`. The fault tests in `make check` stop, slow and restart Postgres under a running round.
