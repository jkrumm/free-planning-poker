# Testing: the kit rules

`basalt-ui/testing` is for test files and test preloads, never an app bundle. Its exports are `installDomShims()`, `settled(options?)`, `SLOTS`, `expectCatalog(catalog)`, `quality` and `expectShellInvariants(page, options?)`; the full table is in `node_modules/basalt-ui/docs/testing.md`.

## Two lanes

| Lane  | Runs                                       | Asserts                                              | Its exports                                                                |
| ----- | ------------------------------------------ | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| Parts | `bun test` with a DOM (happy-dom or jsdom) | structure, roles, state, commit counts               | `installDomShims`, `settled`, `SLOTS`, `expectCatalog`                     |
| Pages | plain Playwright against the built app     | geometry, contrast, focus, overflow, the shell frame | `quality` (needs the `@axe-core/playwright` peer), `expectShellInvariants` |

- Parts lane setup: a preload named in `bunfig.toml` (`[test] preload`) that registers the DOM (`GlobalRegistrator.register()` from `@happy-dom/global-registrator` for happy-dom), then calls `installDomShims()`, before any test imports a component.
- Pages lane setup: `init --profile app` seeds it and prints the install line. It is `vite build`, `vite preview` as Playwright's `webServer`, and one spec over your route list: [quality](node_modules/basalt-ui/docs/quality.md) per route and scheme, [expectShellInvariants](node_modules/basalt-ui/docs/expect-shell-invariants.md) once per rail state.

## Setup

- Call `installDomShims()` once from the test preload, before the first render. It adds `ResizeObserver`, `IntersectionObserver`, `matchMedia`, `scrollTo` and `PointerEvent` where jsdom or happy-dom lack them.
- Pass the router and the query client when the test has them: `await settled({ router, queryClient })`. With no options it is the Base UI mount tick alone.
- Select parts with `SLOTS` (`data-slot`), never by class.

## Rules

- A popup needs `findBy*`. Dialog, Popover, Select, Menu and Tooltip mount on a later frame: press, `await screen.findByRole(...)`, then `await settled()` before you assert on anything else.
- Press with the whole sequence. Base UI opens a Menu on pointer down and a Dialog on click: fire `pointerDown`, `mouseDown`, `pointerUp`, `mouseUp`, `click` on the trigger.
- A Tooltip needs `delay={0}` in a test, or the hover waits 600 ms.
- `Select.Value` shows the raw value unless `items` is passed. The `options` form passes them; the parts form must.
- An open modal hides the rest of the page (`aria-hidden`). Find anything outside it with `{ hidden: true }`.
- Geometry is a browser assertion. jsdom and happy-dom lay nothing out: every rect is zero. Overflow, placement, focus-not-obscured and print belong to a real-browser run; a DOM test asserts structure, roles and state.
- ScrollArea, Slider and virtual lists are not testable in a DOM runner. Test the state they feed and check the rest in the browser.
- One route module that throws at load (a module-scope `defineControls`, `c.codec` or column list with a bad id) blanks the whole built app, not only its route, so every route's cell fails with an empty page. Read the console of the first failing route, fix that module, and only then read the other failures.
- Under `bun test`, Testing Library's auto-cleanup does not run. Unmount in `afterEach`.

## Counting commits

A render-count regression is a test, not a stopwatch. Wrap the subtree in `<Profiler id onRender>`, count the calls while an event runs under `act`, and assert a whole-number ceiling. Drive a ticking source from a fake clock and write the cache with `queryClient.setQueryData`, so the count is the same on every run. Bars per route and the compiler check: `performance.md`.
