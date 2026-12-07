# The landing page

`page.astro` and its parts here, rendered by `src/pages/index.astro` and by `src/pages/<locale>/[...index].astro` (contract `docs/v9/UX.md`, The marketing site and Languages). Every visible word is in `src/strings.landing.<locale>.ts`, English the source: a change to a fact changes all six files.

## How it is built

- **The tables are `@fpp/table` on frames the room's reducer played at build time** (`frames.ts`, scripts in `scripts.ts`), passed to the islands as props. Never call `playScript` in an island: it pulls Zod and the reducer into the browser.
- **The islands speak the room's catalogue.** apps/site may not import `@fpp/i18n`, so `catalogue.ts` reads `packages/i18n/locales/<feature>/<language>.po` at build time by message id (`MESSAGE_IDS`) and `icu.ts` formats them; a message the room renames fails the build and `catalogue.test.ts`. A word the catalogue lacks goes into the `strings.landing.<locale>.ts` files. The page's strings are not in the catalogue because the site ships no Lingui runtime and the page's text is structured (lists of claims, steps, questions).
- **No shift.** A table is drawn at a fixed design size (`stage.tsx`, `SIZES`) and fitted by the zoom steps of `stage.module.css`; the HTML holds the last, settled frame, still. An island never measures its box. `usePlayback` plays only in view and never with reduced motion.
- **The ways in** are HTML first and wired by `ways.client.ts` (not an island): the join field opens `/room/<slug>` with a link's fragment kept, "Back to …" reads `fpp:v9:recent` through `ways.ts` (the site may not import `@fpp/room-client`; `recent.fixture.json` is a value its `createLocalStore` writes, held by `packages/room-client/test/landing-recent.test.ts`). Each way counts one `landing_cta` with `location` and `way`, never a slug or a password.
- **Loading order:** the hero's frame, the ways in and the claims are HTML and CSS; the hero's island (`client:visible`, so at once) is the only one before a scroll; each tile's loads when it scrolls into view. A new chunk name fails `test/scripts.site.test.ts` until `test/script-allowlist.ts` lists it.

## Checks

- `test/landing.site.test.ts` (`make site`): every heading, claim, tile sentence, step and answer is text in the HTML.
- `e2e/site/landing.e2e.ts` (`make site-browser`): scripts at first paint and on scroll, JavaScript off, reduced motion, the join field, Back to, `landing_cta`.
- `make lab-site` (CI's `site` job): Lighthouse CI over the beta build, the landing page mobile and desktop, three runs each; the median holds LCP at most 2.0 s, CLS at most 0.1 and TBT at most 200 ms, and a figure over its limit names the largest paint or the shifting element (`docs/v9/evidence/budgets.md`).
- The table's weight is `packages/table`'s: a page that passes no `messages.result` fetches no basalt-ui table or chart code, about 180 kB gzip for all islands. Lighter is that package's work, not a copy here.
