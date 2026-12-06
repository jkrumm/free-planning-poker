import { BEFORE_SEND_GLOBAL, UMAMI_SCRIPT_SRC } from '@fpp/telemetry/umami-script'
import type { AllowedScript } from './scripts.ts'

// The site ships no JavaScript of its own beyond what is listed here. An entry names a script or an emitted file and says
// why it must exist: the landing demo island (v9-site-landing) is added by its row. An inline script is matched by its
// text, a script with a src by its tag.
// The statistics page's islands (v9-site-stats). Astro inlines the loader of `client:visible` and the island element;
// every emitted file below is fetched by that loader only once its island is in view (e2e/site checks it).
const islandChunks = [
  'figures',
  'weeks',
  'cards',
  'when',
  'read-at',
  'series',
  'bars',
  'canvas',
  'client',
  'react',
  'react-dom',
  // basalt-ui 3.13.0: the chart's enter animation (core/enter.ts) imports motion; only the series chunk imports it, 15.8 kB gzip.
  'motion',
].map((name) => ({
  match: `_astro/${name}.`,
  reason: `v9-site-stats: a file of the statistics islands (${name}), imported when an island scrolls into view.`,
}))

export const allowlist: readonly AllowedScript[] = [
  ...islandChunks,
  {
    match:
      'analytics.html: <script>(function(){let e=(e,t,n)=>{let r=async()=>{await(await e())()}',
    reason:
      "v9-site-stats: Astro's client:visible directive: an IntersectionObserver that imports an island's files when it is first in view.",
  },
  {
    match: 'analytics.html: <script>(function(){function e(t){"@babel/helpers - typeof"',
    reason:
      "v9-site-stats: Astro's astro-island element, which hydrates one island from the props written beside it.",
  },
  {
    match: '.html: <script>(function(){var d=document.documentElement,a="data-theme",c=null,v;',
    reason:
      "v9-site-look: basalt-ui's theme boot (themeScript(), inlined in every head by basaltAstro()). It stamps data-theme from the stored choice (basalt:scheme) before the first paint, so a visitor who picked dark never sees a light flash; with none stored it stamps nothing and the system scheme applies. 0.5 kB gzip on every page.",
  },
  {
    match: '.html: <script>(function(){var d=document,r=d.documentElement,k="basalt:scheme"',
    reason:
      "v9-site-look: basalt-ui's siteScript(), inlined by basaltAstro() after the boot on each page that renders a part needing it. The header and the footer are on every page, so every page carries it: the theme switch (applies and stores the choice), the copy button of a code block, and the arrow keys and hover of the header menu. 1 kB gzip, no file, no island.",
  },
  {
    match: 'contact.html: <script type="module">',
    reason:
      'v9-site-legal: sends the contact form as JSON to POST /api/contact and shows the typed answer in place. Without it the form is a plain HTML form post. Astro inlines the bundle into the page (src/scripts/contact-form.ts); nothing else in the site may carry one.',
  },
  {
    match: `.html: <script>window.${BEFORE_SEND_GLOBAL}=function`,
    reason:
      'v9-umami-events: defines the hook Umami calls before every send. It rewrites a room path to /room/:slug and drops query strings, fragments and a room title, so no room name or access code reaches analytics (ARCHITECTURE.md, Measurement). Defined inline because the tracker reads it from window when it loads; the text is beforeSend in packages/telemetry. On every page, and only in a build that has a website id.',
  },
  {
    match: `.html: <script defer src="${UMAMI_SCRIPT_SRC}" data-website-id=`,
    reason:
      "v9-umami-events: Umami's cookieless tracker from our own origin, deferred, no cookie and no banner (invariant 10, the owner's ruling of 2026-11-19). It sends page views, and the room's events only from the room app. On every page, and only in a build that has a website id.",
  },
]
