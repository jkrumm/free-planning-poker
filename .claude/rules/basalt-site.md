---
source: basalt-ui
description: Content pages on Astro — static parts, an island only where a part needs one, every word a prop.
paths:
  - 'apps/site/src/**'
---

# Basalt Site

A content page is static HTML from `basalt-ui/static`, and JavaScript is an island you chose; each bullet names what holds it.

## Wiring

- One integration wires the site: `integrations: [react(), basaltAstro({ crawl: {} }), sitemap()]` with `site` set. Never add `@tailwindcss/vite`, `basalt-ui/static.css` or an `@source` line for a basalt subpath by hand: `basaltAstro()` writes `.basalt/sources.css` from the basalt-ui subpaths the site's own imports and those of the workspace libraries it depends on reach. [type:BasaltAstroOptions]
- `<BasaltFonts />` sits in the layout head. A site with its own faces passes `fonts: false` and sets them in the `fonts` key of the series file (`sans`, `head`, `mono`); a script beyond Latin names its `subsets`. [type:BasaltAstroOptions]

## Islands

- A part that needs JavaScript to open (a dialog, sheet, menu, popover, tooltip, select, combobox or picker) renders only inside an island with a `client:*` directive; `basaltAstro()` fails the build naming the part and the page when one sits outside. [build:island-directive]
- A part's `interaction` and best directive are data in `ASTRO_PARTS` from `basalt-ui/astro`: `none` takes no directive, `enhance` works static and gains behavior from one, `required` needs one. [type:AstroPart]

## Words and layout

- A heading in a words module names the thing in at most 6 words, with no period or second clause; no string has a "Not X. Y." turn, an "at your fingertips" metaphor or a filler word such as "seamless". [lint:site-copy]
- A label is sentence case, `text-sm font-medium text-muted-foreground`; never an eyebrow, capitals with widened tracking, above a heading. [lint:no-eyebrow]
- Every visible word and accessible name is a prop the page passes from the site's own words; a part never brings its copy, and the MDX parts take theirs through `siteMdxComponents(labels)`. [type:SiteMdxLabels] [type:SiteHeaderProps]
- Key layout on the container (`@narrow:`, `@regular:`, `@wide:`), never on a viewport prefix such as `md:`. [lint:viewport-keyed]
- A figure or date goes through `createFormat({ locale })`; never `Intl`, `toFixed` or `toLocaleString`. [lint:format-home]
- Write logical properties (`ms-*`, `pe-*`, `start-*`), never physical ones (`ml-*`, `right-*`), so a page with `dir="rtl"` mirrors. [lint:logical-properties]

not guarded:

- Posture follows the page kind. A guide, article, docs or legal page keeps restraint. A page whose job is to persuade (landing, product, feature, campaign) takes full commitment, inside the tokens, the budgets, contrast, both color schemes and reduced motion; its recipe is the `basalt-landing` skill's. A page type is a recipe in the `basalt-site` skill: a guide or article in `SiteArticle`, docs in `SiteArticle` with `siteDocsNav`.
- The hydration ladder: `client:visible` below the fold, `client:idle` above it, `client:load` only for a first tap, `client:only="react"` only for a part that measures its box, with a fallback of its height. `client:interaction` for a server-rendered picture a visitor may reach for: it hydrates on the first pointer, focus or touch.
- One `BasaltProvider` per island, never around a page; parts that share state live in one island.
- Keep Astro's own `prefetch` option off while a page must ship no module script; link prefetch is `basaltAstro({ speculation })`.
- The layout sets `lang` and `dir` on `<html>`; each page passes its title and description to `<SiteHead />`, which writes them with the canonical URL (none without `site` in `astro.config`), Open Graph, the Twitter card, the `icons` links, theme color, JSON-LD and the Dark Reader lock; an analytics tag goes in its slot.
