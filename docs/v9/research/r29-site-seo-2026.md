# r29: SEO for the Astro content site (2026)

Research run 01a25c19-6955-703e-9514-fad7d5b1787a, 2026-12-09 (agw research, deep). Question: Best-practice SEO setup in 2026 for an Astro 7 static content site with articles (blog), a pillar guide with cluster pages, a glossary, comparison pages and docs, in six languages: sitemap (index, lastmod, hreflang alternates), canonical, hreflang rules, JSON-LD types that still produce Google rich results in 2026 (Article, BreadcrumbList, FAQPage status, HowTo status, DefinedTerm, SoftwareApplication, Organization, WebSite), Open Graph images, internal linking and topic clusters, pagination, RSS, llms.txt and AI crawler policy (GPTBot, ClaudeBot, Google-Extended, AI Overviews), IndexNow, Core Web Vitals, Google's current guidance on helpful/AI-assisted content and E-E-A-T (author pages, dates, sources), and keyword strategy for a niche tool keyword like "planning poker" / "scrum poker" / "story points estimation". Concrete checklist with what to verify by a build test.

## Bottom line

- **Sitemap and hreflang:** one sitemap, or a flat sitemap index, listing every indexable URL in all six languages. Use absolute https URLs and `lastmod` only when content really changed. Each entry carries `xhtml:link` alternates for all six languages, including itself, plus `x-default`. Google treats sitemap, HTML and HTTP-header hreflang as equivalent, so pick one method and keep it consistent.
- **Canonical:** each language URL canonicalises to itself. Full translations are not duplicates of each other.
- **Rich results that still exist for this site:** Article/BlogPosting (blog and pillar), BreadcrumbList, SoftwareApplication, Organization, and ProfilePage for author pages. FAQPage and HowTo no longer produce rich results for a site like this. DefinedTerm and WebSite have no Google rich result in the gallery. Keep the markup where it describes the content, but do not plan traffic around it.
- **Open Graph:** generate per page and per locale, with absolute `og:image`, `og:image:alt`, `og:locale` and `og:locale:alternate`. No primary Google source fixes an image size; 1200x630 is common practice but unverified here.
- **Pagination:** each page of a series has its own URL and its own canonical, linked with plain `<a href>` links. Google no longer uses `rel=next/prev`.
- **llms.txt:** Google Search does not use it. It neither helps nor hurts Search visibility.
- **AI crawlers:** `Google-Extended` governs training and non-Search grounding only. It has no effect on Search inclusion or ranking. AI Overviews and AI Mode grounding is controlled in Search Console. OpenAI and Anthropic each publish separate bot tokens for training, search and user-triggered fetches, so policy should be set per purpose.
- **IndexNow:** a protocol for Bing and other participating engines. Submit only changed URLs. Google's own position was not confirmed in this run.
- **Core Web Vitals:** LCP at or under 2.5 s, INP at or under 200 ms, CLS at or under 0.1, each at the 75th percentile of mobile and desktop page loads.
- **Helpful and AI-assisted content:** AI assistance is allowed. Mass-generated pages with no added value fall under scaled content abuse. E-E-A-T shows up as sourcing, author background, dates and an About page.
- **Keywords:** no search volume was retrieved for any of the three terms. 'Planning poker' is the head term. 'Scrum poker' and 'story points estimation' are intent clusters on the same site, not separate doorway pages.

## 1. Toolchain

Astro's npm latest is 7.4.14. The `@astrojs/sitemap` i18n option builds `xhtml:link` alternates from a `defaultLocale` and a `locales` map. Keys are path prefixes and values are hreflang codes. The `entryLimit` option (default 45000) splits output into a sitemap index. The docs read here do not state their Astro version, so re-check them against Astro 7 before wiring the integration.

One trap: the docs' `serialize()` example sets `lastmod` to `new Date()` on every build. Google uses `lastmod` only when it is consistently and verifiably accurate, so a build-time timestamp defeats the purpose. Derive it from the content file's last git commit or an explicit `updated` field. Google ignores `priority` and `changefreq`; setting them is harmless but useless.

## 2. Sitemap

- Google's rules: absolute URLs, UTF-8, a 50 MB or 50,000-URL limit per file, and `lastmod` in W3C datetime format. A bare date is valid; if a time is included it needs a timezone offset. Submit via Search Console or add a `Sitemap:` line to robots.txt. A sitemap is a hint, not a guarantee of crawling.
- Nested sitemap index files are not supported (Google docs update of 27 November 2026). Astro's flat index is fine.
- The sitemap ping endpoint has been retired (June 2023 Search Central post). Do not ping it.
- Include only canonical, indexable URLs. Draft filtering (already in place) and noindex exclusion belong here.
- Google's localized-versions doc says alternates can live in the sitemap, the HTML head or HTTP headers, and that the three are equivalent. Only one needs to be complete and consistent.

