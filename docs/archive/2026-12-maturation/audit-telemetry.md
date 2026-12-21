# Audit: packages/telemetry and the reads

Commit 6987e004168d3c338615364a3f420142e5ce7e18 (branch maturation-2026-12, docs only on top). Audited 2026-12-09. Live figures are in `/Users/jkrumm/maturation-snapshots/fpp-2026-12/audit-telemetry-live.md`; this report states their conclusions only.

What I ran: reads of the files named in the brief and their callers (`rg`, `cat`, `sed`, `wc`); `agw hdx tools`; read-only `agw hdx query` calls (`clickstack_get_dashboard`, `clickstack_get_alert`, `clickstack_get_saved_search`, `clickstack_list_sources`, `clickstack_table`); `gh run list` and `gh run view` on nightly.yml and selfhost.yml; the baseline worktree's `coverage/unit-junit.xml` and `coverage/lcov.info`; the factory closed-Issue file; read-only reads of agent-workflows (`agents/telemetry-review/AGENTS.md`, `packages/host/src/workflows/telemetry-review/gather.ts`). No build, test, deploy, edit or checkout in the repo. The only repo write is this file.

## 1. Summary, ranked by simplification against risk

| # | Finding | Kind | Size | Risk |
|-|-|-|-|-|
| 1 | `docs/observability.md` (300 lines) and `docs/analytics-reference.md` (431 lines) describe v1 and contradict the v9 rule; the first opens with "Read this before changing ... telemetry names, recordError" | delete/trim docs | S | none to behaviour |
| 2 | The `fpp.build` label on every server metric and span duplicates the resource attribute `service.version` on every point, and nothing reads it | delete a label | S | low |
| 3 | Registry names with no emitter: Umami `pwa_installed` and `embed_loaded`, `COMMAND_OUTCOMES` and `CommandOutcomeName` | delete names | S | low |
| 4 | `names.test.ts` re-checks the OpenTelemetry import ban that oxlint already refuses | delete a duplicate check | S | low, gain small |
| D1 | Defect: the handoff metric has no sample in 60 days across dozens of deploys, yet one alert, one tile group and the "4002" tile read it | needs code or an inquiry | | |
| D2 | Defect: the tile "Room lifecycle events" has `seriesLimit: 5` for eight event names, so the presence events of Issue 5834 (kicked, reconnected) are cut | ClickStack config | | |
| D3 | Defect: the v9 browser (`fpp-room`) has no alert, and the weekly telemetry review cannot see it | | | |
| D4 | Defect: the nightly workflow is red by design (the maturity test), which masks any other red job | | | |
| D5 | Numbers with no holder: unit tier 15 s, server tier 20 s, e2e 90 s, simulator 50 ms a seed, check-fast 30 s, interface 150 s | owner's numbers | | |

Findings 1 to 4 are the only changes I propose. The other facts are reported as defects or as owner's calls.

## 2. Answers to the numbered questions

### Q1. Which names are emitted, which are read

Emitters (all verified in code; all server events pass through `apps/api/src/telemetry.ts:14-23` and `:63-74`):

- Server metrics, ten: `fpp.ws.connections.active` and `fpp.room.active` (gauges, wired at `apps/api/src/main.ts:77`), `fpp.room.seats` (`runtime.ts:502,513`), `fpp.command.duration` and `fpp.command.rejected` (`facade.server.ts:216-262`, `runtime.ts:787,804,864`), `fpp.fanout.duration` (`runtime.ts:227`), `fpp.ws.closed` (`:570`), `fpp.ws.resumed` (`:669`), `fpp.deploy.handoff.duration` (`:986`), `fpp.room.numbers_exhausted` (`apps/api/src/app/compose.ts:89`).
- Server log events, eight: room loaded, released, lost, round revealed, seat joined, left, kicked, reconnected (`runtime.ts:278-514`).
- Server span: `fpp.command` with command type, room id, seat index, outcome, nack reason, build.
- Browser logs (`fpp-room`): `fpp.connection.changed` (`apps/room/src/features/errors/connection.tsx:16`) and errors (`capture.ts:36,41,50`). `fpp-site` emits nothing: `SERVICE.site` has no use outside `names.ts` and the uniqueness test.
- Umami, nine of eleven registered events: `landing_cta`, `room_created`, `room_joined`, `invite_copied`, `vote_cast`, `round_revealed`, `topic_decided`, `room_locked`, `summary_exported` (the `track(UMAMI_EVENT.*)` sites in `apps/room` and `apps/site`). `pwa_installed` and `embed_loaded` have no emitter: `apps/room/src` has no `beforeinstallprompt`, `appinstalled` or embed code; only `umami.ts:30-31`, `test/umami.test.ts:19-20,126-134` and `docs/v9/ARCHITECTURE.md:449` name them, and no open plan row does.

