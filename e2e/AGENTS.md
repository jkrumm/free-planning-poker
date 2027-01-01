# e2e

Playwright, four suites and the parity check. `arena/` is the table arena's scorecard; `suite/` is the end-to-end suite; `polish/` measures the finished room; `site/` is the pages of `apps/site` in a browser.

## site

`make site && make site-browser` (CI's `site` job). It serves `apps/site/dist/fixture-production`, or `production` for translations, through `page.route` (`site/serve.ts`): no server or stack, and the test answers `/api/stats`. A landing test stubs `window.umami` and the clock (`page.clock`) instead of waiting.

## parity

`make parity` (`PARITY_BASE`, default the beta host) is stage 3's exit and the cutover's check: `parity/probe.ts` asks the host for every path of `parity/urls.json`, a room address and the crawl files, and on production the sitemap and www; `parity/funnel.e2e.ts` then plays one funnel session and reads it from Umami with `UMAMI_URL` and `UMAMI_API_KEY` (the command: `docs/v9/evidence/site-parity.md`). `FUNNEL=0` leaves it out. It creates a real room and a real Umami session on that host, so it runs against production only after the cutover. Its Umami visits carry hostname `parity.test` and tag `parity` (`markParityRequest`, `umami.ts`), so the traffic job and `make umami-visits` leave them out. `urls.json` is rebuilt with `bun e2e/parity/urls.ts` from `origin/v1`; never edit it by hand. No CI job runs the target.

## suite

One browser context per seat against a stack of its own. Run it with `make e2e` (starts the stack on a port the system picks, runs Playwright, removes the stack, all in a factory slot; arguments to Playwright: `make e2e E2E_ARGS='--grep reload'`), never `playwright test` by hand: the config refuses to start without `E2E_BASE_URL`. The suite holds 12 journeys, each saying what only a real browser on the built app can; the rest is proven in room-core, on happy-dom or on the server tier. `suite/cap.ts` counts them from the sources and `make check-fast` fails above `JOURNEY_CAP` (12), which only goes down, and on a test a loop makes: a new journey removes or merges one (`suite/cap.test.ts` holds the counting rules). The tests take about 30 s in image mode, 17 s of them the API replace. Native runs one worker (peak about 1.3 GiB against the slot's 2 GiB; two workers peak at 2.1 GiB); image mode, CI's, runs two. `E2E_WORKERS` overrides either.

Before changing a file in `e2e/suite/` or writing a journey, Read `e2e/suite/AGENTS.md`: the two modes, the fixture, what a test selects, the workers and the CI job.

## polish

`make e2e-polish` (CI's job `polish`, native stack; `POLISH=full` nightly, about 25 min on one worker) runs `polish/` over a stack of `suite/run.ts` (`E2E_CONFIG`). It replays the arena's scenarios (`@fpp/table/scenarios`) with one page for seat 0 and sockets for the rest, and holds every screen to: no sideways scroll, no clipped text (`@fpp/test-kit/overflow`), names of the people list wrap, axe nothing serious or critical. What it measured is in `polish/results/` (`POLISH_SHOTS=<pattern>` also keeps pictures); the numbers and the rule of one thumb are in `docs/v9/evidence/room-polish.md`.

- `maturity.e2e.ts` runs with `POLISH=full` only: the owner's targets for flicker, resume jumps and the own card across tabs. A red assertion is a missed target (`docs/v9/evidence/room-maturity.md`), never relaxed.
- A resize reaches the room a frame or more later, so a read right after `setViewportSize` is the old screen's: `dress` waits for the room's `data-layout`.
- Measure after `settle()`: a dialog still growing in is smaller than it will be. It waits only for animations that have started, so first wait for what starts them to be in the DOM (`stage` waits for every vote's card: one still landing reads as a clipped felt). A tap target is found by hit testing, because basalt's 44 px hit area is an invisible `::after`; `thumb.e2e.ts` polls it, since WebKit shows a menu or sheet before it takes a tap.
- A test that waits on a locator that never comes hangs until the test's timeout; the config sets `actionTimeout`.

## arena

- `arena/` is the scorecard: `make arena-score ENTRY=<name>`, never `playwright test` by hand (the Makefile builds the gallery and the static checks first, and runs it in a test slot). One worker, so the frame timing has the CPU to itself; the bundled headless shell (`playwright install --only-shell chromium ffmpeg`).
- Each test writes a part under `arena/scores/<entry>/parts` before it asserts, and `arena/report.ts` (global teardown) turns the parts into `index.html` and `score.json`, failed tests included. A floor rule is recorded with `floor()` from `arena/support.ts`, and named in `RULES` of `report.ts` and in `docs/v9/TABLE-BRIEF.md`.
- The page is served from `apps/arena/dist` on a port the system picks (`arena/setup.ts`); nothing listens on a fixed port.
- `settle()` waits for every `span[hidden][data-pending]` on the page, in the arena and in the polish suite's room: a lazy part puts that span in its Suspense fallback, or the shot is taken before React mounts it and two takes of one state differ.
- No test sleeps: `settle` waits until no animation runs (at most 4 s), and the frame timing records 2 s of frames (`arena/frames.ts`). Add no fixed wait.

## both

- `TESTIDS.md` lists the `data-testid` of the room app. A suite selects by those ids and by role, never by text: the text is in the user's language. A test in `apps/room/test` fails when the list and the source differ.
- Types: `e2e/tsconfig.json`, run by `make check-fast`.