## 3. Canonical and hreflang rules

- Each language version lists itself plus every sibling, identically on every version. If page A links to B, B must link back to A, or the annotations are ignored.
- Use ISO 639-1 language codes with an optional ISO 3166-1 region. Google's own example for Simplified Chinese is `zh-Hans`. `pt-BR` is valid. `es-419` is not supported; use `es`.
- `x-default` points to a language selector or English fallback.
- Localised pages are duplicates only when the main content is untranslated. Fully translated pages must not canonicalise to English.
- Multi-part articles should canonicalise to each part or to a view-all page, not to page 1.
- Generate all hreflang sets from one list at build time so reciprocity cannot drift.
- Docs search-result pages (Pagefind) should be noindex.

## 4. JSON-LD status (Google, December 2026)

| Type | Google status | Use on this site |
|---|---|---|
| Article (BlogPosting) | In the gallery; blog articles get the Article feature | Blog posts and the pillar guide. Include author with url, datePublished, dateModified (ISO 8601 with timezone), headline, and image in 16:9, 4:3 and 1:1 at 50K+ pixels. |
| BreadcrumbList | In the gallery; desktop, all regions | Every page below home. Examples pair the markup with a visible breadcrumb. The last item can omit `item`. |
| SoftwareApplication | In the gallery | Tool page. `name` and `offers.price` (0 for free) are required, plus `aggregateRating` or `review`. `applicationCategory` must be from Google's list (for example BusinessApplication). WebApplication is a supported subtype. Only add ratings that are real. |
| Organization | In the gallery; logo support expanded November 2023 | Home page: name, url, logo, sameAs. |
| ProfilePage | In the gallery | Author pages (a page focused on one person affiliated with the site). |
| WebSite | No gallery entry. Google retired the sitelinks search box in October 2024 | Keep for entity context. Do not expect a SERP feature. |
| FAQPage | Not in the gallery. Google ended the FAQ rich result on 2026-05-07; from August 2023 until then only well-known government and health sites got it | Keep FAQs as visible HTML for users. Markup has little SERP value. |
| HowTo | Not in the gallery. Deprecated September 2023 (secondary source) | Use ordered headings and visible steps. No SERP value. |
| DefinedTerm | Not in the gallery | Keep on glossary pages as descriptive schema. Do not expect display. |

## 5. Open Graph

The OGP spec requires `og:title`, `og:type`, `og:image` and `og:url`. Recommended: `og:description`, `og:locale`, one `og:locale:alternate` per sibling locale, and `og:site_name`. Images can carry `og:image:width`, `og:image:height` and `og:image:alt`.

Build test: each `og:image` is absolute, exists in the output, matches its declared dimensions, and the `og:locale` and `og:locale:alternate` values match the hreflang set.

## 6. Internal linking and topic clusters

- Google's pagination doc says it crawls URLs in `<a href>` elements and does not click buttons. Cluster links and 'load more' links must be real HTML links.
- No Google primary source on link counts or cluster design was read. The structure below is a recommendation, not an official rule: the pillar links to all cluster pages; each cluster page links back to the pillar and to two or three siblings; glossary terms link to the pillar; comparison pages link to the pillar and to the tool.
- Breadcrumbs should match the navigation hierarchy.

## 7. Pagination

- Give every page in a series a unique URL (`?page=n` or `/page/n/`). Google treats them as separate pages.
- Each page canonicalises to itself, not to page 1.
- Link pages sequentially with `<a href>`, and link every page back to page 1.
- Paginated pages may share titles and descriptions.
- Use noindex or robots rules for sort and filter variants.
- Google no longer uses `rel=next/prev`; keep them if other engines benefit.
- Infinite scroll and 'load more' need a crawlable link fallback.

## 8. RSS

Google accepts RSS 2.0 and Atom 1.0 as sitemap formats, but feeds only describe recent URLs. The sitemap should stay the primary discovery file. WebSub can broadcast feed updates. No Google statement on feed ranking was read.

## 9. llms.txt and markdown twins