Readers (verified against the live ClickStack, 2026-12-09):

| Name | Read by |
|-|-|
| All ten metrics | dashboard "Free Planning Poker v9" (a tile each) |
| `ws.closed` (codes 1008, 1009, 1011, 1013), `command.duration` (p99 above 250 ms, two windows), `handoff.duration` (p95 above 10 s), `ws.connections.active` (sample count, the silence alert) | four alerts; a fifth reads fpp-api error logs |
| `room.active`, `room.seats`, `fanout.duration`, `ws.resumed`, `command.rejected`, `numbers_exhausted` | the dashboard only: no alert (`numbers_exhausted` has a red colour rule, nothing pages) |
| The eight server events | one tile ("Room lifecycle events", top 5 only, D2) |
| `fpp.connection.changed`, browser errors | two tiles of the same dashboard; no alert (D3) |
| `fpp.command` span (name, count, latency) | the weekly telemetry review, through trace-source service health (`gather.ts:553`) |
| `fpp.command.type`, `fpp.nack.reason`, `fpp.ws.close_code`, `fpp.component` | tiles that group by them |

Emitted and never read:

- `fpp.build` (every metric, every span, every browser record): no tile, alert or filter uses it; the dashboard has no filters.
- `fpp.command.outcome` as a metric label, and `fpp.room.id`, `fpp.seat.index`, the span's `fpp.nack.reason`, `fpp.command.outcome`: read by nobody; they serve a hand-run trace query (`clickstack_trace_waterfall`). That is a use, so I do not propose their removal.
- The weekly review reads no metric and no event by name. It reads trace-source health, error-log patterns (`SeverityText:error`), emerging signals, the alert list and saved searches (there are none) (`gather.ts:540-640`).
- `pwa_installed`, `embed_loaded`, `SERVICE.site`, `COMMAND_OUTCOMES`: emitted by nothing.
- Umami's nine live events are read in Umami's own UI by the owner. I could not read Umami (no access), so which events sit in a funnel is unverified; `e2e/parity/umami.test.ts` only checks what the browser sends.
- The statistics page reads `stat_daily` (`apps/api/src/db/rollups.ts:215-262`): rounds, votes, rooms created, consensus, card votes, rounds by hour, tables-open peak. The job also writes `rooms_active`, `estimators` and `estimators_new` every day (`rollups.ts:76-87`, one SQL query for the last two) and the importer writes `page_views` and `events`: nothing reads these five. The name `METRIC` is used twice in the repo, in `@fpp/telemetry` and in `apps/api/src/core/stat-metrics.ts`; they are unrelated. I do not propose a change: the series are history continuous with v1 (`ARCHITECTURE.md:340,363`) and `STRATEGY.md:73` keeps the device id to count returning estimators, so this is the owner's call.

Read and never emitted, in v9: none. In v1: the v1 dashboard and two alerts ("fpp server errors", "fpp browser errors") read `fpp-server`, `fpp-analytics`, `free-planning-poker`; they stop meaning anything at cutover, and no row in this repo owns them (unverified who removes them).

### Q2. The three facades

