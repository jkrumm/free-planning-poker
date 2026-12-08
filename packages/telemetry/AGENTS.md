# packages/telemetry

The names every telemetry signal carries, and the facades that send them. Rule `telemetry.md` (what is never carried, capture once) applies to every file here; `docs/v9/ARCHITECTURE.md`, Measurement, is the contract.

## Where things are

| Path | Holds |
|-|-|
| `src/names.ts` | pure: services, resource attributes, `ATTR`, `EVENT`, `SPAN`, `METRIC` and `METRIC_LABELS` (the labels each metric may carry) |
| `src/umami.ts` | pure: the registry of Umami's events and their properties; a property is a boolean or a closed list |
| `src/umami-script.ts` | pure: the two script tags (the `data-before-send` hook, then the tracker from `/api/u/p.js`) that the site's base layout and the room's `vite.config.ts` both render; `beforeSend` is shipped as its own text, so it stays one self-contained function |
| `src/facade.server.ts` | `createServerTelemetry`: spans, metrics, log records, `recordError`, `recordEvent` through the global OpenTelemetry API; the SDK is basalt-server's `startTelemetry`, called in `apps/api/src/main.ts` |
| `src/facade.browser.ts` | `track(event, data)` for `window.umami`; `createBrowserTelemetry`: `recordError` and connection state as OTLP logs to `/api/otel` (row `v9-room-errors`), a small exporter in place of the OpenTelemetry web SDK (13.8 kB gzip) |
| `src/otlp.ts`, `src/scrub.ts` | pure: the browser's wire format, which the API reads with `BROWSER_ATTRS` and length caps; a browser error's type and frames without origin, query, fragment or slug |
| `src/facade.memory.ts` | `memoryTelemetry`, an SDK with in-memory exporters passed as the facade's `providers`, and `leaksIn`; tests only, until basalt-server ships an in-memory provider |

## Rules that are easy to miss

- **A new name goes into the registry first**, then is emitted. `test/names.test.ts` fails on a registered name or any `fpp.` literal in another package, and on an OpenTelemetry import there; oxlint refuses the import too.
- **An Umami event is named by `UMAMI_EVENT`**, never a literal: `track(UMAMI_EVENT.voteCast, { activity: 'poker' })`. A room's page title is its name and a room path holds its slug, so `beforeSend` rewrites both; the hook changes with its test (`test/umami-script.test.ts`), which also runs the shipped text.
- **No SDK without an endpoint.** `main.ts` calls `startTelemetry` only when `OTEL_EXPORTER_OTLP_ENDPOINT` is set, and the facade's `exporting` is false otherwise: calls run, nothing is recorded or sent. Never default an endpoint to localhost.
- **An error is exported by its type and its stack frames, never its message**: a database error's message holds the row. Add context as `component` and `action`, not as text.
- **A metric label comes from `METRIC_LABELS`**: `labelsOf` in the facade drops any other attribute before it records (the SDK is basalt-server's, which takes no view). A room is its numeric id and a seat its index, on spans only, never on a metric.
- **The `@opentelemetry/api` peer range of `sdk-trace-base` (2.x) stops below 1.10 while the other SDK packages need 1.10**: bun warns on install; it works because the API is a duck-typed global. Remove the warning when `sdk-trace-base` 3 clears the 3-day release age.
- **The content test is `apps/api/test/telemetry/content.test.ts`**: it plays a round with markers as names, slug, votes, topic, key, code and device id and fails on any in an export. Extend its markers when a new kind of user input reaches the runtime. The browser's counterpart is the block "what the browser reports" of `apps/room/src/features/errors/errors.test.tsx`.
- **A new browser attribute** goes into `BROWSER_ATTRS` too, or `/api/otel` drops it.