Google's AI optimization guide says llms.txt and similar machine-readable files are not used by Google Search, and that creating them neither helps nor harms Search visibility. A June 2025 Google statement said no AI system currently uses llms.txt; that is narrower than the guide's wording, so treat adoption by non-Google systems as contested.

The `.md` twins are a separate concern. If they are indexable they duplicate the HTML pages. Canonicalise them to the HTML version or send `X-Robots-Tag: noindex`. This is a recommendation, not a sourced rule.

## 10. AI crawler policy

| Operator | Token | Purpose (from docs) | Effect of blocking |
|---|---|---|---|
| Google | Googlebot | Search crawling | Do not block |
| Google | Google-Extended | Training future Gemini-family models and grounding outside Search. Does not affect Search inclusion or ranking | Stops training and non-Search grounding only |
| Google | AI Overviews and AI Mode | Grounding from the Search index. Page must be indexed and eligible for a snippet | Controlled via the Search generative AI control in Search Console, not robots.txt |
| OpenAI | GPTBot | Training data | Stops training |
| OpenAI | OAI-SearchBot | ChatGPT search | Reduces ChatGPT search visibility |
| OpenAI | ChatGPT-User | User-requested fetches | Blocks user-triggered access |
| Anthropic | ClaudeBot | Training | From 30 October 2026 Anthropic honours an IETF-style no-training signal; rules that name ClaudeBot override the general setting |
| Anthropic | Claude-SearchBot | Search quality | Reduces Claude search visibility |
| Anthropic | Claude-User | User-directed retrieval | Reduces visibility in user queries |

Google plans to honour a shared training signal (`__usage_ai-training`) in early 2027.

Decide per purpose, not per crawler. For a free open-source tool, allowing search and user-triggered bots while deciding separately on training is a common position. Do not block Googlebot. Add a `Sitemap:` line. Check that the Cloudflare layer does not block bots that robots.txt allows; this was not verified here.

## 11. IndexNow

IndexNow accepts up to 10,000 URLs per POST. The key file must sit at the site root, and keys are 8 to 128 hex characters. Submitted URLs are shared among participating search engines. A 202 response means key validation is pending. Submit only URLs that changed in the build (a diff against the previous build), not the whole sitemap on every deploy. Google's participation was not confirmed here.

## 12. Core Web Vitals

web.dev defines LCP at or under 2.5 s, INP at or under 200 ms and CLS at or under 0.1, at the 75th percentile, measured on mobile and desktop. INP replaced FID; all three metrics are now stable. The 12 kB gzip HTML budget is an internal target, not a Google threshold. Use Lighthouse CI on built pages for lab checks, and CrUX or Search Console field data after launch. Interactive React islands are the main INP risk, so the poker table's flip and gather animations should stay off the main thread where possible.

## 13. Helpful content, AI assistance and E-E-A-T

- **AI assistance:** Google says generative models predict word sequences rather than retrieving facts. Fact-check all AI-assisted output, including titles, meta descriptions, structured data and alt text. Using AI to produce many pages without value can violate the scaled content abuse policy. Google suggests telling readers how content was created when it helps them.
- **Self-assessment questions:** Does the content add original information, reporting or analysis? Does it cite sources and show expertise? Is there a background on the author or site, such as an author page or About page? Would a reader bookmark or recommend it?
- **AI optimisation guide:** no special AI files, no chunking, no rewriting for AI, no inauthentic mentions, and no structured data required for AI. Structured data is still worthwhile for rich-result eligibility.
- **Author pages:** Person with url in Article markup, plus ProfilePage on the author page.
- **Dates:** `datePublished` and `dateModified` in Article markup, and `lastmod` in the sitemap, should move only on significant updates. Google says main content, structured data or links count; a copyright-year change does not.
- **Byline dates:** Google documents them, but the page was not found at the URL tried.

## 14. Keyword strategy: planning poker, scrum poker, story points estimation

- **Volume:** no search volume or CPC data was retrieved for the three terms. Pull it from Search Console and Keyword Planner before choosing targets. Per-locale terms need their own research, not automatic translation.
- **SERP:** results include method explainers from Scrum.org and Asana and a 2026 tool comparison from scrumpoker-online.org. Several named competitors compete on the same tool intent.
- **Head term:** 'planning poker' belongs on the tool page (tool intent: free, online, no account).
- **Variant:** 'scrum poker' should appear on the same page. Give it its own page only if the content differs, for example a comparison of the two terms. Otherwise it becomes a doorway page.
- **Pillar:** a 'story points estimation' guide covering method, Fibonacci-style scales, t-shirt sizing, planning poker rules, remote estimation and common anti-patterns.
- **Cluster pages:** each targets one question (for example story points vs hours, or running a remote estimation session) and links to the pillar.
- **Glossary:** story point, velocity, consensus, estimation. Each term links to the pillar.
- **Comparison pages:** honest criteria, dates and sources. Do not add review markup to the product's own page without checking Google's review rules (not read here).

