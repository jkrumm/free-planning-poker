# The site's look

How `apps/site` takes basalt-ui's `site` profile (row v9-site-look). Read from `apps/site/AGENTS.md` before changing the layout, the header or footer, the tokens or the theme.

## The look

`src/layouts/base.astro` is the one layout: basalt-ui's `SiteHeader`, `SiteFooter`, `ThemeSwitch` and `Prose` around every page but two kinds, which get no `Prose` and no box because their parts bring their own width and measure: the landing page (`landing`, basalt-ui's landing blocks) and the guide, every entry, the index pages and the analytics dashboard (`article`: `SiteArticle` through `components/article-frame.astro`, the cards of `components/index-frame.astro`, or `pages/analytics.astro`), the head through basalt-ui's `SiteHead` (title, canonical, hreflang, the social tags, the icon and manifest links, the theme colour of each scheme and the Dark Reader lock; the files are in `public/`) beside the site's own robots and schema tags, `BasaltFonts` for the faces. `src/lib/chrome.ts` builds the header's links and the footer's columns; the blog, docs and comparison links appear only while the build shows one (`shownSections`). `donationUrl` in `src/lib/site.ts` is the footer's donation link, empty hides it. The header's actions are one wrapping row (start, search, theme switch): in the phone menu the three do not fit one line, and with the search the bar holds them inline from 64 rem (the landing pages have no search and keep 50 rem). A page in more than one language adds the language menu as the last header item (its label the language's code: the names do not fit the bar); it holds its items inline from 64 rem, the landing pages too, and from 64 to 74 rem the brand is the mark alone. `astro.config.ts` takes `basaltAstro()` after `react()` and its Markdown option, which gives every collection page anchored headings, scrolling tables and a copy button on code. Tokens: `src/tokens.css`, `src/basalt.tokens.css` and `src/tokens.json` (the social image's colours) are `basalt-ui` output; regenerate with `sync`, never by hand.

The mark is version 1's white poker chip (the path of `origin/v1:apps/web/src/styles/global.css:312`) on a `#1a1b1e` tile, `public/favicon.svg`; the header and the footer show that file beside the site's name, and `favicon.ico` and the PNG icons are renders of it (`imgcli icon --from`).

## Theme and the room

The site and the room share one origin, so one stored choice: basalt's key `basalt:scheme` (`light`, `dark` or `auto`), which `ThemeSwitch` and the room's `setScheme` both write. The room's `fpp:v9:prefs.theme` (`system`, `light`, `dark`) cannot be read by the profile: its boot script reads one raw key, no JSON field and no `system` spelling, and `basaltAstro()` takes no scheme options. The room row mirrors the prefs value into `setScheme` on load (`system` is `auto`); until then a choice made on the site shows in the room only through `basalt:scheme`.

## Scripts

basalt-ui puts two inline scripts in the head of every page: the theme boot (`themeScript()`, about 0.5 kB gzip) and `siteScript()` (the theme switch, the copy button of a code block, the header menu's keys and hover; about 1 kB gzip). Both are on `test/script-allowlist.ts` with their reason. `make size-site` (size-limit) holds the JavaScript of each built page outside islands to 12 kB gzip; what counts is `scripts/page-scripts.ts` (`docs/v9/evidence/budgets.md`).

## Upstream

What the profile lacked is filed in basalt-ui: the manifest profile and typescript that `init` replaced (issue_4413), and the page canvas the profile leaves unpainted (issue_6432): `base.astro` puts `bg-background text-foreground` on `<body>`, so every page shows `--basalt-canvas` behind its content in both schemes, never the browser's own black or white (`color-scheme` is on `:root` from the token sheet).

## Left out of v1's pages on purpose

The room form and screenshots of `/`, the Todoist board of `/roadmap`, the footer's release tag.
