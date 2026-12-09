# Audit: apps/api wiring, Effect usage, and dogfooding with basalt-server

Commit `6987e004168d3c338615364a3f420142e5ce7e18` (branch `maturation-2026-12` adds only this folder). Read-only: nothing in the repository was edited, built, tested or deployed, except this file.

**What was run.** Reads and searches (`rg`, `git log`, `git show`, `cat`) in this repository, in `~/SourceRoot/basalt-server` (HEAD `e35a3f3`, tag `basalt-server@1.14.0`) and in the vps repository's `apps/fpp/compose.yml`; `factory issue list --repo basalt-server --state all --format plain [--all]` and `factory issue show`; `npm view elysia` and `npm view basalt-server time`. In the clean worktree `/tmp/fpp-mat-wt` at the same commit (not this checkout, whose `node_modules` still hold basalt-server 1.9.0): `basalt-server doctor apps/api --entry src/main.ts` and three `oxlint --type-aware` runs with configs written to `/tmp/audit-api/`. Live: two read-only ClickStack queries of the beta host; the figures are in `~/maturation-snapshots/fpp-2026-12/audit-api-wiring-live.md`, outside the tree.

## 1. Summary, ranked by simplification gained against risk

| Rank | Finding | Kind | Gain | Risk, size |
|-|-|-|-|-|
| 1 | `apps/api/.oxlintrc.json:5-9` switches off three rules that basalt-config's base (reached through basalt-server's preset) already switches off | delete | 5 lines, one less place a rule is decided | none (lint run proves it), S |
| 2 | `app/boot.ts` is one six-line function with one caller | merge into `app/compose.ts` | one module, one import | low, S |
| 3 | `main.ts:20-32`: the `last` parameter of the drain-step helper is never passed | delete | 2 lines and a branch | none, S |
| 4 | `src/ws/AGENTS.md:6` describes a `database` drain step (`Api.close`) that no longer exists | docs fix | a wrong instruction gone | none, S |
| 5 | `app/stats.test.ts:29` hand-builds a `Transactions` fake; basalt-server ships `memoryTransactions` | test-only swap | the test uses the package's fake | low, S |
| 6 | The runtime image sets `OTEL_SERVICE_VERSION` (`Dockerfile:71`), which nothing in the process reads | delete one ENV name | one unread setting | low, S |
| 7 | apps/api pins the Effect lint set `@effect/tsgo 0.74.1 / oxlint 1.95.0` while the root pins oxlint 1.96.0; basalt-server 1.14.0 lists the 1.96.0 set | bump, removes a second oxlint from the tree | one tool version | medium (new tsgo patch), M |
| 8 | `ws/bun.transport.ts:109,114` bound `drainSockets` and `drainListener` a second time with `within`, at the same milliseconds they bound themselves | optional delete | 2 wrappers | low, S |
| U1 | `db/resilience.ts:24-51` classifies a database outage by hand; basalt-server 1.14 holds the same classifier, private, in an edge file | upstream Issue, then delete about 28 lines | | M upstream |
| U2 | `packages/telemetry/src/facade.memory.ts` (125 lines) and the `sdk-trace-base` 2.12 dependency stay because `recordingTelemetry` records no metrics | upstream Issue, then delete | | M upstream |
| U3 | The preset exempts `src/index.ts` from `no-console`, while basalt-server's own init template and this API use `src/main.ts` and each restate an override | upstream Issue, then delete 6 lines | | S upstream |
| D1 | No HTTP request is traced: `requestSpan` is not used; the beta host exported 0 Server spans in 24 h | defect (needs new code) | | |
| D2 | No app-wide `onError`: rule `transport.md:20` says exceptions are recorded once in `onError`; nothing records an exception thrown in a route | defect (needs new code) | | |
| D3 | Most Postgres client spans are root spans with no parent (live file) | observation for the telemetry audit | | |

The composition root holds no duplicate pool or client beyond two deliberate ones, and every environment name the API parses is set by some deployment: the big simplifications here are upstream (U1, U2), not local.

