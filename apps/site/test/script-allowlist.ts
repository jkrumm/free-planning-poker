import { BEFORE_SEND_GLOBAL, UMAMI_SCRIPT_SRC } from '@fpp/telemetry/umami-script'
import { LANDING_LANGUAGES } from '../src/data/landing-languages.ts'
import { idleDirective, islandElement, type AllowedScript } from './scripts.ts'

// The site ships no JavaScript of its own beyond what is listed here. An entry names a script or an emitted file and says
// why it must exist. An inline script is matched by its text, a script with a src by its tag.
// The statistics page's islands (v9-site-stats). Astro inlines the loader of `client:visible` and the island element;
// every emitted file below is fetched by that loader only once its island is in view (e2e/site checks it).
const islandChunks = [
  'figures',
  'agreement',
  'when',
  'history',
  'traffic',
  // The history chart.
  'cartesian',
  // The chart's compare stretch, a chunk of its own beside the chart since basalt-ui 3.63.
  'range-compare',
  'range-brush',
  'retention',
  'cohorts',
  // The retention chart's switch.
  'switch',
  // The island's words, formatting and the live figures' store.
  'series',
  'bars',
  'canvas',
  'client',
  'react',
  'react-dom',
  // The card head's control slot (`filters`), which the history's metric tabs and the retention switch are drawn
  // through: its renderers, the popups they can open and the calendar it loads lazily for a date control.
  'chart-card',
  'filter-slot',
  'control-group',
  'control-scope',
  // basalt-ui's cards: the figures, the ranked lists of the visits and the menu a list's row can open.
  'cards',
  'list-link',
  'action-menu-items',
  'object-menu',
  // basalt-ui's words in the page's language, which the islands share with the landing page's.
  'basalt-words',
  'calendar',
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
  // The room's formatting, which the shots share with the games.
  'format',
  'table-messages',
  // The parts of the room's types that carry code, files of their own since room-core declares no side effects: names and
  // limits, and the decks, which the panes of /how-it-is-built share.
  'values',
  'decks',
  'card',
  'card-tick',
  'sheet',
  'focus',
  'board-layout',
  'gallery-layout',
  'object-menu-popup',
  // The popup of a card's menu, which basalt-ui's card frames load on demand.
  'card-menu-popup',
  'rich-tooltip-popup',
  'overlay-sheet',
  'stat-card-parts',
  'stat-row',
  'common',
  'cn',
  'error-dot',
  'phase-boundary',
  // A card head's info, menu and tool buttons, loaded once a card passes them, since basalt-ui 3.78.
  'head-deferred',
  'rolldown-runtime',
  // packages/table's celebration on a consensus (canvas-confetti), loaded with the table.
  'confetti.module',
  // The result card, which the table loads lazily: in the HTML already (warm.tsx), its code loads with the shot.
  'voters',
  'panel',
  'preload-helper',
  'menu',
  'frame-regions',
  'button',
  // The confirm step of a card's menu, a lazy chunk since basalt-ui 3.56, and the dialog parts it shares.
  'confirm-dialog',
  'dialog',
  // UI SDK's helpers of the popups, sheets and fields, cut into files of their own; the statistics and story islands import
  // some of them too.
  'attrs',
  'keyboard',
  'form-values',
  'snap-points',
  'overlay-presenter',
  'render-element',
  'popup-size-vars',
  'pointer',
  'announce',
  'slider',
  'sheet-presentation',
].map((name) => ({
  match: `_astro/${name}.`,
  reason: `v9-site-landing: a file of the landing page's product shots (${name}), imported when a visitor first reaches one.`,
}))

// basalt-ui's words in the page's language (components/landing/basalt-words.tsx): one pack per translated landing page,
// loaded with its island.
const wordPacks = ['de', 'es', 'fr', 'pt-br', 'zh-hans'].map((name) => ({
  match: `_astro/${name}.`,
  reason: `v9-site-landing: basalt-ui's words in ${name}, loaded by the islands of that language's landing page only.`,
}))

