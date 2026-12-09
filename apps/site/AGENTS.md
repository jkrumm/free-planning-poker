# apps/site

The marketing site: Astro 7.4, static output, on basalt-ui's `site` profile (`.basalt/manifest.json` root `apps/site/src`). Contract: `docs/v9/ARCHITECTURE.md` (Topology, Stack), `docs/v9/UX.md` (The marketing site, Languages), `docs/v9/research/r25-astro7-i18n.md`. It runs on the beta host as a Worker with static assets and no Worker code, deployed through Alchemy (`infra/alchemy.run.ts`) by `deploy-site.yml`, with a preview per pull request (`docs/shipping.md`, Site).

## Commands

- `make site` builds four outputs and runs `bun test apps/site` over them, about 15 s: `dist/production`, `dist/beta`, and the same two from `test/fixtures/content` (`dist/fixture-production`, `dist/fixture-beta`), which exist to test the draft rule.
- Astro runs on Bun: the CI job installs no Node. Tests named `*.site.test.ts` read `dist` and run in `make site` only; the other `*.test.ts` run in `make check-fast`.
- `No files found` warnings from the glob loader are expected while a collection has no content.
- Never start `astro dev`; prove a change with the built output and its tests.

## The draft rule

`FPP_SITE_TARGET` is the build-time variable of the target: `beta` or anything else, which is production. `FPP_SITE_CONTENT` (content root) and `FPP_SITE_OUT` (output directory) exist for the fixture builds of `make site` only; never set them in a deploy. `src/lib/entries.ts` (`sectionEntries`) is the only reader of the collections, and it drops drafts in production through `visibleEntries`. Read content through it and a draft gets no route and no index entry; on beta a draft is built with a draft line and `robots: noindex`. A section with nothing to show in a build gets no index page. A new list (`llms.txt`, a feed) reads through `sectionEntries` too. The sitemap is configured when the build starts, before `astro:content` exists, so `src/lib/content-index.ts` reads the same files and `src/lib/sitemap.ts` drops drafts through the same `visibleEntries`. `test/drafts.site.test.ts` fails if a draft's name appears in any production file.

## Facts about this setup

