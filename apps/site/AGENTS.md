# apps/site

The marketing site: Astro 7.4, static output, on basalt-ui's `site` profile (`.basalt/manifest.json` root `apps/site/src`). Contract: `docs/v9/ARCHITECTURE.md` (Topology, Stack), `docs/v9/UX.md` (The marketing site, Languages), `docs/v9/research/r25-astro7-i18n.md`. It runs on the beta host as a Worker with static assets and no Worker code, deployed through Alchemy (`infra/alchemy.run.ts`) by `deploy-site.yml`, with a preview per pull request (`docs/shipping.md`, Site).

## Commands

- `make site` type-checks the `.astro` files first (`astro check --tsconfig tsconfig.check.json`; no other gate reads them), then builds four outputs and runs `bun test apps/site` over them: `dist/production`, `dist/beta`, and production and beta from `test/fixtures/content` (`dist/fixture-production`, `dist/fixture-beta`), which exist to test the draft rule.
- Astro runs on Bun: the CI job installs no Node. Tests named `*.site.test.ts` read `dist` and run in `make site` only; the other `*.test.ts` run in `make check-fast`.
- `No files found` warnings from the glob loader are expected while a collection has no content.
- Changed the words of a page with no content entry (landing, about, legal, roadmap and the like)? Run `bun apps/site/scripts/page-dates.ts` (`docs/site-facts.md`, Crawl files).
- Never start `astro dev`; prove a change with the built output and its tests.

## The draft rule

`FPP_SITE_TARGET` is the build-time variable of the target: `beta` or anything else, which is production. `FPP_SITE_CONTENT` (content root) and `FPP_SITE_OUT` (output directory) exist for the fixture builds of `make site` only; never set them in a deploy. `src/lib/entries.ts` (`sectionEntries`) is the only reader of the collections, and it drops drafts in production through `visibleEntries`. Read content through it and a draft gets no route and no index entry; on beta a draft is built with a draft line and `robots: noindex`. A section with nothing to show in a build gets no index page. A new list (`llms.txt`, a feed) reads through `sectionEntries` too. The sitemap is configured when the build starts, before `astro:content` exists, so `src/lib/content-index.ts` reads the same files and `src/lib/sitemap.ts` drops drafts through the same `visibleEntries`. `test/drafts.site.test.ts` fails if a draft's name appears in any production file. A translation is a draft while its language's `content.draft` is true or its English entry is one (`src/lib/translations.ts`; it writes no `draft` line of its own): only the beta build holds it, and its sitemap lists it.

## Facts about this setup

Moved to `docs/site-facts.md`. Before changing any of these parts, Read that file at its label: URLs, Canonical, `compressHTML: true`, Astro 7, Languages, Links of a translation, Zero JavaScript, Links and budgets, The SEO audit, `/roadmap`, Strings, The look, Legal pages, `/analytics`, `/data`, `/self-hosting`, Articles, Page frame, Index pages, Blog, The head; then `## The edge` and `## Crawl files` in the same file.

## The landing page

Before changing `src/pages/index.astro` or `src/components/landing`, Read `src/components/landing/AGENTS.md`.

## Structured data and social images

Before changing `src/components/schema`, `src/layouts/base.astro` or `src/integrations`, Read `src/components/schema/AGENTS.md`.

## Content collections

Before changing `src/components/story`, `src/content/vs`, `glossary`, `guides`, `pillar` or `docs` (with `public/docs/img` and the search), Read `docs/site-content.md`: the rules for each.