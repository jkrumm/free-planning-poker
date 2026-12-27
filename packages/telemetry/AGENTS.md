# packages/telemetry

The names every telemetry signal carries, and the facades that send them. Rule `telemetry.md` (what is never carried, capture once) applies to every file here; `docs/v9/ARCHITECTURE.md`, Measurement, is the contract.

## Where things are

| Path | Holds |
|-|-|
| `src/names.ts` | pure: services, resource attributes, `ATTR`, `EVENT`, `SPAN`, `METRIC` and `METRIC_LABELS` (the labels each metric may carry) |
| `src/funnel-registry.ts` | pure: the registry of Umami's events (export `./umami`) and their properties; a property is a boolean or a closed list. A bundler names a chunk after the file, and a content blocker refuses a script named `umami` (`scripts/budgets/blocked-names.ts`), so the file is not |
| `src/umami-script.ts` | pure: the two script tags (the `data-before-send` hook, then the tracker from `/api/u/p.js`) that the site's base layout and the room's `vite.config.ts` both render; `beforeSend` is shipped as its own text, so it stays one self-contained function |
| `src/facade.server.ts` | `createServerTelemetry`: spans, metrics, log records, `recordError`, `recordEvent` through the global OpenTelemetry API; the SDK is basalt-server's `startTelemetry`, called in `apps/api/src/main.ts` |
| `src/facade.browser.ts` | `track(event, data)` for `window.umami` |
| `src/facade.reporter.ts` | `createBrowserTelemetry`: `recordError` and connection state as OTLP logs to `/api/otel`, a small exporter in place of the OpenTelemetry web SDK (13.8 kB gzip); `reportGlobal` for the two global error events. `automated` (the shells pass `navigator.webdriver`) sends nothing: tests and probes of the beta are no visitors. A file of its own, so a page that only counts loads none of it |
| `src/page.ts` | pure: the closed values a record says about its page: route pattern, build, browser family. A new page kind of the site is added here (`apps/site/test/routes.site.test.ts`) |
| `src/otlp.ts`, `src/shapes.ts`, `src/scrub.ts` | pure: the browser's wire format; the shape the API takes each value in (`SHAPES`); a browser error's type and frames without origin, query, fragment or slug, an eval frame as its place in the evaluated script only, and, where no frame is left, its cause from `ERROR_CAUSES` (`other` where the API refused every frame sent) |

## Rules that are easy to miss

- **A new name goes into the registry first**, then is emitted. `test/names.test.ts` fails on a registered name or any `fpp.` literal in another package, and on an OpenTelemetry import there; oxlint refuses the import too.
- **An Umami event is named by `UMAMI_EVENT`**, never a literal: `track(UMAMI_EVENT.voteCast, { activity: 'poker' })`. A room's page title is its name and a room path holds its slug, so `beforeSend` rewrites both and keeps only the campaign fields of a query; the hook changes with its test (`test/umami-script.test.ts`), which also runs the shipped text.
- **No SDK without an endpoint.** `main.ts` calls `startTelemetry` only when `OTEL_EXPORTER_OTLP_ENDPOINT` is set, and the facade's `exporting` is false otherwise: calls run, nothing is recorded or sent. Never default an endpoint to localhost.
- **An error is exported by its type and its stack frames, never its message**: a database error's message holds the row. Add context as `component` and `action`, not as text.
- **A metric label comes from `METRIC_LABELS`**: the SDK view that `startTelemetry` builds from `metricLabels` (`apps/api/src/telemetry.ts`) drops any other attribute before export; the content test checks the label keys of the metrics its scenario records. A room is its numeric id, on spans only; a seat its index, on spans and the browser's connection records; neither is ever on a metric.
- **A test reads telemetry through basalt-server's `recordingTelemetry`**, started before the facade is created: an instrument made earlier stays silent.
- **The content test is `apps/api/test/telemetry/content.test.ts`**: it plays a round with markers as names, slug, votes, topic, key, code and device id and fails on any in an export. Extend its markers when a new kind of user input reaches the runtime. The browser's counterpart is the block "what the browser reports" of `apps/room/src/features/errors/errors.test.tsx`.
- **A new browser attribute** goes into `SHAPES` (`shapes.ts`) with its shape, or `/api/otel` drops it; a value outside the shape is dropped, and the body is made from the values. Besides them `readLogs` keeps a record's time, severity, service and `traceId` (validated). Its body is made again by `bodyOf` from the taken attributes; the body the client sent is checked to be a string and never kept. So a new attribute reaches the body only as a fixed word: never user input or an error's message.