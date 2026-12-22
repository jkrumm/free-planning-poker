# e2e

Playwright, four suites and the parity check. `arena/` is the table arena's scorecard; `suite/` is the end-to-end suite; `polish/` measures the finished room; `site/` is the statistics page, the landing page and the header's search of `apps/site`.

## site

`make site && make site-browser` (CI's `site` job). It serves `apps/site/dist/fixture-production`, or `beta` for the draft translations, through `page.route` (`site/serve.ts`), so there is no server, port or stack, and the test answers `/api/stats`. A landing test stubs `window.umami` and the clock (`page.clock`) instead of waiting.

## parity

`make parity` (`PARITY_BASE`, default the beta host) is stage 3's exit and the cutover's check: `parity/probe.ts` asks the host for every path of `parity/urls.json`, a room address and the crawl files; `parity/funnel.e2e.ts` then plays one funnel session and reads it from Umami with `UMAMI_URL` and `UMAMI_API_KEY` (the command: `docs/v9/evidence/site-parity.md`). `FUNNEL=0` leaves it out. It creates a real room and a real Umami session on that host, so it runs against production only after the cutover. `urls.json` is rebuilt with `bun e2e/parity/urls.ts` from `origin/v1`; never edit it by hand. No CI job runs the target.

## suite

One browser context per seat against a stack of its own. Run it with `make e2e` (starts the stack on a port the system picks, runs Playwright, removes the stack, all in a factory slot; arguments to Playwright: `make e2e E2E_ARGS='--grep reload'`), never `playwright test` by hand: the config refuses to start without `E2E_BASE_URL`. The suite holds 12 journeys, each saying what only a real browser on the built app can; the rest is proven in room-core, on happy-dom or on the server tier. `suite/cap.ts` counts them from the sources and `make check-fast` fails above `JOURNEY_CAP` (12), which only goes down, and on a test a loop makes: a new journey removes or merges one (`suite/cap.test.ts` holds the counting rules). The tests take about 30 s in image mode, 17 s of them the API replace. Native runs one worker (peak about 1.3 GiB against the slot's 2 GiB; two workers peak at 2.1 GiB); image mode, CI's, runs two. `E2E_WORKERS` overrides either.

Two modes, `E2E_MODE`. **native** is the default and needs no Docker engine: `run.ts` builds the room app and the API as the Dockerfile does (`bun run build`), starts a private PostgreSQL (`startTestCluster` of `basalt-server/test/node`) and the API with `bun` (`suite/native.ts`), and stops both after the run. **image** (`E2E_MODE=image make e2e`, what CI sets) starts `deploy/compose.yml`, the file users self-host, so the shipped artifact is proven; it builds the image first unless `E2E_NO_BUILD` and `E2E_IMAGE` name a loaded one. A change to the Dockerfile, the compose file or the image's environment is proven in image mode only.

- `suite/room.ts` is the fixture: `room(n)` opens n contexts, the first through `/room/new` as a person does, and closes them all when the test ends. It captures every WebSocket frame a seat receives (`seat.frames`); a failed test attaches per seat a `wire` report (what the page showed, its sockets both ways, its console), and a test whose own stack goes first calls `attachReports` before. Reveal with `reveal(seat, players)`, which waits for every vote (`suite/reveal.test.ts` refuses the button's locator in a journey). A test makes its own room and shares nothing but the stack; the suite runs files and tests in parallel, in as many workers as `E2E_WORKERS` says.
- Select by the ids of `TESTIDS.md` and by role, never by text. Wait with a web-first assertion on an id or an attribute (`data-status="live"`, `data-state="revealed"`); no `waitForTimeout`, no sleep.
- A fold (`settings-more`) clips while it opens, and Playwright scrolls a clipped box to reach a target in it; the scroll is dropped when the fold ends, so a click that straddles that moment is lost without an error. Open one through `unfoldSettings`, which waits until it no longer clips.
- A privacy check needs cards that are not in the page by default: the vote journey (`votes.e2e.ts`) votes 21, 13 and 8 and looks for them as leaves of each other's frames (a `deck` is skipped: it lists every card) and in the markup outside the hand. It first holds the markup search against a page of its own, then reloads every seat, because a leak in `project` shows only in a snapshot taken while votes exist. Proof it bites: with `project` returning every seat's card, the test fails with the leaked values named.
- `restart.e2e.ts` starts a stack of its own on a free port and replaces the API under a round; every other test shares the stack of `run.ts`, so none meets a restart. It is its own Playwright project (`restart`, depending on `chromium`) so it runs after them, never beside them: Docker's network changes during a replace fail another test's navigation with `ERR_NETWORK_CHANGED`. Native: SIGTERM, wait for the drain to exit 0, a new process on the same port and database. Image: `make v9-up` with the suite's image from `E2E_IMAGE`, then `make v9-replace-api`. Its cleanup runs in `afterEach` and in an exit handler, so a timeout does not leave a stack; it is not tagged `@smoke`.
- `@smoke` marks the tests that need only a base URL: `make e2e-beta E2E_BASE_URL=<origin of the beta host>`, and `selfhost.yml` runs them against a stack started from the page's commands. The config refuses the production host.
- In image mode `run.ts` gives the compose file the two secrets it has no default for (random per run), as a self-hoster's `.env` does, and starts with `make v9-sweep`, which removes `fpp-e2e-*` and the lab budgets' `fpp-budgets-*` stacks older than two hours (a killed run never cleans up). Docker is driven through Makefile targets only.
- CI's one job `e2e` runs `bun e2e/suite/run.ts` in image mode with the image of the `image` job (`E2E_MODE=image`, `E2E_NO_BUILD`, `E2E_IMAGE`); a run that did not pass uploads the HTML report and the traces as the artifact `playwright-report`. One retry records a trace, and `failOnFlakyTests` keeps a test that needed it red. Chromium only, in the bundled headless shell (`playwright install --only-shell chromium`).
- Workers are a memory figure (rules/browser.md): a context is about 140 MiB of renderer, so raise `E2E_WORKERS` with that sum in mind. A crowd is never thirty pages: `suite/socket.ts` seats a participant over the WebSocket with no browser (the thirty-player test has one page and twenty-nine sockets), and a new test that needs many seats looks at one page and seats the rest the same way.
- `freePort` and `startTestCluster` come from `basalt-server/test/node`, the Node build of basalt-server's test kit (`e2e/package.json` pins it): a Playwright worker runs on Node, and `basalt-server/test` needs Bun. `e2e` imports only `@fpp/table` (the scenarios, data), `@fpp/test-kit` and that subpath.

## polish

`make e2e-polish` (CI's job `polish`; `POLISH=full` nightly, about 25 min on one worker) runs `polish/` over a stack of `suite/run.ts` (`E2E_CONFIG`), native in `ci.yml` (it waits for no image) and from the image nightly. It replays the arena's scenarios (`@fpp/table/scenarios`) with one page for seat 0 and sockets for the rest, and holds every screen to: no sideways scroll, no clipped text (`@fpp/test-kit/overflow`), names of the people list wrap, axe nothing serious or critical. `thumb`, `overlays`, `keyboard` and `frames` are one file each. What it measured is in `polish/results/` (`POLISH_SHOTS=<pattern>` also keeps pictures); the numbers and the rule of one thumb are in `docs/v9/evidence/room-polish.md`.

- `maturity.e2e.ts` runs with `POLISH=full` only: the owner's targets for flicker, resume jumps and the own card across tabs. A red assertion is a missed target (`docs/v9/evidence/room-maturity.md`), never relaxed.
- A resize reaches the room a frame or more later, so a read right after `setViewportSize` is the old screen's: `dress` waits for the room's `data-layout`.
- Measure after `settle()`: a dialog still growing in is smaller than it will be. It waits only for animations that have started, so first wait for what starts them to be in the DOM (`stage` waits for every vote's card: one still landing reads as a clipped felt). A tap target is found by hit testing, because basalt's 44 px hit area is an invisible `::after`.
- A test that waits on a locator that never comes hangs until the test's timeout; the config sets `actionTimeout`.

## arena

- `arena/` is the scorecard: `make arena-score ENTRY=<name>`, never `playwright test` by hand (the Makefile builds the gallery and the static checks first, and runs it in a test slot). One worker, so the frame timing has the CPU to itself; the bundled headless shell (`playwright install --only-shell chromium ffmpeg`).
- Each test writes a part under `arena/scores/<entry>/parts` before it asserts, and `arena/report.ts` (global teardown) turns the parts into `index.html` and `score.json`, failed tests included. A floor rule is recorded with `floor()` from `arena/support.ts`, and named in `RULES` of `report.ts` and in `docs/v9/TABLE-BRIEF.md`.
- The page is served from `apps/arena/dist` on a port the system picks (`arena/setup.ts`); nothing listens on a fixed port.
- `settle()` waits for every `[data-pending]` under the stage: a lazy part of an entry puts that mark in its Suspense fallback, or the shot is taken before React mounts it and two takes of one state differ.
- Two waits on the wall clock are deliberate and say so: the reduced-motion check and the recordings measure real animation. Add no other.

## both

- `TESTIDS.md` lists the `data-testid` of the room app. A suite selects by those ids and by role, never by text: the text is in the user's language. A test in `apps/room/test` fails when the list and the source differ.
- Types: `e2e/tsconfig.json`, run by `make check-fast`.
