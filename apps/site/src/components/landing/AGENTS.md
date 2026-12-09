# The landing page

`page.astro` and its parts here, rendered by `src/pages/index.astro` and by `src/pages/<locale>/[...index].astro` (contract `docs/v9/UX.md`, The marketing site and Languages). Every visible word is in `src/strings.landing.<locale>.ts`, English the source: a change to a fact changes all six files.

## How it is built

- **The tables are `@fpp/table` on frames the room's reducer played at build time** (`frames.ts`, scripts in `scripts.ts`), passed to the islands as props. Never call `playScript` in an island: it pulls Zod and the reducer into the browser. The hero's two rounds travel packed (`play.ts`): each topic and round state once, a moment as indexes into them; `frames.ts` fails the build when a packed moment does not give back the frame it came from.
- **The islands speak the room's catalogue.** apps/site may not import `@fpp/i18n`, so `catalogue.ts` reads `packages/i18n/locales/<feature>/<language>.po` at build time by message id (`MESSAGE_IDS`) and `icu.ts` formats them; a message the room renames fails the build and `catalogue.test.ts`. A word the catalogue lacks goes into the `strings.landing.<locale>.ts` files.
- **No shift.** A table is drawn at a fixed design size (`HERO_SIZES` in `hero-island.tsx`, `STILL_SIZE` in `still.tsx`) and fitted by the zoom steps of its CSS module; the HTML holds a settled frame. An island never measures its box.
- **The hero** (`hero-island.tsx`) is mounted twice, wide and tall; a container query on the page shows one, and `client:visible` loads only the one shown. The visitor plays it: a round that splits, a vote again, a round that agrees. With reduced motion every change shows its end state.
- **The walkthrough** is three tables beside three steps. Its pin and crossfade are CSS scroll-driven animation (`landing.module.css`, under `@supports (animation-timeline: view())`, `prefers-reduced-motion: no-preference` and a 64 rem container); without them each step stands beside its own table. Each table and the closing one is a `ScrollTable` (`scroll-island.tsx`): the HTML holds the step's frame, and once its step's title crosses the middle of the screen the island plays the step's change with the table's motion, once, never with reduced motion.
- **The ways in** are HTML first and wired by `ways.client.ts` (not an island): the join field opens `/room/<slug>` with a link's fragment kept, "Back to …" reads `fpp:v9:recent` through `ways.ts` (the site may not import `@fpp/room-client`; `recent.fixture.json` is a value its `createLocalStore` writes, held by `packages/room-client/test/landing-recent.test.ts`). Each way counts one `landing_cta` with `location` and `way`, never a slug or a password.
- **A link to a documentation page** stands only in a build that shows the page (`visibleEntry`): the fixture builds hold other docs.
- **Loading order:** the headline, the ways in and every section are HTML and CSS; the hero's island is the only one before a scroll; each walkthrough table's loads when it scrolls into view. A new chunk name fails `test/scripts.site.test.ts` until `test/script-allowlist.ts` lists it.

## Checks

- `test/landing.site.test.ts` (`make site`): every heading, step, fact and answer is text in the HTML; the numbers come from `LIMITS`; the hero stands at the visitor's turn.
- `test/budget.site.test.ts` (`make site`): at most 12 kB gzip outside islands. The landing page is the heaviest page; the fixture builds' Chinese page is the closest to the limit, so a new block is paid for with words or markup elsewhere.
- `e2e/site/landing.e2e.ts` (`make site-browser`): scripts at first paint and on scroll, JavaScript off, the hero's two rounds, the pin, reduced motion, the join field, Back to, `landing_cta`.
- `make lab-site` (CI's `site` job): Lighthouse CI over the beta build, the landing page mobile and desktop, three runs each; the median holds LCP at most 2.0 s, CLS at most 0.1 and TBT at most 200 ms (`docs/v9/evidence/budgets.md`).
- The table's weight is `packages/table`'s: a page that passes no `messages.result` fetches no basalt-ui table or chart code. Lighter is that package's work, not a copy here.
