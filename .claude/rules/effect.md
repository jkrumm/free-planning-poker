---
paths:
  - "apps/api/src/app/**"
  - "apps/api/src/db/**"
  - "apps/api/src/jobs/**"
---

# Effect in the API's adapters and jobs

Effect is for code in `apps/api` that waits on something that can fail: the Postgres store (debounced snapshot writes, retry with backoff, the wait during an outage), the jobs (sweeps and rollups on a schedule), startup and the drain (resources acquired in order, released in reverse), and later the webhook relay.

## The rule

- `effect` and `@effect/*` are imported in `apps/api/src/app`, `src/db` and `src/jobs` (the services folders of `basaltServer.layout`) and in the API's tests only; `src/core` is plain TypeScript, `src/http` and `src/ws` the edge, and `src/main.ts` reaches the services through `src/app/compose.ts`. Nothing from `effect/unstable/*`, anywhere (Effect's RPC lives there). The OpenTelemetry bridge (`@effect/opentelemetry`, `basalt-server/effect/tracing`) is imported in `src/app` and the API's tests only. `infra/` is the one exception: an Alchemy stack is an Effect program, in its own workspace, pinned to the same version (`infra/AGENTS.md`).
- The ports stay plain TypeScript `interface`s that return promises. The core, the room loop, the simulator, every test double and the browser never see Effect: the composition root in `src/app` runs an Effect program behind a port.
- Effect is pinned at the exact version of basalt-server's `versions.json` in `apps/api/package.json` (`basalt-server doctor` checks it). Before writing Effect, read `apps/api/node_modules/basalt-server/src/effect/EFFECT.md` and run the type-aware lint rules (`make check-fast` runs them over the services and core folders): models trained on 3.x mix the two APIs (`docs/v9/research/r18-effect.md`). A database call is a repository on `Db` from `src/db/client.ts`, a transaction is `transact` (`src/db/run.ts`), a retry is `Schedule` in `src/db/resilience.ts`; never a second pool, `fetch` or `async` function in a services folder.
- A failure the caller can act on is a typed error in the Effect's error channel; a bug is a defect, recorded once at the boundary. No hand-rolled retry loop: use `Schedule`.
- A job runs through `scheduledJob` (`src/jobs/job.ts`, basalt-server's `jobLayer`), built with `Layer.build` in the composition root; each run is a span `job.<name>` of its own trace (a name of `JOB` in `@fpp/telemetry`), and a failed run reaches the job's `failed`. It makes the run interruptible again: `retryWhileDown` waits out an outage and would hold the drain. The span processor in `src/telemetry.ts` takes every error's message off.
- `Effect.log` leaves the process as a log record (`effectTelemetryLayer` in `src/app/compose.ts`), and `dropLogErrorMessages` takes the message off its `exception.*` attributes only: log a cause (`Effect.logError('job failed', cause)`), never put an error or its message into the text or an annotation.
- Time comes from Effect's `Clock` or the injected clock, so tests run on a test clock and never sleep.

## Why

Hand-rolled retries and half-released resources are where an outage turns into lost rounds; a runtime inside pure code gives it nothing to manage and makes the browser carry it. `docs/v9/ENGINEERING.md`, Code patterns ("Effect where I/O fails"); `docs/v9/ARCHITECTURE.md`, Server.

## The check

Effect's rules ship in `@effect/tsgo` (the `effecttsgo/*` rules; `@effect/language-service` is its TypeScript 5 and 6 plugin and does not apply on TypeScript 7). Stock oxlint cannot load them: `effect-tsgo oxlint` runs oxlint with the patched binding and `oxlint-tsgolint`, configured in `apps/api/oxlint.effect.json` (the package's recommended preset and basalt-server's `oxlint-effect.json`, whose bans of `async`, `try`, `fetch`, timers, `Date` and `process.env` apply to the services folders, test files excepted). `make check-fast` runs it from `apps/api` over `src/app`, `src/db`, `src/jobs` and `src/core` with `--deny-warnings`. `@effect/tsgo`, oxlint and `oxlint-tsgolint` are declared in `apps/api/package.json` as one set of basalt-server's `effect-tools.json` (the only install of them: the other lints are `bun lint`).

oxlint (`.oxlintrc.json`, restricted imports) shows a misplaced import in the editor, and `scripts/boundaries.ts` in `make check-fast` refuses `effect` outside the three folders, the API's tests and `infra/`, and `effect/unstable` everywhere. The fault tests in `make check` stop, slow and restart Postgres under a running round.