- `facade.server.ts` (320 lines) adds: spans continued from a frame's `traceparent`, the ten instruments with bucket advice, `labelsOf` (drops any attribute not in `METRIC_LABELS`, `:121`), `recordError` by type and frames (`:297`), `recordEvent` with WARN for `ROOM_LOST` (`:110`), and the JSON line for warnings and errors. It builds no SDK; with no endpoint it records nothing (`:216`).
- `facade.browser.ts` (160 lines) adds the Umami `track` (a guarded call of `window.umami`), and a small OTLP exporter in place of the 13.8 kB web SDK: batches of 6, 2 s wait, 50 errors a page, a WeakSet against double capture (`:123-141`), the connection records (`:143`).
- `facade.memory.ts` (125 lines) adds an in-memory SDK and `leaksIn`. Used only by tests (`packages/telemetry/test/facade.test.ts`, `apps/api/test/telemetry/content.test.ts`, `messages.test.ts`, `no-endpoint.test.ts`). Its four SDK packages (`sdk-logs`, `sdk-metrics`, `sdk-trace-base`, `resources`) are declared in `dependencies` of the package though only this file imports them; the install warning about `sdk-trace-base` in `AGENTS.md` exists for the test file alone. Moving them to `devDependencies` changes the lockfile and nothing at run time; I do not propose it (no simplification).

Duplication, each confirmed by reading both sides:

