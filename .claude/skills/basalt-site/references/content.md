Recipes for a content site past the stock page types. Parts and props: `node_modules/basalt-ui/docs/astro.md`.

## Notes in plain `.md`

`siteMdxComponents(labels)` reaches only `.mdx`. Pass the same words to the integration and a note gets the copy button, heading anchors and table scroller of an MDX page:

```js
basaltAstro({ markdown: { copyLabel: 'Copy code', copiedLabel: 'Copied' } })
```

It works with Astro's `satteri` and `unified` Markdown processors, leaves `.mdx` alone and is off by default. Render the note in `Prose`; Shiki's colors follow `basaltShiki`.

## Cover cards

`<SitePostList layout="cards" />` draws each post's `image` over its words; give `light`, `dark`, `width` and `height`.

## Tags

A tag filter is one prerendered page per tag, never script: `getStaticPaths` over the collection's tags, a `SitePostList` on each, and `<SitePostList tagHref="/tags/{tag}" />` on the index so every tag links to its page.

## Projects and about

- **Projects**: a `projects` collection as `SitePostList` rows (the link is `href`, the status `meta`), `layout="cards"` when each has an `image`, or `SiteBento` features when the tiles are not links.
- **About**: one `.md` or `.mdx` page in `SiteArticle` with no `toc`; it centers at the reading measure.

## A landing page with its own look

Your sections sit inside `BLOCK_FRAME` from `basalt-ui/static`, so they line up with the header and the blocks. A title past 30 px is `text-hero` (52 px) or `text-masthead` (72 px), set from `@wide:` up with `text-display` below; lint accepts both and refuses a raw size.

## Feed, sitemap, share image

basalt writes none of them:

- **Sitemap**: `@astrojs/sitemap` in `integrations`, with `site` in `astro.config`.
- **Feed**: `@astrojs/rss` in `src/pages/rss.xml.ts`, `rss({ title, description, site, items })` over the same collections.
- **Share image**: `satori` and `@resvg/resvg-js` with a heading and a body face from `@fontsource/*` (woff, not woff2) in a prerendered `src/pages/og/[name].png.ts`; its URL is the `image` of `<SiteHead />`. The colors are `basalt-ui tokens:css --format json --out src/tokens.json` (`schemes.light.canvas`, `ink`, `brand`).
- **`@astrojs/mdx`** is yours to install: `init` does not.

## A diagram that follows the scheme

An `<img>` SVG reads none of the page's `--basalt-*` variables and ignores the scheme switch. Draw it inline in an `.astro` or `.mdx` file: `fill="var(--basalt-line)"` resolves there, and lint scans the file.