// How it is built: the two islands of /how-it-is-built, on the first reach (client:interaction), and the simulator's worker, on
// the first click (e2e/site/story.e2e.ts checks both). The rules run in the panes, the whole simulator only in the worker.
const storyChunks = [
  'panes',
  'simulator',
  // The room's result builders, which the panes' rules share with the landing page's game.
  'result',
  // basalt-ui's parts of the two islands.
  'status',
].map((name) => ({
  match: `_astro/${name}.`,
  reason: `How it is built: a file of its two islands (${name}), imported when a reader first reaches for one.`,
}))

// The landing page and its translations, which are the same page.
const landingPages = [
  'index.html',
  ...LANDING_LANGUAGES.slice(1).map((language) => `${language.locale}.html`),
]

// Script errors on the site (ob-browser-errors): the two listeners, and the reporter the first failure loads.
const errorScripts = [
  {
    match: '_astro/error-capture.',
    reason:
      "ob-browser-errors: the two error listeners (src/scripts/error-capture.ts), on every page: in this file and the article script's own.",
  },
  {
    match:
      '.html: <script type="module" src="/_astro/error-capture.astro_astro_type_script_index_0_lang.',
    reason:
      'ob-browser-errors: its tag, on every page with no article script (components/error-capture.astro).',
  },
  {
    match: '_astro/error-report.',
    reason:
      'ob-browser-errors: the reporter (src/scripts/error-report.ts, telemetry facade), loaded by the first script error and by nothing else.',
  },
]