## 15. Build-test checklist

1. Every indexable page in the sitemap exists in the output and returns 200; drafts and noindex pages are absent.
2. All sitemap URLs are absolute https; `lastmod` is W3C datetime derived from content, not `new Date()`.
3. Each URL entry has `xhtml:link` alternates for all six languages, itself included, plus `x-default` where defined.
4. Reciprocity: each sibling links back. Codes are valid (no `es-419`; `zh-Hans`, `pt-BR`).
5. Each page has a self-referential canonical; translated pages do not canonicalise to English.
6. Pagination pages each canonicalise to themselves and link sequentially with `<a href>`.
7. Parse every `application/ld+json` block; check required properties for Article, BreadcrumbList, SoftwareApplication, Organization, ProfilePage.
8. BreadcrumbList positions are sequential and match the visible breadcrumb.
9. Article `dateModified` and `datePublished` are ISO 8601 with timezone.
10. Author `url` resolves to a real author page.
11. SoftwareApplication `offers.price` is 0; `aggregateRating` only when real ratings exist.
12. No FAQPage or HowTo markup is needed for rich results; check that any such markup does not contradict visible content.
13. `og:image` is absolute, exists and matches its declared size; `og:locale:alternate` lists siblings.
14. robots.txt has the intended rules per token, a `Sitemap:` line, and no `Disallow: /` for Googlebot.
15. llms.txt and `.md` twins are excluded from the index or canonicalised to HTML.
16. IndexNow key file at root matches the configured key; the submission list contains only changed URLs.
17. RSS feeds validate as RSS 2.0 or Atom 1.0, one per locale.
18. Every cluster page has HTML links to the pillar and siblings; no orphan pages in the crawl graph.
19. Each page's HTML stays within the 12 kB gzip budget outside islands.
20. Lab CWV checks pass on built pages (LCP at or under 2.5 s, CLS at or under 0.1, INP proxies such as TBT within budget). Field data after launch.

## 16. Open items

- Keyword volumes for all three terms and per-locale keyword sets.
- Google's position on IndexNow.
- Recommended OG image dimensions from a primary source.
- Byline dates doc (not found at the URL tried).
- Review snippet rules for SoftwareApplication ratings and comparison pages.
- WebSite name and site-name behaviour.
- Google's internal-link and topic-cluster guidance.
- Google's Quality Rater Guidelines, sections 4.6.5 and 4.6.6.
- AI Overviews nosnippet mechanics beyond the eligibility rule.
- Astro 7 sitemap i18n behaviour; the docs read were not version-specific.

## Sources

- https://www.npmjs.com/package/astro
- https://developers.google.com/search/docs/appearance/structured-data/search-gallery
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/docs/specialty/international/localized-versions
- https://developers.google.com/search/docs/appearance/structured-data/faqpage
- https://developers.google.com/search/docs/appearance/structured-data/how-to
- https://developers.google.com/search/updates
- https://developers.google.com/search/docs/appearance/structured-data/software-app
- https://developers.google.com/search/docs/appearance/structured-data/article
- https://developers.google.com/search/docs/fundamentals/using-gen-ai-content
- https://developers.google.com/search/blog/2023/08/howto-faq-changes
- https://developers.google.com/search/blog/2024/10/sitelinks-search-box
- https://wppoland.com/en/google-faq-rich-results-removed-what-to-do/
- https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
- https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.google.com/crawling/docs/google-extended
- https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- https://platform.openai.com/docs/bots
- https://developers.openai.com/api/docs/bots
- https://crawlerpeek.com/operators/openai
- https://www.indexnow.org/documentation
- https://web.dev/articles/vitals
- https://web.dev/articles/inp
- https://ogp.me/
- https://www.scrumpoker-online.org/en/blog/planning-poker-tools-comparison/
- https://www.scrum.org/resources/blog/planning-poker
- https://asana.com/resources/planning-poker
- https://www.seroundtable.com/google-ai-llms-txt-39607.html
- https://developers.google.com/search/docs/appearance/core-web-vitals
- https://context7.com/nuxt-modules/sitemap
- https://context7.com/withastro/docs
