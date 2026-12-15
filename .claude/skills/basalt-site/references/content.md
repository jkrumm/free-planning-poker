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

## Sitemap, feed, share image

basalt writes no feed:

- **Sitemap**: `@astrojs/sitemap` in `integrations`, with `site` in `astro.config`. `basaltAstro()` then writes `/sitemap.xml`; `doctor` fails a site without `site`, the package or `crawl`.
- **Feed**: `@astrojs/rss` in `src/pages/rss.xml.ts`, `rss({ title, description, site, items })` over the same collections.
- **Share image**: `basaltAstro({ shareImages: true })` with `satori` and `@resvg/resvg-js` installed; `<SiteHead />` names the file. It needs `site`; options in `docs/astro.md`.
- **`@astrojs/mdx`** is yours to install: `init` does not.

## A diagram that follows the scheme

An `<img>` SVG reads none of the page's `--basalt-*` variables and ignores the scheme switch. Draw it inline in an `.astro` or `.mdx` file: `fill="var(--basalt-line)"` resolves there, and lint scans the file.
