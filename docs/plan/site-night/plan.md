---
product: free-planning-poker
title: "The site's legal pages, SEO and content, planned on the night of 2026-12-09"
decided:
  - {date: 2026-12-09, words: "Owner: 'build out nice Astro best practice and effective SEO setup for Articles and Guide etc. thoroughly'"}
  - {date: 2026-12-09, words: "Owner: 'write a simple but sufficient Imprint for German running ... fully GDPR compliant WITHOUT COOKIE BANNER'"}
chunks:
  Legal: [legal]
  SEO: [seo]
  Content: [content]
---

The marketing site (`apps/site`, v9) gets a German imprint that meets § 5 DDG and § 18 Abs. 1 MStV, a privacy page that says only what is true (Art. 13 GDPR, no banner), the SEO setup r29 asks for, and its drafted content finished and published. Research: `docs/v9/research/r29-site-seo-2026.md` and `r30-imprint-privacy-2026.md`. The landing page is not in this plan: three variants are built tonight as draft pull requests (branches `landing/a`, `landing/b`, `landing/c`) and the owner picks one.

Decided by this plan (owner away; each reverts in one commit):
- The imprint's postal address and e-mail are two constants in `apps/site/src/lib/owner.ts`, empty until the owner fills them; the page shows the full § 5 DDG block when they are set and today's contact text when not. No build fails while they are empty, because v9's production build is not served until the cutover.
- No consent banner and Umami's cookieless script stay (owner, 2026-11-19); the privacy page changes words, not mechanisms.
- An `/about` page with a ProfilePage for the maintainer (name and public profiles, no address or e-mail): it is not what the imprint withholds.
- Drafts are published by one row after the content rows, since nothing of the v9 production build is served before the cutover.
- Content follows `~/SourceRoot/brain/voice.md` and runs through the `prose` skill (a sheet, the `writer` agent, then `agw prose-gate`); no page is written for a keyword alone (r29: doorway risk).