- **URLs.** `trailingSlash: 'never'` with `build.format: 'file'` writes `guide.html`, which Workers static assets serve at `/guide` with no redirect; a directory per page would redirect to `/guide/`. So a translated landing page is `de.html`, served at `/de` with no slash (`/de/` redirects there), and `/de` is what canonical, hreflang and the sitemap name.
- **Canonical** is built from `site: https://free-planning-poker.com`, in every build, beta included (`src/lib/canonical.ts`).
- **`compressHTML: true`**: Astro 7's default `jsx` removes white space between text and an inline element (`a<b>b</b>`); `test/whitespace.site.test.ts` fails on it.
- **Astro 7**: Vite 8, Sätteri as the Markdown pipeline with no remark or rehype plugin (one needs `@astrojs/markdown-remark` with `unified()`; prefer none), collections only as the Content Layer in `src/content.config.ts`, `src/fetch.ts` reserved (unused).
- **Languages.** `astro.config.ts` sets both routing flags to false and no `i18n.fallback`: a fallback would build a thin duplicate page in every language. A translated page is added whole, as `src/pages/<locale>/...`, by its own row; nothing redirects by browser language. The landing page's versions and their draft flags are `src/data/landing-languages.ts`: a language is published by setting `draft: false` there, and only then does production build it and any hreflang, sitemap alternate or language link name it (`src/lib/landing.ts`). `FPP_SITE_PUBLISH` publishes locales in the fixture build of `make site` only; never set it in a deploy. `test/i18n.site.test.ts` holds this.
- **Zero JavaScript.** `test/scripts.site.test.ts` fails on any executable script, inline handler or emitted `.js` in any output unless `test/script-allowlist.ts` lists it with a reason. It lists basalt-ui's two inline head scripts (theme boot, header and switch; on every page, 1.5 kB gzip together), the contact form's script and Umami's two tags, which `base.astro` renders when `FPP_UMAMI_WEBSITE_ID` is set (fixture builds set it, and `deploy-site.yml` sets it for the build it uploads); an inline script matches by its text. The row that adds a script adds its entry.
- **Links and budgets.** Every internal link and anchor must resolve (`/room*`, `/_room/*`, `/api/*` belong to other apps); a page's HTML is at most 12 kB gzip outside islands (`test/budget.site.test.ts`), and so is its JavaScript outside islands (`make size-site`, size-limit, run by `make site`; what counts: `scripts/page-scripts.ts`). `make lab-site` holds LCP, CLS and TBT (`docs/v9/evidence/budgets.md`).
- **`/roadmap`.** Reads the repository `CHANGELOG.md` (built by `changie merge`, `docs/shipping.md`, Releases) at build time through `src/lib/changelog.ts`: the newest five releases, each with its lead and its sections. A line the parser does not know fails the build with its line number. What is next is `src/data/next.ts`; the page never fetches at runtime.
- **Strings.** Navigation and footer text is in `src/strings.en.ts`; page bodies are content in the `.astro` files, except the landing page, whose every word per language is `src/strings.landing.<locale>.ts` (its header and footer included). A word added there or to the chrome goes into all six, with the terms of `docs/v9/glossary-i18n.md`: the types fail on a missing key. The site has no catalogue: `src/strings.*.ts` and `src/data` are `wordModules` in `.basalt/manifest.json`, where the literal-text guards are off; a word in any other module goes there instead of taking a waiver. A table of plain strings and numbers is `SiteDataTable` (`basalt-ui/static`); `comparison-table.astro` is by hand because its cells hold a dated, linked source.
- **The look.** Before changing `src/layouts/base.astro`, `src/lib/chrome.ts`, `donationUrl`, the token files, `basaltAstro()` in `astro.config.ts` or the theme, Read `docs/site-look.md`: the layout, the header and footer links, the donation switch, the stored theme choice shared with the room, what v1 had that is left out.
- **Legal pages.** Every figure `/privacy` prints is a fact in `src/lib/privacy-facts.ts`, backed by a constant in `apps/api/src/core/holds.ts` or a quoted sentence of `docs/v9/ARCHITECTURE.md`; `privacy-facts.test.ts` fails when either moves, so change the page's number there, not in the page. `legal.site.test.ts` refuses the claims a privacy page cannot back ("anonymous", "no cookie", "no personal data", "GDPR compliant"): write "random" or "pseudonymous", and "we do not set a cookie". Recipients and server logs describe the VPS, the mail gateway and Cloudflare as they run: check them there, not from an older page. `/imprint` prints the § 5 DDG and § 18 MStV block from the two constants of `src/lib/owner.ts`, which the owner fills (empty: name, town and the contact form); `FPP_SITE_OWNER` swaps in `test/fixtures/owner.json` for the fixture builds only, never set it in a deploy; its licence and donation sections are v1's words (`test/fixtures/v1-imprint.ts`). The contact form's limits are v1's (`src/lib/contact.ts`); it posts to `POST /api/contact`, whose answers (`v9-api-contact`: 400, 429, 503, 502) `answerFor` maps to four messages.
- **`/analytics`, `/data`.** Before changing `src/components/stats` or `src/lib/stats-snapshot.ts`, Read `docs/site-stats.md`; before `src/content/report`, `src/data/figures.json` or `src/pages/[report]*`, Read `apps/api/src/jobs/data-figures/AGENTS.md`.
- **`/self-hosting`.** Its `<pre data-commands>` blocks are what `selfhost.yml` runs; no braces or `<` inside one.
- **Articles.** The guide and every entry render in `components/article-frame.astro` (basalt-ui's `SiteArticle`; `Base` takes `article`): the h1, the byline, "On this page" at four or more h2, the body. The pillar's h1 is its `heading` field, not Markdown. Blog posts, docs and comparisons end in `related.astro`; guides and glossary terms keep their "In the guide" list. No entry may be an orphan (`test/links.site.test.ts`): siblings are the next ones in the section's list (`lib/related.ts`), and the pillar links every guide and any section's only page.
- **Blog.** `src/pages/blog/` builds `/blog` and `/blog/rss.xml` only while `sectionEntries('blog')` is non-empty; the footer links `/blog` on the same condition, and every page's head links the feed (`rel=alternate`, RSS) while it exists. The generic `[section]` route skips blog and docs. `updated` is set by hand, when the body changes.

## The edge

- `infra/alchemy.run.ts` deploys `dist/beta` as `fpp-site-beta` with no Worker code; `make site-deploy` runs only in CI. Adding Worker code (`main`, `assets.runWorkerFirst`) makes every request it serves count against the free plan's 100,000 a day and drops `_headers` from its responses: set the headers in code then.
- `_headers` is written per build by `src/integrations/headers.ts` from `src/lib/headers.ts`, not kept in `public`: beta sets `X-Robots-Tag: noindex` on every path; production sets it on each Markdown twin (`/*.md`) and `/llms.txt` only (`test/headers.site.test.ts`). The security headers copy the API route's; change both together.
- `/room*`, `/_room/*` and `/api/*` never reach the Worker: the stack keeps routes with no Worker for the patterns of `infra/edge-routes.ts`.

## Crawl files

- `src/lib/robots.ts`: the crawler list, each token's source and read date above it; re-read the vendor page when the list changes. Served as `robots.txt`; every group disallows `/room`, `/_room/`, `/api/`.
- `scripts/bot-probe.ts` (`make site-bot-probe`): after the beta deploy, `/guide` must answer 200 to Googlebot, OAI-SearchBot and ClaudeBot. Its crawler tokens are checked against `robots.ts`'s list by its test.
- `/llms.txt` (`src/pages/llms.txt.ts`) and the `.md` twins: `src/pages/[section]/[...slug].md.ts` for entries, `src/pages/guide.md.ts` for the pillar.
- IndexNow: `make indexnow` (`scripts/indexnow.ts`) sends the URLs whose sitemap entry is new or whose lastmod moved, skips on beta, and `DRY_RUN=1` lists them; the key file `public/<key>.txt` is committed because the protocol serves it publicly. `deploy-site.yml` calls it after the deploy.

## The landing page

Before changing `src/pages/index.astro` or `src/components/landing`, Read `src/components/landing/AGENTS.md`.

## Structured data and social images

Before changing `src/components/schema`, `src/layouts/base.astro` or `src/integrations`, Read `src/components/schema/AGENTS.md`.

## Content collections

Before changing `src/content/vs`, `glossary`, `guides`, `pillar` or `docs` (with `public/docs/img` and the search), Read `docs/site-content.md`: the rules for each.
