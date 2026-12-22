# apps/room

The room app: a Vite SPA, client only, served by the API under `/room` and `/_room` (`docs/v9/ARCHITECTURE.md`, Topology and Client). A room is one screen under one bar, drawn as a game (`docs/v9/UX.md`, The frame and its look). `src/shell` is that frame and draws what the features registered in `src/features/index.ts` contribute. Its `data-testid`s outlive every redesign: `e2e/TESTIDS.md`.

## Where things are

| Path | Holds |
|-|-|
| `src/main.tsx` | reads the window once into an `AppEnv`, applies the stored scheme, mounts the router in `BasaltRoot` once a screen is ready (until then: the frame `index.html` draws) |
| `src/app-env.tsx`, `src/prefs.ts` | `AppEnv` (ports, storage, fetch, clipboard, scheme, motion); the device's preferences |
| `src/routes/`, `src/routeTree.gen.ts` | `/room`, `/room/$slug` (the shell, a layout; `/room/new` is this page too) and its table; `vite build` writes the tree, committed |
| `src/shell/` | the frame; `feature.ts` (what a feature may contribute), `registry.ts`, `use-room.ts` (the one hook that binds `@fpp/room-client`), `funnel.ts` (Umami events), `room-door.tsx` and `join.tsx` (the way in: UX.md, Before the seat), `room-parts.ts` (frame and table as chunks) |
| `src/table-entry.ts` | the one module that imports a table: messages, preferences and each intent's command |
| `src/own-view.ts` | the own card as the person sees it |
| `src/features/<name>/` | one feature per directory; `feature.tsx` exports `feature`. `home` also holds `/room`; `lobby` (`use-new-room.ts`, not-found) is no feature |
| `test/`, `test/ui/` | the happy-dom harness and helpers; the interface harness in Chromium |

## Adding a feature

1. `src/features/<name>/feature.tsx`: `export const feature = defineFeature({ id: '<name>', ... })`. It may contribute header items, a panel, a settings section, screens by connection status, commands, `keys`, a `dock`, the table's `center` and an `observer`; `src/shell/feature.ts` documents each.
2. One line in `src/features/index.ts`, in directory order. Duplicate ids, status screens or command ids fail at load.
3. `bun run i18n` gives the directory its catalogue, `packages/i18n/locales/<name>/`; fill `de`, `es`, `fr`, `zh` and `pt-BR`. A feature with no message goes in `WITHOUT_STRINGS` (`packages/i18n/lingui.config.ts`).
4. Components take `useRoomContext()` (`src/shell/room-context.tsx`), never open a client. `addGate` (`room-shell.tsx`) takes a command before `run` sends it; `showNotice` shows a line above the table, its action as a button.

## Conventions

