import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { basaltAstro, basaltShiki } from 'basalt-ui/astro'
import type { ShikiConfig } from 'astro'
import { defineConfig } from 'astro/config'
import { edgeHeaders } from './src/integrations/headers.ts'
import { searchIndex } from './src/integrations/search-index.ts'
import { socialImages } from './src/integrations/social-images.ts'
import { join } from 'node:path'
import figures from './src/data/figures.json'
import { readContentIndex, readEntryDate } from './src/lib/content-index.ts'
import { reportRoot } from './src/lib/content-root.ts'
import { modifiedOn } from './src/lib/modified-on.ts'
import { siteOrigin } from './src/lib/site.ts'
import { sitemapOptions } from './src/lib/sitemap.ts'
import { resolveTarget } from './src/lib/target.ts'
import { strings } from './src/strings.en.ts'

// The same rule the content reader uses: beta builds drafts, anything else is production.
const target = resolveTarget(process.env.FPP_SITE_TARGET)
// /data changed when its entry did, or when its figures were computed again.
const reportDate = modifiedOn(readEntryDate(join(reportRoot, 'data.md')), figures.generatedOn)

export default defineConfig({
  // Every build names production, so canonical links never point at the beta host (its noindex header is _headers').
  site: siteOrigin,
  output: 'static',
  outDir: process.env.FPP_SITE_OUT ?? `dist/${target}`,
  // Workers static assets serve /guide from guide.html with no redirect; a directory per page would redirect to /guide/.
  trailingSlash: 'never',
  build: { format: 'file' },
  // Astro 7 defaults to 'jsx', which removes the space in "a <em>b</em>". 'true' collapses white space to one space.
  compressHTML: true,
  // Code colours follow the scheme with no script: basalt's two Shiki themes, picked by the prose sheet.
  // The cast is a seam: basaltShiki's themes are typed string, Astro's ShikiConfig wants theme names (basalt-ui issue_4470).
  markdown: { shikiConfig: basaltShiki as ShikiConfig },
  // @astrojs/sitemap (pinned in package.json): its filter and lastmod come from src/lib/sitemap.ts, read at build start.
  integrations: [
    // basalt-ui's site profile: the parts render at build time, the tokens and the head scripts come from the integration.
    // After react(), as doctor requires. The Markdown option puts the copy button, heading anchors and a scroller around
    // tables on every collection page (they are .md, which has no component map).
    react(),
    basaltAstro({ markdown: { copyLabel: strings.code.copy, copiedLabel: strings.code.copied } }),
    mdx(),
    sitemap(sitemapOptions(target, readContentIndex(), readEntryDate(), reportDate)),
    socialImages(),
    // /pagefind, the documentation's search index, over the built /docs pages.
    searchIndex(),
    // _headers for Workers static assets: noindex on every path of the beta build only (docs/shipping.md, Site).
    edgeHeaders(target),
  ],
  i18n: {
    // The landing page's addresses (src/data/landing-languages.ts).
    locales: ['en', 'de', 'es', 'fr', 'zh', 'pt-br'],
    defaultLocale: 'en',
    // Both set explicitly: Astro 6 changed their defaults.
    routing: { prefixDefaultLocale: false, redirectToDefaultLocale: false },
    // No `fallback` on purpose: it builds a page in every language for every page of the default one, the thin
    // duplicate this site must not have. Without it a URL nobody translated is a 404, and a translated page is
    // added whole by its own row. A static build sees no Accept-Language header, so nothing redirects by language.
  },
})
