import { BEFORE_SEND_GLOBAL, UMAMI_SCRIPT_SRC } from '@fpp/telemetry/umami-script'
import type { AllowedScript } from './scripts.ts'

// The site ships no JavaScript of its own beyond what is listed here. An entry names a script or an emitted file and says
// why it must exist: the landing demo island (v9-site-landing) is added by its row. An inline script is matched by its
// text, a script with a src by its tag.
export const allowlist: readonly AllowedScript[] = [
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