- The four-row severity table exists twice: `facade.server.ts:103-108` (with the API's `SeverityNumber`) and `otlp.ts:48-53` (numbers 9, 13, 17, 21). Same values. Merging means `otlp.ts` stays pure and the server facade reads its numbers; saves 6 lines, not proposed.
- `recordError` builds the same attribute set in both facades and the same body `<component> <action> failed`. The two `framesOf` differ on purpose: the server's keeps every frame as written, the browser's (`scrub.ts:36`) strips origin, query, fragment and slug and caps frames and length. Merging would change the server's exported frames, so it does not keep behaviour: not proposed.
- `fpp.connection.changed` is built by hand in the browser facade (`:147`) while server events go through `recordEvent`; the browser cannot use OpenTelemetry, so this is a real second path, not an accident.

Callers that bypass the facades: none found. No literal telemetry name or `@opentelemetry` import outside `packages/telemetry` (`names.test.ts` scans `apps`, `packages`, `scripts`). `apps/api/src/app/browser-logs.ts` builds an OTLP body with `logsPayload` and sends it itself: it forwards the browser's records and has its own resource (`:35-48`), which is its job. `apps/api/src/main.ts:43,65,80,83` write four console lines (startup, drain, a missing room app); operator narration, allowed by the rule. `startTelemetry` of basalt-server also emits its own spans (`postgres`, `sql.transaction`, `BEGIN`, `COMMIT`), which are most of the span rows in ClickStack; the facade does not govern them (unverified whether their attributes can carry SQL text: not checked).

### Q3. Every number kept as a target, its holder, and what acts

Holder kinds: gate (a check fails a push or a pull request), probe (a scheduled job fails), loop (something files a finding), none.

| Number | Holder | What acts when it breaks |
|-|-|-|
| `check-fast` 60 s (`project.yaml` `budgets.fast`) | loop: the factory's throughput review reads `budgets.fast` (`software-factory/apps/server/src/read/plan-context.ts:335-369`); Issue 6033 is one it filed | a finding, then an Issue. The baseline ran 76 s and 92 s wall at load 31 to 34, so the budget is exceeded on a loaded host by the baseline's own numbers |
| `check-fast` 30 s, unit tier 15 s (`development.md` Budgets, `room-maturity.md`) | none: "a target, not a gate" | nothing; room-maturity.md records both as not met (44 s, 26 s) |
| No test file over 3 s, `scripts/unit-times.ts` `EXEMPT` (`table.test.tsx`: 5 s) | gate in `check-fast`; skipped on a step host; limit times load over cores, times 3 in CI | red `check-fast`; `EXEMPT` "only goes down" and nothing lowers it, so the entry holds until a row does |
| Simulator 50 ms a seed (`development.md:59`) | none in the tree: the flag `--max-ms-per-seed` exists (`packages/room-core/scripts/sim.ts:43`) but no Makefile target, workflow or test passes it; the nightly runs 10,000 seeds without it | nothing; the number was met once by hand (13 ms) |
| 50 room seeds, 100 client seeds, 1000 property runs | constants in the tests (`sim.test.ts:9`, `room-client/test/sim.test.ts:16`, `properties.test.ts`); nothing asserts the figure | a lower constant would pass; docs state the figure |
| Server tier 20 s | none; 30 s test timeout only | nothing |
| Interface suite about 280 cases, 150 s | CI job `ui` has `timeout-minutes`; nothing counts cases or times the run | Issue 5940 ("171 s over its 150 s budget") shows a loop does file it; the source of that loop is unverified |
| E2E at most 12 tests | gate: `e2e/suite/cap.ts` in `check-fast`, "only goes down" | red `check-fast` |
| E2E 90 s | none beyond the job timeout | nothing; met by 2 s in CI per `room-maturity.md` |
| Presence flicker 0, layout shift on reconnect 0, own card in two tabs | probe: `e2e/polish/maturity.e2e.ts` in the nightly job `polish`; the pull-request subset skips them | the reconnect assertion is red by design and keeps the nightly red (D4) |
| Room entry 180 kB, first seat 300 kB gzip | gate: size-limit, `apps/room/.size-limit.js` through `scripts/budgets/size.ts`, in `make check` | red CI job `check`; headroom per `budgets.md` is 14 kB and 7 kB at the last measure |
| Site page 12 kB | gate: size-limit in job `site` | red job |
| Lab LCP 2000 ms, CLS 0.1, TBT 200 ms | gate: Lighthouse CI median of 3, `scripts/budgets/lighthouserc.cjs`, jobs `lab-site`, `lab-room` | red job; `budgets.md` holds the plant-and-fail proof |
| Coverage floor `lines = 0.04, functions = 0` per file (`bunfig.toml`) | gate, but at 4 % of the weakest file it holds no other file; `coverage-floor.test.ts` holds the keys | a file under 4 % turns `check-fast` red; "it only rises" has no holder (manual) |
| Nightly `simulator` (10,000 seeds, 2,000 client seeds) | probe, prints the replay command; skill sim-replay | job red; "a signal to the factory" (`nightly.yml` header); what reads it is unverified |
| Nightly `load` (fan-out p99 100 ms, error rate 0.001, handoff window 20 s; `load/k6/profile.ts:34-41`) | probe: k6 thresholds | job red |
| Nightly `outage`, `ui` (full language sweep), `polish`; `selfhost.yml` nightly | probes: test failures | job red |
| `command p99` tile colours at 100 ms and 250 ms (dashboard); scale target "p99 under 100 ms" (`ARCHITECTURE.md:323`) | alert at 250 ms only; the load test holds 100 ms on the client's clock | an alert at 250 ms; a 100 ms breach in production shows as a yellow tile only |

Nightly state: 13 of the last 14 runs of nightly.yml passed, the newest failed in `polish`; 7 of the last 8 `selfhost` runs passed. Scheduled starts drift from the 03:17 cron to as late as the afternoon (GitHub best effort), so a "nightly" is a daily.

`docs/v9/evidence/budgets.md` "Numbers" repeats what the gates print each run (165.73 kB, 292.54 kB, the lab table). A dated second copy; it is evidence, so I leave it.

### Q4. Numbers that count the same event

| Event | Counted by |
|-|-|
| A seat that comes back after a drop | `fpp.ws.resumed` (socket with a seat token), `fpp.seat.reconnected` (seat that had shown reconnecting), the browser's `fpp.connection.changed` with from `reconnecting` to `live`; and `fpp.ws.closed` code 1001 for the drop (the browser records the same close code) |
| A seat that joins or leaves | `fpp.seat.joined` and `fpp.seat.left` logs; `fpp.room.seats` at room release; the gauge `fpp.ws.connections.active`; Umami `room_joined` with a seat bucket |
| Rooms in memory | gauge `fpp.room.active`; `stat_daily` `tables_open_peak` (sampler every five minutes, `jobs/tables-open.ts`); the load `room.loaded`/`released` log pair |
| A reveal | `fpp.round.revealed` log; Umami `round_revealed`; `stat_daily` `rounds` (rebuilt from tables); the `topic.decided`/`poker.revealed` result contract |
| A room created | `stat_daily` `rooms_created` (origin v9); Umami `room_created`; not `fpp.room.loaded`, which counts loads |
| A vote | Umami `vote_cast` ("first in room"); `stat_daily` `votes`; the span `fpp.command` with type `poker.vote` and `fpp.command.duration` by type |
| A refused command | `fpp.command.rejected` by reason, `fpp.command.duration` with outcome `nack`, and the span's `fpp.nack.reason`: one `command()` call writes all three (`facade.server.ts:240-260`) |
| A server error | an ERROR log of `recordError`, the span status `ERROR` when severity is high or critical, `fpp.command.duration` with outcome `internal` |
| A browser error | an ERROR log with component and action from `fpp-room`; no span, no metric |
| A deploy drain | `fpp.deploy.handoff.duration`, `fpp.ws.closed` 4002, `fpp.seat.reconnected` after it |

Two counters of one event are not wrong; they answer different questions (health, product, history). The overlaps nothing reads apart are the three writes on a refused command and `command.outcome` on the duration metric.

### Q5. The content policy: enforcement and cost

Enforced by construction: the registry is the only place names exist (`names.ts`); `ATTR` keys and `METRIC_LABELS` bound labels; `labelsOf` drops anything else at record time (`facade.server.ts:121`); errors leave by type and frames, never the message (`:127`, `scrub.ts`); the public `/api/otel` route rebuilds records from `BROWSER_ATTRS` with length caps (`otlp.ts:21-42,98-125`); Umami events are closed enums (`umami.ts`) and `beforeSend` rewrites room titles and paths (`umami-script.ts`).

Enforced by tests (baseline file time in seconds, load 31):

- `apps/api/test/telemetry/content.test.ts` (0.23): one real round on a real Bun server with markers as names, slug, votes, topic, key, code and device id; `leaksIn` over spans, metrics, logs and lines (`:195`); asserts every metric is exported with allowed labels (`:235-243`); a planted slug must be found (the guard test, last test of the file). `messages.test.ts` (0.09) does the same for contact and feedback; `no-endpoint.test.ts` (0.51) proves no SDK and no line without an endpoint, one test starts the API process.
- Browser: `errors.test.tsx` block "what the browser reports" (3 tests, in a file of 2.21 s with the error-screen test), `capture.test.ts` (0.04), `packages/telemetry/test/browser.test.ts` (0.03), `otel.test.ts` for the route (0.14).
- Registry: `names.test.ts` (0.38; reads every source file of `apps`, `packages`, `scripts`), `umami.test.ts`, `umami-script.test.ts` (runs the shipped hook text).

Cost: all telemetry-related files sum to 7.03 file-seconds of 106.5 in the unit tier (6.6 %); 5.3 of them are `funnel.test.tsx` (3.12) and `errors.test.tsx` (2.21), room component tests that mount the app. The policy files proper sum to 1.7 s. Issue 5971 (Issue file, shipped 2026-12-08): the cause was a real 3 s seat grace inside `content.test.ts` (`graceMs` was fixed in the runtime); it became an argument and the test passes 50 ms (`content.test.ts:24-26`). The Issue measured 3.45 s before and 0.25 to 0.52 s after, with no assertion removed; the baseline junit shows 0.23 s. The "under 2 s" acceptance has so much room that no further cost work is warranted. Every file of `packages/telemetry/src` is at 100 % of lines except `facade.browser.ts` (83 of 85).

## 3. Per finding

### F1. v1 documents on master (rank 1)

- What is there: `docs/observability.md` describes Next.js, Pino, Logdy, tRPC, `apps/web` and `@fpp/shared/telemetry` (lines 5-300). Its line 3 tells a reader to read it before changing "telemetry names, recordError or recordEvent". It teaches `recordError(..., { extra })` (lines 176-180, 234), which `ENGINEERING.md` ("The untyped `extra` bag ... gone") and `.claude/rules/telemetry.md` ("No untyped `extra` bag") forbid. `.claude/rules/telemetry.md` itself says "`docs/observability.md` describes v1's setup, not this one". `docs/analytics-reference.md` is labelled "historical record" and describes a service no longer in the repo. Both live on in `git show origin/v1:docs/...`. The v9 content is already in `ENGINEERING.md:69-79` (five carried-over points) and the rule; what only the file holds is the severity decision tree (lines 161-169) and the capture and do-not-capture lists (146-159).
- The change: delete `docs/analytics-reference.md`; cut `docs/observability.md` to the severity tree and the two lists (about 30 lines) with a v9 heading and no v1 example; fix the pointers: `docs/README.md:69,71`, `names.ts:15,56`, `ENGINEERING.md:69`, `.claude/rules/telemetry.md` ("describes v1's setup" becomes true of nothing). The same class of file is `docs/otel-migration/` (2,275 lines, v1 migration): unverified whether anything reads it; not in this PR.
- Must not change: the severity tree, the capture rule, the list "never capture user input, business conflicts, WebSocket 1006" (the rule restates them).
- Risk and size: S, docs only.
- Proof: `make check-fast` (links and formatting of docs, release notes); `rg observability.md` and `rg analytics-reference` find no dangling pointer; no code, no test changes.

### F2. The `fpp.build` label (rank 2)

- What is there: every metric point and the `fpp.command` span carry `fpp.build` (`facade.server.ts:142,225,245,257`; `METRIC_LABELS`, `names.ts:144-153`); `ServerTelemetryConfig.build` and `createApiTelemetry` (`apps/api/src/telemetry.ts:58`) exist to supply it. In production `startTelemetry` also stamps `service.version` from the same commit on every resource. On the live metric `fpp.ws.connections.active`, over three days, 104 of 106 (build, version) pairs were identical; the other two have an empty build label (older builds). The same holds for the browser records, whose server-reported build equals the resource version (`browser-logs.ts:35-39` sets it). Nothing in ClickStack groups, filters or alerts by `fpp.build`. Dozens of builds a week make dozens of series per metric whose only difference is already in the resource.
- The change: remove `ATTR.BUILD` from the server's `METRIC_LABELS` (six metrics then carry no label), from the span attributes, and the `build` option of `createServerTelemetry`/`createApiTelemetry` with its three call sites; keep the browser's `build` field only if `room-client` needs it elsewhere (`ConnectionChange.build` feeds the browser record; I did not check whether the room shows the build, so leave the browser side). Update `ARCHITECTURE.md` Measurement "Labels are `build` and fixed enums only" and `AGENTS.md` of the package. Optional second step in the same PR, owner's choice: drop `fpp.command.outcome` from `fpp.command.duration`'s labels (nothing reads it, the span keeps it).
- Must not change: the content policy (labels stay enums), `labelsOf`, the `service.version` resource attribute (`telemetry.ts:41`), the five alerts' queries.
- Risk and size: S. A deploy starts one new series per metric (one reset for `increase`); readers do not reference the label. The unverified point: whether a series without `service.version` exists in a self-hosted setup that sets no `GIT_SHA` (`telemetryOptions` omits `gitSha` when the commit is `unknown`); then the label was the only version marker there.
- Proof: `content.test.ts:241-243` (every point's `ATTR.BUILD` equals `contract`) changes in the same reviewed PR to assert the allowed label sets only; `facade.test.ts`; `names.test.ts` (the label-set test).

### F3. Names with no emitter (rank 3)

- What is there: `umami.ts:30-31` and `:47-48` (`pwa_installed`, `embed_loaded`); `names.ts:60-61` (`COMMAND_OUTCOMES`, `CommandOutcomeName`, zero references; the facade writes `'ack'`, `'nack'`, `'internal'` as literals at `facade.server.ts:236-239`). The rule says "a new name goes into the registry first, then is emitted", so a name with no emitter is a reservation the rule does not need.
- The change: delete the four names, their entries in `test/umami.test.ts:19-20,126-134` and the words in `ARCHITECTURE.md:449`. A future row adds the name with its emitter. `SERVICE.site` is the same case (no emitter, no data) but `docs/plan/upkeep/plan.md` Destination and the vps services file name `fpp-site`; I leave it for the owner.
- Must not change: the nine live events, the registry-first rule, `bucketOf`.
- Risk and size: S. One deleted-name test line changes in the same reviewed PR.
- Proof: `umami.test.ts` (list of events equals the registry) and `names.test.ts` (registry scan).

### F4. Duplicate import ban (rank 4)

- What is there: `.oxlintrc.base.json:28,62,86,115` and `apps/api/.oxlintrc.json:19` refuse `@opentelemetry/*` outside `packages/telemetry` in `make check-fast`. `names.test.ts` (and `literals.ts:otelImportsOf`, two assertions in the first test) scans every source file for the same imports.
- The change: delete `otelImportsOf` and its two assertions; the literal scan stays.
- Must not change: the literal scan, the oxlint rules.
- Risk and size: S; the gain is about 14 lines and no time. Unverified: whether the oxlint overrides cover `scripts/`, `e2e/`, `load/` (the scan covers `scripts`, not `e2e` or `load`); if they do not, keep the scan and drop this finding.
- Proof: plant an `@opentelemetry/api` import in a throwaway `apps/room/src` file; oxlint must fail it.

### Defects, reported, not proposed

- D1. `fpp.deploy.handoff.duration` has no sample in 60 days, though the beta host was rolled across dozens of builds in that time; the alert "handoff p95 above 10 s", the tile "Handoff duration" and the group "Deploy handoff" read it, so they cannot fire. The drain steps and a last-step telemetry shutdown exist (`main.ts:60-72,37-38`, `runtime.ts:986`); why the sample never arrives (the histogram recorded after the last collection, or an exit before the flush) is unverified. The 4002 close counter shows samples with a zero maximum, which also needs a look. A defect that needs code or a ClickStack inquiry.
- D2. The tile "Room lifecycle events" groups by event name with `seriesLimit: 5` and eight server events exist; the two presence events nobody sees are `fpp.seat.kicked` and `fpp.seat.reconnected` (and `room.lost` when it fires). Issue 5834 added the seat events to count presence; no tile or alert reads them as a count. The dashboard lives in ClickStack, not in this repo (no source file found: unverified).
- D3. v9 browser errors (`fpp-room`) have a tile and no alert; the alert named "fpp browser errors" reads the v1 service `free-planning-poker`. The weekly review builds its service list from trace-source health (`gather.ts:553-577`), and `fpp-room` and `fpp-site` have no spans, so the review reads `fpp-api` (and v1's services) only, though the upkeep plan's Destination names all three. Also, `recordError` severity `critical` exports as FATAL, which the review's `SeverityText:error` filter would miss; no caller uses `critical`.
- D4. `nightly.yml` has five jobs under one workflow conclusion, and `maturity.e2e.ts` is red by design until a row fixes the reconnect layout shift (`room-maturity.md`). Since 2026-12-09 any new nightly failure hides under an existing red. Nothing in the repo reads nightly results; the factory side is unverified.
- D5. See the "none" rows of Q3. They are the owner's targets; the maturation cycle can only record that nothing breaks when they are missed.

## 4. Proposals in an order where each ships alone

1. F1: delete `analytics-reference.md`, cut `observability.md`, fix four pointers. Docs only. Ships and reverts alone.
2. F3: delete four unused names and their test lines and the contract words. Independent of F2.
3. F2: drop the `fpp.build` label and option. Independent; touches `ARCHITECTURE.md` Measurement and the `AGENTS.md` of the package, which F1 and F3 do not.
4. F4: only after the oxlint scope is confirmed.

## 5. Could not check

- Umami's stored counts and which events the owner reads: no Umami access.
- What the one ClickStack webhook on every alert delivers to, and whether anything reads a red GitHub nightly: `get_webhook` is not a read tool in `agw hdx query`; the factory side was not traced past `throughput-review.ts`.
- Where the dashboard "Free Planning Poker v9" and its alerts are defined as files: only the live objects were read.
- Why D1's handoff series is empty and whether the 4002 samples are real zeros.
- Whether the oxlint `@opentelemetry` ban covers `e2e`, `load` and `scripts` (F4).
- Whether `basalt-server`'s database spans carry SQL text.
- The `docs/otel-migration/` readers.
- `funnel.test.tsx` at 3.12 s sits over the 3 s limit unless load slack applies; I did not time it on a quiet host.
