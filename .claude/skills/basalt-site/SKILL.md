---
name: basalt-site
description: Build a content site on Astro with basalt-ui: set it up with `init --profile site`, pick the page type (landing, guide or article, docs), add an island only where a part needs one, and verify a static page ships no script.
when_to_use: Any edit to an .astro, .tsx or .css file under a basalt-ui site root, fixes included; also when adding basalt-ui to an Astro site, or a build names a part outside an island. Not for other sites or reports (/dataviz).
---

Procedure only. The law is the `basalt-site` and `basalt-tokens` rules; parts and props are in `node_modules/basalt-ui/docs/<name>.md`.

## Set up

1. `bun add basalt-ui`, then `./node_modules/.bin/basalt-ui init --profile site --root src` from the local bin, never `bunx`. `init` installs the peers, wires `astro.config.*`, writes the layout, moves `index.astro` onto it and adds `astro check` to `check`. A printed to-do is a hand edit.
2. Config: `integrations: [react(), basaltAstro({ crawl: {} }), sitemap()]`, `site` (deployed URL).
3. Run `basalt-ui doctor`, fix every finding, then `bun run check`.

## Pick the page type

- **Landing, product or campaign page**: the `basalt-landing` skill.
- **Guide**: an MDX file in a `guides` collection and one `[...slug].astro`: `SiteArticle`, `SiteNav` as its `nav`, `siteMdxComponents(labels)`, `SitePager` from the collection order.
- **Article, blog post**: a `posts` collection in `SiteArticle`; the list is `SitePostList`; before writing one, read `references/article.md`. **Changelog**: `SiteChangelog` over release rows.
- **Docs**: `SiteArticle` over a `docs` collection with `siteDocsNav`: `references/docs.md`.
- **A table or chart inside MDX**: the tags `basalt-ui/astro/mdx/DataTable.astro` and `Chart.astro`; they choose their directive by `load` and take `locale`. A table only scanned is `SiteDataTable` ([site-data-table](node_modules/basalt-ui/docs/site-data-table.md)), not a hand-built `<table>`.
- **Charts on a page**: `Sparkline`, `StatCard`, `BarList` take no directive. A chart kind takes `client:only="react"` (cartesian: or `client:visible` + `initialSize` at a known size, else blank until hydrated): one island per page.

Keep every label in `src/lib/site.ts` and pass it as props. Pass a node to a part as a named slot (`<Fragment slot="meta">`), never as JSX inside an object prop: the build fails on that. Notes, tags, projects, about, feed, share image: `references/content.md`.

## Add an island

1. Look up the part's `interaction` and `best` in `ASTRO_PARTS` from `basalt-ui/astro`; a `best` of `visible` takes `client:visible` (`client:idle` above the fold, the ladder is in the rule), and a `best` of `static` takes no directive:
   - `none`: render it in the `.astro` page with no directive.
   - `enhance`: the static picture works; add `client:visible` (`client:idle` above the fold) only when the behavior is wanted.
   - `required`: it is dead without JavaScript.
2. A `required` part, or any part with state, goes in an island: the smallest React component holding the state, in `src/islands/<Name>.tsx`, placed as `<Name client:visible />` (`client:idle` above the fold).
3. A build that stops with `basalt-ui: N part(s) that need JavaScript render outside an island` lists each part and its page: move the part into an island as above. Never remove the check.
4. A class from the page's own stylesheet inside an island fails `shadcn/no-unknown-classes`, which reads no page CSS. List its prefix under `classPrefixes` in `.basalt/manifest.json` (`hand-` lets `hand-beam` through) and run `basalt-ui sync`, or write Tailwind utilities. A directory that draws its own surface, with raw grid tracks or hand-placed marks, goes under `bespoke`; never a waiver per line.

## The head

The `init` layout holds `<BasaltFonts />` and `<SiteHead />`; set `dir="rtl"` there if right-to-left. Pages pass `title` and `description`; a translation also `lang` and `alternates` (hreflang). Own head tags (analytics) go in `<Fragment slot="head">`. `<SiteHead />` writes the canonical URL (from `site`), Open Graph, the Twitter card, `icons`, theme color, JSON-LD (article, `breadcrumbs`, `site`). Fenced code takes `markdown.shikiConfig: basaltShiki` (`docs/astro.md`, Code colors).

## Verify

1. `bun run check` passes: lint, `astro check` (a wrong prop fails here) and `astro build`, which runs the island check.
2. A page with no island ships no module script: `grep -c 'type="module"' dist/<page>/index.html` prints 0.
3. `basalt-ui doctor` is clean and `basalt-ui lint --changed` finds nothing.
4. The open marks for the page (`factory mark list --repo <project>`) are answered: each clear detail inside the look that exists with `factory mark reply`; a new page, screen or direction deferred, "for the next sitting".
