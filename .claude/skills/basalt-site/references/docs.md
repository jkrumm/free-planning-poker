# Docs

A docs page is a guide with sidebar groups: `SiteArticle` on the site layout, so it shares the header, frame, footer and code blocks of every page. Parts and props: `node_modules/basalt-ui/docs/astro.md`, section Docs.

1. `src/content.config.ts`: a `docs` collection, `loader: glob({ pattern: '**/*.mdx', base: './src/docs' })`, schema `title`, `description`, `group` (string) and `order` (number).
2. `src/pages/docs/[...slug].astro`: `getStaticPaths` sorts the collection by `order` (`getCollection` promises no order), maps each entry to `pages` as its `data` plus an `href` of `/docs/<id>/`, and passes `entry` and `pages` as props.
3. In the same file: `siteDocsNav(pages, href)` gives `groups` for `SiteNav` and `prev`, `next` for `SitePager`; `render(entry)` gives the body and `headings`, mapped to `toc` as `{ id: slug, label: text, level: depth }`; `siteMdxComponents({ copyLabel, copiedLabel })` gives `components`.
4. Markup: `<SiteArticle title description toc tocLabel navLabel="Docs">` holding `<SiteNav slot="nav" groups>`, `<Content components>` and `<SitePager slot="footer" label="Pages" prevLabel="Previous" nextLabel="Next" prev next>`.
5. `src/pages/docs/index.astro`: `Astro.redirect()` to the first page, the lowest `order`.
6. Search is extra: `basaltSearch()` and `SiteSearch.astro`, section Search of the same docs.
