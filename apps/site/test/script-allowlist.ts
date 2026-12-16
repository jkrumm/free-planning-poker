import { BEFORE_SEND_GLOBAL, UMAMI_SCRIPT_SRC } from '@fpp/telemetry/umami-script'
import { LANDING_LANGUAGES } from '../src/data/landing-languages.ts'
import { labLandings } from '../src/lib/lab.ts'
import type { AllowedScript } from './scripts.ts'

// The site ships no JavaScript of its own beyond what is listed here. An entry names a script or an emitted file and says
// why it must exist. An inline script is matched by its text, a script with a src by its tag.
// The statistics page's islands (v9-site-stats). Astro inlines the loader of `client:visible` and the island element;
// every emitted file below is fetched by that loader only once its island is in view (e2e/site checks it).
const islandChunks = [
  'figures',
  'cards',
  'when',
  'history',
  // The history chart: the cartesian chart and the metric switch.
  'cartesian',
  'segmented',
  'retention',
  'cohorts',
  // The heatmap of the cohort grid and of the rounds by weekday and hour, which the two islands now share.
  'heatmap',
  // The retention chart's switch, and the Base UI helpers it shares with the segmented control.
  'switch',
  'createBaseUIEventDetails',
  'useValueChanged',
  // The island's words, formatting and the live figures' store.
  'model',
  'series',
  'bars',
  'canvas',
  'client',
  'react',
  'react-dom',
  // basalt-ui's motion chunk, pulled in by its chart islands.
  'motion',
  // The card head's control slot (`filterSlot`), which the history's metric tabs and the retention switch are drawn
  // through: its renderers, the popups they can open and the calendar it loads lazily for a date control.
  'filter-slot',
  'filter-set-census',
  'popup-position',
  'calendar',
  // How an island reads the value of its card's control (card-control.ts), shared by the history and the retention.
  'card-control',
].map((name) => ({
  match: `_astro/${name}.`,
  reason: `v9-site-stats: a file of the statistics islands (${name}), imported when an island scrolls into view.`,
}))

// The landing page's islands (v9-site-landing): the hero's game (`game`, the table and the dealer) and one product shot
// each (`shot`, packages/table on build-time frames), loaded when a pointer, focus or touch first reaches it
// (client:interaction; e2e/site/landing.e2e.ts checks that none loads before). The table is packages/table, so its chunks carry basalt-ui's parts it is built from (buttons, menus, cards,
// the result card's table and chart); the build cuts them into the files below.
const landingChunks = [
  'game',
  'shot',
  // The design session's bento light on /lab/hand (components/landing-hand/spotlight.tsx), beta only.
  'spotlight',
  // The room's formatting, which the shots share with challenger A's hero (/lab/a).
  'format',
  'table-messages',
  'useLabelableId',
  'types.entry',
  'card',
  'card-tick',
  'sheet',
  'focus',
  'board-layout',
  'gallery-layout',
  'object-menu-popup',
  'rich-tooltip-popup',
  'overlay-sheet',
  'overlay-presenter',
  'stat-card-parts',
  'stat-row',
  'scroll-area',
  'composite',
  'CompositeItem',
  'common',
  'cn',
  'error-dot',
  'phase-boundary',
  'rolldown-runtime',
  // packages/table's celebration on a consensus (canvas-confetti), loaded with the table.
  'confetti.module',
  // The result card, which the table loads lazily: in the HTML already (warm.tsx), its code loads with the shot.
  'voters',
  'panel',
  'useRenderElement',
  'preload-helper',
  'menu',
  'frame-regions',
  'button',
].map((name) => ({
  match: `_astro/${name}.`,
  reason: `v9-site-landing: a file of the landing page's product shots (${name}), imported when a visitor first reaches one.`,
}))

// Landing challenger B at /lab/b (land-fpp-b), on the beta build only: the champion's islands, and one of its own that
// plays the team arriving at the table (components/landing-b/arrive.tsx), loaded the same way.
const labChunks = ['arrive', 'stage'].map((name) => ({
  match: `_astro/${name}.`,
  reason: `land-fpp-b: a file of challenger B's islands (${name}), imported when a visitor first reaches one on /lab/b.`,
}))

