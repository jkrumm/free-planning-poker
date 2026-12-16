# Testing: the kit rules

`basalt-ui/testing` is for tests and preloads, never an app bundle. See `node_modules/basalt-ui/docs/testing.md` for the kit.

## Two lanes

| Lane  | Runs                                                   | Asserts                                              | Its exports                                                                |
| ----- | ------------------------------------------------------ | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| Parts | `bun test` or `vitest` with a DOM (happy-dom or jsdom) | structure, roles, state, commit counts               | `installDomShims`, `settled`, `SLOTS`, `expectCatalog`                     |
| Pages | plain Playwright against the built app                 | geometry, contrast, focus, overflow, the shell frame | `quality` (needs the `@axe-core/playwright` peer), `expectShellInvariants` |

- Named-state screenshots, cut labels, pseudo-locale: "Interface tests" in `node_modules/basalt-ui/docs/testing.md`.

- Parts lane setup: a preload (`bunfig.toml` `[test] preload` under `bun test`, `setupFiles` under `vitest`) that calls `installDomShims()` before any test imports a component. Bun registers the DOM first (`GlobalRegistrator.register()` from `@happy-dom/global-registrator` for happy-dom); vitest takes `environment: 'jsdom'` and, for an import that reaches a CSS module (`basalt-ui/page`), `css: false` with `server.deps.inline: [/basalt-ui/]`: the Vitest section of `node_modules/basalt-ui/docs/testing.md`.
- A gated app's `/` is a lock or sign-in screen with no shell: its pages lane answers the session call with `page.route` ([gate](gate.md#the-pages-lane)).
- Pages lane setup: `init --profile app` seeds it and prints the install line. It is `vite build`, `vite preview` as Playwright's `webServer`, and one spec over your route list: [quality](node_modules/basalt-ui/docs/quality.md) per route and scheme, [expectShellInvariants](node_modules/basalt-ui/docs/expect-shell-invariants.md) once per rail state.
- The default parts lane cannot transform Lingui macros (`@lingui/react/macro`) in localised components. Test them in the pages lane against the Vite-built app, mocking API responses as needed; parts tests still work without macros or with an app's own Bun macro and catalogue transforms.

## Setup

- Pass the router and query client to `await settled({ router, queryClient })` when present; otherwise it waits for the Base UI mount tick alone.
- Select parts with `SLOTS` (`data-slot`), never by class.

## Rules

- A popup needs `findBy*`: Dialog, Popover, Select, Menu and Tooltip mount later. Press, `await screen.findByRole(...)`, then `await settled()`.
- Press with the whole sequence. Base UI opens a Menu on pointer down and a Dialog on click: fire `pointerDown`, `mouseDown`, `pointerUp`, `mouseUp`, `click` on the trigger.
- A Tooltip needs `delay={0}` in a test, or the hover waits 600 ms.
- `Select.Value` shows the raw value unless `items` is passed. The `options` form passes them; the parts form must.
- An open modal hides the page (`aria-hidden`); find outside it with `{ hidden: true }`.
- Geometry is a browser assertion: DOM runners have zero rects. Test overflow, placement, focus-not-obscured and print in a real browser.
- ScrollArea, Slider and virtual lists are not testable in a DOM runner. Test the state they feed and check the rest in the browser.
- One route module that throws at load (a module-scope `defineControls`, `c.codec` or column list with a bad id) blanks the whole built app, not only its route, so every route's cell fails with an empty page. Read the console of the first failing route, fix that module, and only then read the other failures.
- Under `bun test` or without vitest `globals`, Testing Library's auto-cleanup does not run. Unmount in `afterEach`.

## Counting commits

A render-count regression is a test, not a stopwatch. Wrap the subtree in `<Profiler id onRender>`, count the calls while an event runs under `act`, and assert a whole-number ceiling. Drive a ticking source from a fake clock and write the cache with `queryClient.setQueryData`, so the count is the same on every run. Bars per route and the compiler check: `performance.md`.