## 2. Answers

### Q1. The composition root

- **Pass-through modules.** `app/boot.ts` (21 lines) is one: `bootApi` calls basalt-server's `bootRuntime(lifecycle, apiLayer(env, deps))` and reads `ApiOptions` out of the runtime (`boot.ts:14-21`); its only caller is `main.ts:71`. It exists so `main.ts` imports no Effect (`.claude/rules/effect.md:14`), which the merge keeps (P2). `telemetry.ts` is not one: it maps the runtime's telemetry port and builds `startTelemetry`'s options (`telemetry.ts:35-76`). `db/client.ts` is a thin wrapper of `basalt-server/effect/db` but holds the API's constants (pool size, serving limits, lock key), so it stays. `app/system.ts` (11 lines) holds two production adapters; it is small, not a pass-through.
- **Settings nobody sets.** `env.ts` parses 16 names (`rg 'source\.|names\.' src/env.ts`); the baseline's 20 counts every app's `env.ts`. Every one is set somewhere:

| Name | Set by |
|-|-|
| `PORT` | `Dockerfile:55` (7740, equal to the default), tests through `startServerProcess` |
| `ALLOWED_ORIGINS`, `DATABASE_URL`, `VISITOR_KEY` | `deploy/compose.yml:33-36`, the vps compose, `e2e/suite/native.ts:65-67` |
| `CLIENT_IP_HEADER`, `OTEL_EXPORTER_OTLP_ENDPOINT`, `EMAIL_GATEWAY_URL`, `EMAIL_GATEWAY_SECRET_KEY`, `FACTORY_FEEDBACK_URL`, `FACTORY_FEEDBACK_TOKEN` | `deploy/compose.yml:38-43` and the vps compose's `fpp-api` service |
| `NODE_ENV` | `Dockerfile:54`, the vps compose |
| `ROOM_APP_DIR`, `MIGRATE_ON_START`, `MIGRATIONS_DIR` | `Dockerfile:56-58`, `e2e/suite/native.ts:68-70` |
| `GIT_SHA`, `APP_VERSION` | `Dockerfile:71-73`, both to `OTEL_SERVICE_VERSION`; tests set `APP_VERSION` alone (`test/api.ts:35`, `test/telemetry/content.test.ts:58`) |

  Two settings are set and read by nothing: the runtime image's `ENV OTEL_SERVICE_VERSION` (`Dockerfile:71`; the build `ARG` of the same name is needed) and `OTEL_SERVICE_NAME: fpp-api` in the vps repository's `apps/fpp/compose.yml:322`. basalt-server builds its resource with `resourceFromAttributes` (`src/telemetry/resource.ts:31`), and no `@opentelemetry` 3.x or 0.301 package installed in the worktree contains either name (`rg -l` over `node_modules/.bun/@opentelemetry+*@3.*`, none). The vps line belongs to the vps repository: report it there, it is no proposal of this repository. `APP_VERSION` always equals `GIT_SHA` in the image; merging the two would change the inputs of two tests, so it is not proposed (section 3, considered).
- **Duplicate clients.** One serving pool (`compose.ts:153`). `applyMigrations` opens a one-connection pool of its own for the advisory lock before the runtime exists (`db/client.ts:40-57`, basalt-server `effect/db.ts` `maxConnections: 1`): deliberate. Two HTTP clients: `HttpClientLive({ key: 'fpp-upstreams', retries: 0 })` for the messages (`compose.ts:154`) and `createOtlpSender` for the browser-log relay (`app/browser-logs.ts:29-33`): deliberate, basalt-server's `SENDER.md` makes the sender the relay's client. `GIT_SHA` is read twice, `main.ts:12` before parsing (the lifecycle needs a version to report a failed parse) and `env.ts:114`: deliberate.

### Q2. Effect