- **The topic queue is a panel, never a settings section** (`features/topics`). A `topic.add` stays under the runtime's 16 KiB frame (`topics.rules.ts`); a longer frame closes the socket.
- **Layout follows the room's container, never the viewport.** The breakpoints are the constants of `src/shell/layout.ts`; the table's size and its stages (`table-stage.tsx`, `phone-frame.tsx`; the rail from 700 px is basalt-ui's `PanelRail`, fed by `use-rail.tsx`) follow `docs/v9/UX.md`, Layout by size, and the matrix `docs/v9/evidence/room-layout.md`: from 700 px the stage is the felt with its hand beside the round's column (the features' docks over the result card, `setRoundColumn`), and `test/ui/layout.ui.ts` holds them. A part wider than the screen widens a mobile browser's viewport.
- **One voice, and focus stays.** Lines for a screen reader go through `announce` (`src/shell/announcer.tsx`, a queued log); no other part gets a live region for the round. A control that replaces the focused one needs an entry in `src/shell/use-round-focus.ts` if focus should follow to it.
- **The table is docked** (`TableProps.docked`): the round dock (`features/round`) owns the topic and timer; the table draws the cards, hand, reactions, result card and Decide. Each step stands once: the room's felt holds Reveal and Reset (`centre-*` ids), and the round dock draws vote again, next topic and any step the felt on screen has none of (`feltSteps`, set by `table-stage.tsx`); a phone's felt draws none while people vote.
- **Every visible string is a message**, in all six languages in the same change (`.claude/rules/strings.md`). A message takes a named value (`const name = seat.name`, `Remove ${name}`).
- **No number that could be a card outside the hand.** The privacy check searches the page for 8, 13 and 21 as tokens, SVG path data included: a lucide icon whose path holds one (`UserX`, `House`) fails it. Check new icons.
- **Nothing reads `window` or storage but `main.tsx`**; a component takes `useAppEnv()`, so the tests run the app on the simulator's network and clock.
- **A new element a person can use gets a `data-testid`** and a row in `e2e/TESTIDS.md`; `test/rules.test.ts` reads the source.
- **Lint** is basalt-ui's preset (`basalt-ui lint`); a waiver ends in `-- <why>`, and `.basalt/record.txt` is regenerated with `basalt-ui lint --stats`. The room's `h1` is the switcher's `Heading` (`BarTitle` on a phone); a sentence as a card title is `CardBand wrap`.

## Rules

- JavaScript gzip: entry at most 180 kB, before the name field 200 kB (no table), before the first seat 300 kB (`make size-room`, in `make build`, not `check-fast`; `scripts/budget.ts`). Report the entry number in the pull request. The route is a chunk of its own: a module the entry imports (a route's `beforeLoad`, `main.tsx`) must not import the shell's screens or the registry statically.
- Declare what the first seat does not draw with `deferred` (`src/shell/deferred.tsx`). A join-screen import from basalt-ui may need the `door` group (`vite.config.ts`). `index.html` redraws that screen's boxes by hand.
- Errors are captured once, by `main.tsx`'s global handlers and the router's `defaultOnCatch` (`src/features/errors`). Nothing else catches to log; a failure whose frames are all a browser extension's is dropped; `AppEnv.telemetry` never takes user input.
- Umami's tags come from `vite.config.ts` (unset, none). `src/shell/funnel.test.tsx` holds every `track` call to the registry: extend its markers when a new kind of user input reaches an event.
- `src/components/route-pending.tsx` (entry) imports nothing from basalt-ui.

## Proving a screen

A row that touches the interface adds each screen's state to `test/ui/cases.ts` (fixtures in `fixtures.ts`) and its screenshot cases to `SHOTS`, runs `make ui-shots STATES=<pattern>`, looks at the PNGs in `ui-shots/`, then runs `make ui-shots-update STATES=<pattern>` and commits the baselines. A change that can move any screen (the frame, tokens, a basalt-ui bump) runs `make ui-shots-update` whole. `make ui-test STATES=<pattern>` compares what you touched (`docs/development.md`, Interface tests). A new state joins CI's language sweep only through `PR_LANGUAGE_STATES`; nightly runs all. A change to the frame, the round dock or the table also passes `make e2e-polish` (`e2e/AGENTS.md`) at 360 by 640.

Design review of one state (`basalt-design-reviewer`): `cd apps/room && bunx --no-install vite build -c test/ui/vite.config.ts && bunx --no-install basalt-ui shot "/test/ui/?state=room--kick" --dist test/ui/dist --out ui-shots/design-review`. It writes `metrics.json` and `png/`.

## Tests

- A test file that renders calls `registerDom()` at the top (`@fpp/test-kit/dom`), then loads `test/harness.tsx` with a dynamic `import()`: react-dom decides what the page supports when it loads. Also `beforeAll(registerDom)` and `afterAll(unregisterDom)`.
- **One render test file per feature, beside its code**: `src/features/<name>/<name>.test.tsx`, the shell's in `src/shell`. A file over its limit (40 ms per test, 3 s at least; `scripts/unit-times.ts`) splits by part (`<name>-<part>.test.tsx`). 
- **A page has one toast queue, and the last mounted `ToastHost` takes it.** A test that reads toasts opens one app, seats the others with `joinGuest`, and runs the host's timers on Bun's fake ones (`src/features/presence/presence.test.tsx`).
- `openSeat(world, { features })` takes another registry (`test/sample-features`).
- Time moves with `world.advance(ms)`; no test sleeps. Type with `seat.type`, submit with `seat.submit`: happy-dom does not submit a form on a button's click. A sheet or palette renders outside the seat: query `document`.