export const allowlist: readonly AllowedScript[] = [
  ...errorScripts,
  ...islandChunks,
  ...landingChunks,
  ...wordPacks,
  ...storyChunks,
  {
    match: '_astro/simulator.worker-',
    reason:
      "The room simulator of /how-it-is-built with the room's server and rules (components/story/simulator.worker.ts, 49 kB gzip), started by the first click on Run, Next session, Run a hundred or the switch.",
  },
  {
    match: 'how-it-is-built.html: <script>(function(){let e=[`pointerover`,`focusin`,`touchstart`]',
    reason:
      "How it is built's client:interaction directive, as on the landing page: the panes and the simulator's controls load on the first pointer, focus or touch that reaches them.",
  },
  {
    match: '_astro/dist.',
    reason:
      "v9-site-stats: basalt-ui's shared formatting and context (createFormat, the locale it reads), one chunk the statistics islands and the landing page's product shots both import; loaded with the first island that needs it.",
  },
  {
    match: '_astro/page.astro_astro_type_script_index_0_lang.',
    reason:
      "v9-site-landing: the landing page's ways-in script (src/components/landing/ways.client.ts), emitted as a file because it shares the room's value parsers with the islands. Loaded at first paint, not when an island is in view.",
  },
  {
    match: '_astro/room-language.',
    reason:
      "la-visitor-language: a translated page's language goes along into the room (src/scripts/room-language.ts): the script of components/room-language.astro and the chunk it shares with the ways in. On translated pages only.",
  },
  {
    match:
      '.html: <script type="module" src="/_astro/room-language.astro_astro_type_script_index_0_lang.',
    reason:
      'la-visitor-language: the tag of that script, on every translated page. Without it the links work and the room follows the browser.',
  },
  {
    match: '_astro/funnel-registry.',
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
    match: '_astro/article-cta.',
    reason:
      "The articles' script (src/scripts/article-cta.ts) itself, a chunk of its own since both the article frame and the guide's chapters import it.",
  },
  {
    match: '_astro/chapters.astro_astro_type_script_index_0_lang.',
    reason:
      "The guide's copy of the article pages' script (src/scripts/article-cta.ts), under the name of the component that renders its chapters.",
  },
  {
    match:
      'guide.html: <script type="module" src="/_astro/chapters.astro_astro_type_script_index_0_lang.',
    reason:
      'The tag of that script on the guide. Without it the links work and no article_cta is counted.',
  },
  {
    match: 'guide.html: <script>(function(){let e=[`pointerover`,`focusin`,`touchstart`]',
    reason:
      "The guide's client:interaction directive, as on the landing page: the game of chapter 1 loads its files on the first pointer, focus or touch that reaches it, never at first paint.",
  },
  {
    match:
      'analytics.html: <script>(function(){let e=(e,t,n)=>{let r=async()=>{await(await e())()}',
    reason:
      "v9-site-stats: Astro's client:visible directive: an IntersectionObserver that imports an island's files when it is first in view.",
  },
  ...landingPages.flatMap((page) => [
    {
      match: `${page}: <script>(function(){let e=[\`pointerover\`,\`focusin\`,\`touchstart\`]`,
      reason:
        "v9-site-landing: the landing page's client:interaction directive (basalt-ui's `interaction.client`, registered by `basaltAstro()`), inlined by Astro: it imports the game's or a product shot's files on the first pointer, focus or touch that reaches it, so no island loads at first paint, and presses a button pressed meanwhile once the island is awake.",
    },
    {
      match: `${page}: <script type="module" src="/_astro/page.astro_astro_type_script_index_0_lang.`,
      reason:
        'v9-site-landing: the ways in (src/components/landing/ways.client.ts): the join field opens the room it names or says what to type, Back to lists the last rooms of this device, and each way counts one landing_cta. Without it the join form goes to /room and Back to stays hidden.',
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
    match: `.html: ${islandElement}`,
    reason:
      "v9-site-stats: Astro's astro-island element, which hydrates one island from the props written beside it. On the pages with an island: the landing page, /guide, /analytics and their translations, and /how-it-is-built.",
  },
  {
    match: `.html: ${idleDirective}`,
    reason:
      "v9-site-landing: Astro's client:idle directive, inlined on the landing page and its translations: the demo game loads once the page is idle.",
  },
  {
    match: '_astro/SiteSearch.astro_astro_type_script_index_0_lang.',
    reason:
      "sw-fpp-site-search: the header search's listeners (basalt-ui/astro/SiteSearch.astro, 1.6 kB): a click on the button, Cmd or Ctrl K, or / loads React and the palette, and nothing before that.",
  },
  {
    match:
      '.html: <script type="module" src="/_astro/SiteSearch.astro_astro_type_script_index_0_lang.',
    reason:
      "sw-fpp-site-search: the tag of that script, on every page with the header's search, which is every page but the landing pages. Without it the button does nothing.",
  },
  {
    match: '_astro/open.',
    reason:
      "sw-fpp-site-search: the search palette (basalt-ui's search/open), imported with React when a reader opens the search. It then loads Pagefind.",
  },
  ...['pagefind/pagefind.js', 'pagefind/pagefind-worker.js'].map((file) => ({
    match: `${file}: emitted JavaScript file`,
    reason:
      "rock-fpp-search-b: Pagefind's search runtime, written beside its index at the end of the build and imported by the header's palette on intent. It runs in the browser; no server takes part.",
  })),
  {
    match: `.html: <script>window.${BEFORE_SEND_GLOBAL}=function`,
    reason:
      'v9-umami-events: defines the hook Umami calls before every send. It rewrites a room path to /room/:slug and drops fragments, every query parameter but the three campaign fields and a room title, so no room name or access code reaches analytics (ARCHITECTURE.md, Measurement). Defined inline because the tracker reads it from window when it loads; the text is beforeSend in packages/telemetry. On every page, and only in a build that has a website id.',
  },
  {
    match: `.html: <script defer src="${UMAMI_SCRIPT_SRC}" data-website-id=`,
    reason:
      "v9-umami-events: Umami's cookieless tracker from our own origin, deferred, no cookie and no banner (invariant 10, the owner's ruling of 2026-11-19). It sends page views, and the room's events only from the room app. On every page, and only in a build that has a website id.",
  },
]
