import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { basaltAstro, basaltSearch, basaltShiki } from 'basalt-ui/astro'
import { defineConfig } from 'astro/config'
import { edgeHeaders } from './src/integrations/headers.ts'
import { localizedLinks } from './src/integrations/localized-links.ts'
import { socialImages } from './src/integrations/social-images.ts'
import { join } from 'node:path'
import figures from './src/data/figures.json'
import { readContentIndex, readEntryDate } from './src/lib/content-index.ts'
import { reportRoot } from './src/lib/content-root.ts'
import { modifiedOn } from './src/lib/modified-on.ts'
import { blocked } from './src/lib/robots.ts'
import { siteOrigin } from './src/lib/site.ts'
import { sitemapOptions } from './src/lib/sitemap.ts'
import { resolveTarget } from './src/lib/target.ts'
import { strings } from './src/strings.en.ts'

// The same rule the content reader uses: beta builds drafts, anything else is production.
const target = resolveTarget(process.env.FPP_SITE_TARGET)
// /data changed when its entry did, or when its figures were computed again.
const reportDate = modifiedOn(readEntryDate(join(reportRoot, 'data.md')), figures.generatedOn)

// Dev only: the doors that front the dev server; Vite refuses any other Host.
const allowedHosts = ['.test', '.mini.jkrumm.com']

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
  server: { port: 7738, allowedHosts },
  // A CSS module's class is a short hash, not its name, file and line: the landing page names about a hundred of them
  // and its HTML has a gzip budget, slot content included (test/budget.site.test.ts).
  // Dev only: the factory's marks listener (the toolbar and its submit path), same origin through the dev server.
  vite: {
    css: { modules: { generateScopedName: '_[hash:base64:6]' } },
    // The commit of a deployed build, for the error reports (src/scripts/error-report.ts). Only deploy-site.yml sets it:
    // a value that changes with every commit would change the script names, and with them a page's size under test.
    define: {
      'import.meta.env.PUBLIC_FPP_BUILD': JSON.stringify(process.env.FPP_SITE_BUILD ?? ''),
    },
    server: { strictPort: true, allowedHosts, proxy: { '/marks': 'http://127.0.0.1:7796' } },
  },
  // Code colours follow the scheme with no script: basalt's two Shiki themes, picked by the prose sheet.
  markdown: { shikiConfig: basaltShiki },
  // @astrojs/sitemap (pinned in package.json): its filter and lastmod come from src/lib/sitemap.ts, read at build start.
  integrations: [
    // basalt-ui's site profile: the parts render at build time, the tokens, the head scripts and `client:interaction` (the landing
    // page's product shots hydrate when a visitor reaches for one) come from the integration.
    // After react(), as doctor requires. The Markdown option puts the copy button, heading anchors and a scroller around
    // tables on every collection page (they are .md, which has no component map).
    // Streaming off: an island's server render is renderToString, which writes a Suspense boundary that has resolved
    // into the HTML. Streamed, the table's result card arrives after the shell with an inline script that moves it into
    // place (a script the page may not carry); components/landing/warm.tsx resolves the card's lazy parts first.
    react({ experimentalDisableStreaming: true }),
    // Both builds prefetch same-origin pages at moderate eagerness, never prerender. The other apps sit behind this origin, so
    // their paths are excluded. lib/headers.ts sends the header on every path of both builds.
    basaltAstro({
      // robots.txt: every known crawler allowed but the other apps' paths, and the sitemap index named. llms.txt stays
      // src/pages/llms.txt.ts (drafts and twins, lib/llms.ts); no Markdown twins here.
      crawl: { disallow: blocked },
      markdown: { copyLabel: strings.code.copy, copiedLabel: strings.code.copied },
      speculation: { prefetch: { exclude: ['/room*', '/_room/*', '/api/*'] } },
    }),
    mdx(),
    sitemap(sitemapOptions(target, readContentIndex(), readEntryDate(), reportDate)),
    socialImages(),
    // A translated page links its own language; the words and Markdown files keep English paths.
    localizedLinks(),
    // /pagefind, the search index of every article page, each with its type; the header's search reads it (layouts/base.astro).
    basaltSearch({
      lang: 'en',
      sections: {
        docs: 'docs/**/*.html',
        guide: '{guide,guides/**}.html',
        blog: 'blog/**/*.html',
        glossary: 'glossary/**/*.html',
        vs: 'vs/**/*.html',
      },
    }),
    // _headers for Workers static assets: noindex on every path of the beta build, and on the twins and llms.txt of production (docs/shipping.md, Site).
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
