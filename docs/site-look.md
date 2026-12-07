# The site's look

How `apps/site` takes basalt-ui's `site` profile (row v9-site-look). Read from `apps/site/AGENTS.md` before changing the layout, the header or footer, the tokens or the theme.

## The look

`src/layouts/base.astro` is the one layout: basalt-ui's `SiteHeader`, `SiteFooter`, `ThemeSwitch` and `Prose` around every page (the landing page passes `landing` and is built from basalt-ui's landing blocks, which bring their own width and measure, so it gets no `Prose` and no box), the head written by hand (the social, schema and robots tags), `BasaltFonts` for the faces. `src/lib/chrome.ts` builds the header's links and the footer's columns; the blog, docs and comparison links appear only while the build shows one (`shownSections`). `donationUrl` in `src/lib/site.ts` is the footer's donation link, empty hides it. `astro.config.ts` takes `basaltAstro()` after `react()` and its Markdown option, which gives every collection page anchored headings, scrolling tables and a copy button on code. Tokens: `src/tokens.css`, `src/basalt.tokens.css` and `src/tokens.json` (the social image's colours) are `basalt-ui` output; regenerate with `sync`, never by hand.

## Theme and the room

The site and the room share one origin, so one stored choice: basalt's key `basalt:scheme` (`light`, `dark` or `auto`), which `ThemeSwitch` and the room's `setScheme` both write. The room's `fpp:v9:prefs.theme` (`system`, `light`, `dark`) cannot be read by the profile: its boot script reads one raw key, no JSON field and no `system` spelling, and `basaltAstro()` takes no scheme options. The room row mirrors the prefs value into `setScheme` on load (`system` is `auto`); until then a choice made on the site shows in the room only through `basalt:scheme`.

## Scripts

basalt-ui puts two inline scripts in the head of every page: the theme boot (`themeScript()`, about 0.5 kB gzip) and `siteScript()` (the theme switch, the copy button of a code block, the header menu's keys and hover; about 1 kB gzip). Both are on `test/script-allowlist.ts` with their reason. `test/script-budget.ts` sums the executable scripts of each built page outside islands, and `test/budget.site.test.ts` holds the sum to 12 kB gzip; `test/script-budget.test.ts` proves a planted 13 kB script fails it.

## Upstream

What the profile lacked is filed in basalt-ui: `basaltShiki`'s type (issue_4470, a cast in `astro.config.ts`), the manifest profile and typescript that `init` replaced (issue_4413).

## Left out of v1's pages on purpose

The room form and screenshots of `/`, the Todoist board of `/roadmap`, the footer's release tag, the icon and manifest links.
