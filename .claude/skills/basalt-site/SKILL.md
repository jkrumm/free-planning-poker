---
name: basalt-site
description: Build a content site on Astro with basalt-ui: set it up with `init --profile site`, pick the page type (landing, guide or article, docs on Starlight), add an island only where a part needs one, and verify a static page ships no script.
when_to_use: User is adding basalt-ui to an Astro site, writing a landing page, guide, article, blog post or docs page, putting a chart, table, dialog or other interactive part on a content page, wiring Starlight, or a site build fails naming a part outside an island.
---

Procedure only. The law is the `basalt-site` and `basalt-tokens` rules; every part and prop is in `node_modules/basalt-ui/docs/astro.md` and `node_modules/basalt-ui/docs/<name>.md`.

## Set up

1. `bun add basalt-ui`, then `./node_modules/.bin/basalt-ui init --profile site --root src` from the local bin, never `bunx`. `init` installs the peers, wires a stock `astro.config.*`, writes the layout, moves the stock `index.astro` onto it and adds `astro check` to `check`. A printed to-do is a hand edit.
2. Set `site` in `astro.config.*` to the deployed URL: without it `<SiteHead />` writes no canonical URL.
3. Run `basalt-ui doctor`, fix every finding, then `bun run check`.

## Pick the page type

- **Landing**: `SiteHeader`, `SiteHero`, `SiteBento`, `SiteComparison`, `SiteQuestionList`, `SiteCallToAction`, `SiteFooter`.
- **Guide**: an MDX file in a `guides` collection and one `[...slug].astro`: `SiteArticle`, `SiteNav` as its `nav`, `siteMdxComponents(labels)`, `SitePager` from the collection order.
- **Article, blog post**: a `posts` collection in `SiteArticle`; the list is `SitePostList`. **Changelog**: `SiteChangelog` over release rows.
- **Docs with a sidebar and search**: Starlight through `basalt-ui/starlight.css` (`docs/astro.md`, section Starlight).
- **A table or chart inside MDX**: the tags `basalt-ui/astro/mdx/DataTable.astro` and `Chart.astro`; they choose their directive by `load` and take `locale`.
- **Charts on a page**: `Sparkline`, `StatCard`, `BarList` take no directive. A chart kind takes `client:only="react"`, as it measures its box: one island per page.

Keep every label in one file of the site's words (`src/lib/site.ts`) and pass it as props. Pass a node to a part as a named slot (`<Fragment slot="meta">`), never as JSX inside an object prop: the build fails on that. Notes, tags, projects, about, own landing, feed, share image: `references/content.md`.

## Add an island

1. Look up the part's `interaction` in `ASTRO_PARTS` from `basalt-ui/astro` (the same table drives the build check):
   - `none`: render it in the `.astro` page with no directive.
   - `enhance`: the static picture works; add `client:visible` (`client:idle` above the fold) only when the behavior is wanted.
   - `required`: it is dead without JavaScript.
2. A `required` part, or any part with state, goes in an island: the smallest React component holding the state, in `src/islands/<Name>.tsx`, placed as `<Name client:visible />` (the ladder is in the rule).
3. A build that stops with `basalt-ui: N part(s) that need JavaScript render outside an island` lists each part and its page: move the part into an island as above. Never remove the check.

## The head

The `init` layout holds `<BasaltFonts />` and `<SiteHead />`; set `dir="rtl"` there if right-to-left. Pages pass `title` and `description`; a translation also `lang` and `alternates` (hreflang). A page's own head tags (favicon, analytics) go in `<Fragment slot="head">`. `<SiteHead />` (`basalt-ui/astro/SiteHead.astro`) writes the canonical URL (from `site` in `astro.config`), Open Graph, the Twitter card and, with `type="article"`, the article's JSON-LD. Fenced code takes `markdown.shikiConfig: basaltShiki` (`docs/astro.md`, Code colors).

## Verify

1. `bun run check` passes: lint, `astro check` (a wrong prop fails here) and `astro build`, which runs the island check.
2. A page with no island ships no module script: `grep -c 'type="module"' dist/<page>/index.html` prints 0.
3. `basalt-ui doctor` is clean and `basalt-ui lint --changed` finds nothing.