- **Where.** 22 non-test files import Effect (`rg -l "from 'effect|from '@effect|basalt-server/effect" src`): `app/` boot, compose, messages, rooms, stats; `db/` addresses, client, history, resilience, rollups, rooms, rounds, run, store, topics, visitors; `jobs/` expiry, rollup, tables-open, data-figures/command, import-v1/command, import-v1/target. None in `src/core`, `src/http`, `src/ws` or `main.ts`.
- **`Effect.runPromise` at the edges.** Six in `src`: `db/run.ts:21` (the one runner every promise port uses), `app/messages.ts:125` (the same shape for the HTTP client's services), `app/boot.ts:20`, `db/client.ts:57` (`applyMigrations`), `jobs/data-figures/command.ts:99`, `jobs/import-v1/command.ts:300`. Each sits where a plain promise port or a process entry meets the services, which the rule allows (`effect.md:15`). basalt-server's `runner(runtime)` does not fit: it takes a `Request` and interrupts on its abort signal, while the store and history are not request-bound, and interrupting `create` mid-transaction would change what a client who leaves gets. Tests call `Effect.runPromise(migrateOnStart(...))` three times (`test/db.ts:48`, `test/db/store.server.test.ts:82`, `test/db/migrate-on-start.server.test.ts:29,86`) where `applyMigrations` (`db/client.ts:54`) is the same call: a one-line saving each, not ranked.
- **Promise wrappers around Effect.** `Effect.promise` at `compose.ts:65` (the adapters' `idle()`), `data-figures/command.ts:40` (`Bun.file`), `Effect.tryPromise` at `import-v1/command.ts:180`. Each wraps a promise API with no Effect form; nothing to remove.
- **Tagged errors.** Seven `Data.TaggedError` classes; `catchTag` appears nowhere (`rg catchTag src`: 0). `DbUnavailable`, `DbDefect` and `Refusal` are told apart with `instanceof` inside `Effect.match`, `Result` or `Effect.catch` (`app/rooms.ts:90,92,100,196`, `app/stats.ts:42`, `jobs/tables-open.ts:26`, `db/resilience.ts:91`); `catchTag` would not remove lines there. `UpstreamRefused` and `UpstreamTimeout` (`app/messages.ts:38,41`) are never told apart at all: both reach `options.failed` whole. They still earn their place, because an error is exported by its type (`packages/telemetry/AGENTS.md`), so the type is the telemetry. `ImportRefused` is caught by class in `scripts/import-v1.ts:34`. The estate rule (`dotfiles/rules/effect.md`) names `Schema.TaggedErrorClass`; this code uses `Data.TaggedError`: a difference to note, no deletion.
- **Effect where the rule does not allow it.** None by import. One layering point: the composition root lives in a services folder and imports edge values (`compose.ts:19-21,26`: `createApp`, `createSpa`, `clientOf`, `timerClock`), so `src/app` reaches Elysia through `http/app.ts`, against EFFECT.md's layout table ("services: Effect, no Elysia"). Doctor passes (it checks imports by name, not transitively). Reported, not proposed: moving the wiring would be a new arrangement, not a deletion.
- **Would using what the code holds remove code?** Yes, in small steps: P5 (`memoryTransactions`), the `applyMigrations` calls above. The large removals need basalt-server first (U1, U2).

### Q3. What apps/api takes from basalt-server, and what remains of the 1.13 port

- **Taken** (`rg "from 'basalt-server" src test scripts`): `lifecycle` (`createLifecycle`, `createHealth`, `drainListener`, `drainSockets`, `errorLine`, `HealthReport`), `telemetry` (`startTelemetry`, `createOtlpSender`, `TelemetryOptions`), `effect` (`bootRuntime`, `HttpClientLive`, `ResilientHttpClient`, `tracingLayer`, `Transactions`), `effect/db` (`databaseLayer`, `migrateOnStart`, `Db`), the test kit (`freePort` in 14 files, `startTestDatabase` in 9, `startTestCluster` in the outage test, `until`, `startServerProcess`), the lint preset (`apps/api/.oxlintrc.json:3`), the Effect preset (`apps/api/oxlint.effect.json:4`) and doctor (`Makefile:121`). **Not taken:** `requestSpan`, `createErrorProblem`, `runner`, `checkContract`, `memoryTransactions`, `testRuntime`, `recordingTelemetry`, `manualClock`, `recordingFetch`.
- **`basaltServer` in `apps/api/package.json`.** At this commit only `layout`: `edge` `src/http`, `src/ws`; `services` `src/app`, `src/db`, `src/jobs`; `core` `src/core`. All five folders exist and match `effect.md:14` and `Makefile:57`. There is no `doctor.allow`: issue_6053 (`c0c312da`) added four (`pin`, `effect-layout`, `effect-preset`, `effect-tools`), `1422ecc7` narrowed them to two, issue_6061 (PR 609, `6eb58546`) dropped all. Doctor in the worktree: `basalt-server doctor: clean, 102 files scanned`, exit 0.
- **What remains of the 1.13 Effect port.** The services half is done: Effect 4.2.0, drizzle 1.0.0-rc.6 (`53a0d6bd`), the services lint with `async`, `Date`, `try` and `fetch` refused (`oxlint.effect.json:10-31`, which reverses 1422ecc7's "stay allowed"). Three parts remain:
  1. The edge half of the standard is not adopted: no `requestSpan` and no `createErrorProblem` (`http/app.ts:36-60`, D1, D2). EFFECT.md's parts table lists both.
  2. The Effect lint set: apps/api declares the first set of `effect-tools.json` (`package.json:31-34`, oxlint 1.95.0) while the root lint runs oxlint 1.96.0 (`package.json:46` at the root); 1422ecc7 filed this as issue_6067, which shipped in basalt-server 1.14.0 (`e35a3f3`: a second set `0.74.4 / 1.96.0 / 7.0.2009`). Consuming it is P7.
  3. `bootRuntime` gained `last` in 1.14.0. This API must not use it: `telemetry` is registered `last` before the runtime (`main.ts:42`), and `last` steps run in registration order, so a `last` dispose would run after the telemetry flush. The current order (rooms, sockets, listener, effect runtime, then telemetry) is right as it is.

### Q4. Built here by hand, held by basalt-server

| Here | basalt-server | Verdict |
|-|-|-|
| `.oxlintrc.json:5-9` three rules off | basalt-config 1.1.2 `oxlint.json:21-23`, extended by the preset | delete (P1), proven by lint |
| `stats.test.ts:29` `{ run: (work) => work }` | `memoryTransactions` (`basalt-server/test/effect`) | swap (P5) |
| `within(...)` around `drainSockets` and `drainListener` (`bun.transport.ts:109,114`) | both bound themselves (`lifecycle/sockets.ts` `boundMs`, `listener.ts` its own `setTimeout`) | optional delete (P8) |
| `isConnectionError` (`resilience.ts:24-51`) | `isDatabaseUnavailable` in `src/effect/problem.ts:22-58`, 1.14.0 only, not exported | upstream first (U1) |
| `memoryTelemetry` (`packages/telemetry/src/facade.memory.ts`) | `recordingTelemetry`: spans and logs, "Metrics are not recorded" (`TRACES.md`) | upstream first (U2) |
| `src/main.ts` no-console override (`.oxlintrc.json:27-32`) | the preset exempts `**/src/index.ts` only (`oxlint.json:64`); its own template restates the same override (`template/.oxlintrc.json.tpl:5`) | upstream first (U3) |
| HTTP request spans, one `onError` | `requestSpan`, `createErrorProblem` | not built here at all: defects D1, D2 |
| `test/upstream.ts` (a real Bun server as upstream) | `recordingFetch` | keep: `HttpClientLive` runs on the platform `fetch`, which a test cannot inject |
| `peers` and `clientOf` (`ws/edge.ts:138-151`) | nothing | keep |

In 1.14.0 and not needed here: `HttpClientLive`'s `toleratedStatus`, `sanitizeError` and `idleTimeout` (`e3481b5`), `init` (`dc35803`), doctor's optional core.

### Q5. What a second basalt-server consumer would want

basalt-server takes a part only when two servers already wrote it (`docs/free-planning-poker-harvest.md`, the Verdicts paragraph). Checked against basalt-server's source and reference app, argo, email-gateway and iris (`rg` for each pattern):

| Part here | In basalt-server? | Second writer? | Upstream Issue |
|-|-|-|-|
| `core/serial-queue.ts` (per-key promise order) | no | none found; the reference app orders by an outbox row | none |
| `db/resilience.ts` (`guarded`, `retryWhileDown`, `retryBriefly`, `isConnectionError`) | the classifier, privately, in 1.14.0 | basalt-server itself (`createErrorProblem`'s 503) | U1 |
| `app/rate-limit.ts` (inbound per-client window) | no; `SENDER.md:17` keeps a relay's route and rate limit in the app | none (email-gateway's `rate-limit.ts` classifies provider throttling) | none |
| `ws/edge.ts` Origin allowlist and client IP from one header | no | none in the estate reads `cf-connecting-ip` | none |
| `app/browser-logs.ts`, `http/otel.ts` | the sender (issue_5545, `createOtlpSender`); the route stays the app's by decision | reference `src/http/relay.ts` | none. Note: `SENDER.md:14` asks a relay to set `maxBodyBytes`; this one does not, but the body it sends is re-encoded here from records already bounded by `LOG_LIMITS.bytes` (`http/otel.ts:34`) |
| `core/holds.ts` | domain constants | n/a | none |
| the outage test | `startTestCluster` `halt`/`resume` already used (`outage.server.test.ts:8`) | reference `faults.server.test.ts` | none |
| `startTestDatabase` then migrate (`test/db.ts:44-68`) | no | reference `test/support/jobs.ts:17`, `faults.server.test.ts:170` | possible, weak: three lines each side; not drafted |

### Q6. Friction, with reproductions; duplicates checked

Duplicates checked with `factory issue list --repo basalt-server --state all --format plain --all` (grep for metric, recording, outage, unavailable, Elysia, rc, migrate, origin, rate limit) and `git log` of basalt-server since `basalt-server@1.13.0`. issue_4429 (closed) shipped `recordingTelemetry` for spans and logs only; issue_6067 (closed) covers the tool set and the drain position; nothing covers U1, U2 or U3.

- **Preset findings that had to be allowed.** None remain: the three "off" rules are redundant (P1), and the two overrides are the documented edge-folder restatement (`src/ws`, basalt-server AGENTS.md, Lint) and the entry's `no-console` (U3).
- **The pinned Elysia release candidate.** `versions.json` pins `2.0.0-rc.5` (published 2026-11-22); `rc.6` (2026-11-25) and `rc.7` (2026-12-04) exist (`npm view elysia time`). This API has no failing behaviour that a newer candidate fixes, so there is nothing to reproduce; not filed. The pin moves when basalt-server's does (rule `transport.md`).
- **Test-kit gaps.** U2 (metrics). The migrate-then-connect helper is weak (Q5).
- **Doctor false positives.** None at this commit (doctor clean, 102 files).

## 3. Findings

### P1. Three lint rules restated (`apps/api/.oxlintrc.json:5-9`)
- **There:** `typescript/no-unsafe-type-assertion`, `no-unnecessary-type-assertion` and `consistent-return` set `off`, added in `7804e215` with no reason given. basalt-config 1.1.2's `oxlint.json:21-23` switches the same three off, and the preset extends it (the worktree's `node_modules/.bun/basalt-server@1.13.0+…/node_modules/basalt-config` is 1.1.2). Proof: with the config as committed and with the `rules` block removed, `oxlint --type-aware -c <config> apps/api` both exit 0 with no finding; with the three rules set to `error`, the same command reports findings (`test/telemetry/content.test.ts:65` and others), so the probe config does lint the files.
- **Change:** delete the `rules` block.
- **Must not change:** the two overrides.
- **Risk, size:** none, S. A later basalt-config that switches one back on would then fail the lint, which is the point of extending it.
- **Oracle:** `make check-fast` (the step `lint (oxlint, basalt-server preset over apps/api)`, `Makefile:113`).

### P2. Merge `app/boot.ts` into `app/compose.ts`
- **There:** `boot.ts:14-21`, one function, one caller (`main.ts:3,71`); `test/api.ts:24-28` repeats its two lines for a runtime without a lifecycle.
- **Change:** move `bootApi` to the end of `compose.ts` (it already imports `Effect`), import it from there in `main.ts`, delete `boot.ts`, and change `.claude/rules/effect.md:14` ("through `src/app/boot.ts`") to `src/app/compose.ts`.
- **Must not change:** `main.ts` imports no Effect; `bootRuntime` is called after the rooms, sockets and listener steps are registered (`main.ts:59-71`), so the dispose stays after them.
- **Risk, size:** low, S.
- **Oracle:** `make check-fast` (tsc, boundaries, doctor), then `bun test apps/api/test/handoff` in the server tier for the drain order.

### P3. Dead parameter of the drain-step helper (`main.ts:20-32`)
- **There:** `step(name, run, last = false)`; the three calls (`main.ts:59,63,67`) pass no third argument.
- **Change:** drop the parameter and pass `{}`, or no options.
- **Must not change:** the three steps stay ordinary steps in that order.
- **Risk, size:** none, S. **Oracle:** `make check-fast`; `bun test apps/api/test/handoff`.

### P4. Stale drain text (`src/ws/AGENTS.md:6`)
- **There:** "then `telemetry` and `database` (`Api.close`), registered `last`". `rg "Api\.close"` finds only this line. The real order: rooms, sockets, listener, the `effect runtime` step that `bootRuntime` registers (an ordinary step), then `telemetry`, registered `last` (`main.ts:42`).
- **Change:** correct the sentence; a `docs:` commit.
- **Risk, size:** none, S. **Oracle:** none needed; the handoff test proves the order the text describes.

### P5. `memoryTransactions` in `app/stats.test.ts`
- **There:** `stats.test.ts:29` provides `Transactions` as `{ run: (work) => work }`.
- **Change:** provide `memoryTransactions` from `basalt-server/test/effect`, as the estate's Effect rule asks ("Tests use `testRuntime`, `memoryTransactions` and `onCommit`").
- **Must not change:** the test's assertions. The reads run no transaction, so the fake's semantics are not exercised.
- **Risk, size:** low, S; test-only, the code stays untouched. **Oracle:** the file's own tests pass unchanged (`make check-fast`).

### P6. Unread `OTEL_SERVICE_VERSION` in the runtime image
- **There:** `Dockerfile:71` sets `ENV OTEL_SERVICE_VERSION` beside `GIT_SHA` and `APP_VERSION`. No source in `apps/api` reads it (`rg OTEL_SERVICE_VERSION`: the Makefile, the compose build arg, `load/run.ts:39` on the host, the Dockerfile), and basalt-server's SDK reads no service variable (Q1).
- **Change:** keep the `ARG`, drop the name from the runtime `ENV`; adjust the Dockerfile comment at line 66-69 and `docs/development.md:180` if it names the variable as reaching the API.
- **Must not change:** `GIT_SHA` and `APP_VERSION` keep their value.
- **Risk, size:** low, S. Unverified: whether an operator reads the variable inside a running container by hand.
- **Oracle:** CI's image job and `make e2e` (the image boots and `/api/version` answers the commit); `make v9-image-perms`.

### P7. One oxlint version: basalt-server 1.14.0 and its second Effect tool set
- **There:** `apps/api/package.json:31-34` (`@effect/tsgo 0.74.1`, `oxlint 1.95.0`, `oxlint-tsgolint 7.0.2009`); the root pins `oxlint 1.96.0`. basalt-server 1.14.0 (published 2026-12-09 07:46 UTC; exempt from the cooldown in `bunfig.toml`) lists `0.74.4 / 1.96.0 / 7.0.2009` as a valid set.
- **Change:** `basalt-server` 1.13.0 to 1.14.0 in `apps/api` and `e2e`; `@effect/tsgo` 0.74.4 and `oxlint` 1.96.0 in `apps/api`.
- **Must not change:** `bootRuntime` is called without `last` (Q3, point 3).
- **Risk, size:** medium, M: a new `@effect/tsgo` patch may report new findings. Unverified: the Effect lint under 0.74.4. The factory's drift job may file the basalt-server bump on its own (issue_6053 was such a bump); fold this into it.
- **Oracle:** `make check-fast` (Effect lint, doctor), then the server tier in CI.

### P8. Second bounds around basalt-server's drain helpers (optional)
- **There:** `bun.transport.ts:109` `within(drainSockets(live, { boundMs: timeoutMs }), timeoutMs, clock)` and `:114` `within(drainListener(server, 0, timeoutMs), timeoutMs, clock)`. Both helpers end within `boundMs` by themselves.
- **Change:** await the helpers directly.
- **Must not change:** `within` around `runtime.drain()` (`:105`), which nothing else bounds; `void server.stop(true)` (`:115`, Bun issue 36223).
- **Risk, size:** low, S; the gain is small, and the clock port stops governing these two waits (the helpers use real time either way). **Oracle:** `bun test apps/api/test/contract` and `bun test apps/api/test/handoff`, `bun apps/api/scripts/stop-after-close.ts`.

### U1. Upstream: one database-outage classifier
- **Issue (basalt-server):** export the outage predicate from a module that imports no Elysia (today it is private to `src/effect/problem.ts`, which imports `elysia`), so a service that retries on an outage uses the rule `createErrorProblem` answers 503 by. **Why:** two classifiers of one fact drift. basalt-server's counts `57P01-03`, class `08`, `ECONNREFUSED`, `ECONNRESET`, `EPIPE`, `ETIMEDOUT` inside a SQL error and `ConnectionError`; this API's also counts `57014` (a statement cancelled by `statement_timeout`), `effect/sql`'s `StatementTimeoutError`, `ENOTFOUND` and `EAI_AGAIN` (`resilience.ts:25-29`). **Proof file:** `apps/api/src/db/resilience.ts:24-51` with its cases in `resilience.test.ts:30-57`.
- **Then here:** delete `isConnectionError` and its constants (about 28 lines) once the exported list covers this API's codes; keep `guarded`, the schedules and `DbUnavailable`/`DbDefect`. **Must not change:** `57014` and a statement timeout stay an outage (retried), or a slow Postgres would be reported as a bug. **Oracle:** `resilience.test.ts` unchanged, then the outage test in the server tier.

### U2. Upstream: `recordingTelemetry` records metrics
- **Issue (basalt-server):** `recordingTelemetry` records spans and logs, and "Metrics are not recorded" (`src/telemetry/TRACES.md`). **Why:** this repository's content test asserts that no name, slug or vote reaches a metric (`apps/api/test/telemetry/content.test.ts:65`), so it keeps an SDK of its own: `packages/telemetry/src/facade.memory.ts:1-5` says it "stays until basalt-server ships an in-memory provider". It pins `@opentelemetry/sdk-trace-base` 2.12.0 beside basalt-server's 3.x SDK (`packages/telemetry/package.json:21`), whose peer range warns on every install (`packages/telemetry/AGENTS.md:24`).
- **Then here:** delete `facade.memory.ts` (125 lines), the `sdk-trace-base` dependency and the warning's line, and move the content and messages tests to `recordingTelemetry`, test by test. **Must not change:** every marker of the content test is still checked against spans, logs and metrics. **Oracle:** the content test fails on a planted leak before and after (plant one in a scratch branch to prove it).

### U3. Upstream: the preset exempts the entry by the template's name
- **Issue (basalt-server):** the preset's `no-console` exception names `**/src/index.ts` (`packages/server/oxlint.json:64`), while `basalt-server init` writes `src/main.ts` (`template/package.json.tpl:7`, `template/Makefile.tpl:16`) and restates `{ "files": ["src/main.ts"], "rules": { "no-console": "off" } }` (`template/.oxlintrc.json.tpl:5`). **Reproduction:** remove `apps/api/.oxlintrc.json:27-32`; `bunx --no-install oxlint --type-aware -c apps/api/.oxlintrc.json apps/api` reports `no-console` on `src/main.ts:43,65,80,83` (lines read, run not repeated here: unverified output).
- **Then here:** delete the override (6 lines).

### D1. No HTTP request is traced (defect)
`createApp` (`http/app.ts:36-60`) uses no `requestSpan`, against rule `transport.md:15`. Live: in 24 h the beta host exported no span of kind Server for `fpp-api`; every span is a Postgres client span, a transaction, a command or a connect (`audit-api-wiring-live.md`). A slow or failing route is invisible in traces. The fix is new code (`.use(requestSpan(...))` first in `createApp`): a row, not part of this cycle's deletions.

### D2. No app-wide error boundary (defect)
Only `http/messages.ts:141-142` sets `onError`, for `ParseError` and `ValidationError` of its own routes. Rule `transport.md:20` says exceptions are recorded once, in `onError`. The adapters catch their own failures and record them (`compose.ts:59-60`), so a route throws only on a bug; when it does, nothing records it. Unverified: what Elysia 2 rc.5 answers by default for such a throw. The fix is new code (`createErrorProblem` or a recording `onError`).

### D3. Orphan Postgres spans (observation)
Most `postgres` client spans of the beta host have no parent (live file), because the store and history write from queued work outside any span. Not a deletion candidate (removing `tracingLayer` would drop every SQL span); handed to the telemetry or server audit.

### Considered, not proposed
- **`APP_VERSION` merged into `GIT_SHA`.** In the image both carry the same value (`Dockerfile:72-73`), but `test/api.ts:35` and `test/telemetry/content.test.ts:58` set `APP_VERSION` alone to tell version from commit; the merge changes test inputs and code together. One env name is not worth breaking the oracle rule.
- **`telemetry.ts:63-74` port mapping as a spread of the facade.** Seven of nine members pass through by name, but a spread would hand the runtime every facade member; the gain is a few lines.
- **`messages.ts:125` and `db/run.ts:21` as one runner.** Different service sets; a generic runner would be a new abstraction.

## 4. Order of the pull requests

Each ships and reverts alone; none depends on another.

1. P1, delete the restated lint rules.
2. P3, the dead `last` parameter.
3. P4, the drain text (`docs:`).
4. P2, merge `boot.ts` into `compose.ts` with the rule's line.
5. P5, `memoryTransactions` in `stats.test.ts` (test-only).
6. P6, the unread ENV name in the Dockerfile.
7. P7, basalt-server 1.14.0 with the 1.96.0 Effect tool set (or folded into the drift job's bump).
8. P8, optional.

Upstream, filed on basalt-server (a lead files with `factory signal file --repo basalt-server`), each followed by its deletion here after the release: U3 (smallest), U1, U2. Defects D1 and D2 go to the plan as rows, not to this cycle's deletions.

## 5. Could not check

- The Effect lint and the rest of `check-fast` under `@effect/tsgo` 0.74.4 (P7): not run.
- U3's lint output: read from the code, not run.
- What Elysia 2 rc.5 answers to an exception thrown in a route without `onError` (D2).
- Whether anyone reads `OTEL_SERVICE_VERSION` inside a running container by hand (P6).
- Live behaviour beyond the two ClickStack queries (no HTTP probe of the beta host, no production figure).
- fallow's apps/api leads beyond what this audit needed: `scripts/data-figures.ts` and `src/jobs/data-figures/command.ts` are reported unused but are the entry of `make data-figures` (`Makefile:333`): false positives. The duplicate route blocks in `http/history.ts:242-314` and the type-only unused exports were not examined.