// The landing page and its translations, which are the same page.
const landingPages = [
  'index.html',
  ...LANDING_LANGUAGES.slice(1).map((language) => `${language.locale}.html`),
]

export const allowlist: readonly AllowedScript[] = [
  ...islandChunks,
  ...landingChunks,
  ...labChunks,
  {
    match: '_astro/reveal.',
    reason:
      "land-fpp-a: challenger A's hero (src/components/landing-a/reveal.tsx), the table beside the messages one seat received, imported when a visitor first reaches it (client:interaction).",
  },
  {
    match: '_astro/page.astro_astro_type_script_index_0_lang.',
    reason:
      "v9-site-landing: the landing page's ways-in script (src/components/landing/ways.client.ts), emitted as a file because it shares the room's value parsers with the islands. Loaded at first paint, not when an island is in view.",
  },
  {
    match: '_astro/umami.',
    reason:
      "land-fpp-events: the registry of Umami's events and the track facade, one chunk shared by the landing page's scripts and the articles'.",
  },
  {
    match: '_astro/article-frame.astro_astro_type_script_index_0_lang.',
    reason:
      "land-fpp-events: the article pages' script (src/scripts/article-cta.ts), which counts one article_cta for a click into the app.",
  },
  {
    match:
      '.html: <script type="module" src="/_astro/article-frame.astro_astro_type_script_index_0_lang.',
    reason:
      'land-fpp-events: the tag of that script, on every page components/article-frame.astro renders. Without it the links work and nothing is counted.',
  },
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
  ...landingPages.flatMap((page) => [
    {
      match: `${page}: <script>(function(){let e=[\`pointerover\`,\`focusin\`,\`touchstart\`]`,
      reason:
        "v9-site-landing: the landing page's client:interaction directive (basalt-ui's `interaction.client`, registered by `basaltAstro()`), inlined by Astro: it imports the game's or a product shot's files on the first pointer, focus or touch that reaches it, so no island loads at first paint, and presses a button pressed meanwhile once the island is awake.",
    },
    {
      match: `${page}: <script>(function(){function e(t){"@babel/helpers - typeof"`,
      reason:
        "v9-site-landing: Astro's astro-island element on the landing page, which hydrates one island from the props written beside it.",
    },
    {
      match: `${page}: <script type="module" src="/_astro/page.astro_astro_type_script_index_0_lang.`,
      reason:
        'v9-site-landing: the ways in (src/components/landing/ways.client.ts): the join field opens the room it names or says what to type, Back to lists the last rooms of this device, and each way counts one landing_cta. Without it the join form goes to /room and Back to stays hidden.',
    },
  ]),
  // The landing challengers under /lab (lib/lab.ts, beta only) hold the landing page's islands: the same two scripts.
  ...labLandings.flatMap((variant) => [
    {
      match: `lab/${variant}.html: <script>(function(){let e=[\`pointerover\`,\`focusin\`,\`touchstart\`]`,
      reason: `land-fpp-${variant}: the challenger's client:interaction directive, inlined by Astro as on the landing page: each island loads its files on the first pointer, focus or touch that reaches it.`,
    },
    {
      match: `lab/${variant}.html: <script>(function(){function e(t){"@babel/helpers - typeof"`,
      reason: `land-fpp-${variant}: Astro's astro-island element on the challenger, which hydrates one island from the props written beside it.`,
    },
  ]),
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
    match: 'docs/search.html: <script type="module">',
    reason:
      'v9-site-docs: the documentation search (src/scripts/docs-search.ts), on the search page only: it loads Pagefind and lists what matches. The search field of every other documentation page is a plain form that opens this page.',
  },
  ...['pagefind/pagefind.js', 'pagefind/pagefind-worker.js'].map((file) => ({
    match: `${file}: emitted JavaScript file`,
    reason:
      "v9-site-docs: Pagefind's search runtime, written beside its index at the end of the build and imported by the search page's script only. It runs in the browser; no server takes part.",
  })),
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
