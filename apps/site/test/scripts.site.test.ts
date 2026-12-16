import { describe, expect, test } from 'bun:test'
import { allOutputs, outputRoot } from './output.ts'
import { labLandings } from '../src/lib/lab.ts'
import { allowlist } from './script-allowlist.ts'
import { notAllowed, scriptsIn } from './scripts.ts'

describe.each(allOutputs)('zero JavaScript by default, build %s', (output) => {
  test('no executable script and no emitted .js file outside the allowlist', async () => {
    expect(notAllowed(await scriptsIn(outputRoot(output)), allowlist)).toEqual([])
  })
})

test('every allowlist entry names its page and gives a reason', () => {
  for (const entry of allowlist) {
    expect(entry.reason.length).toBeGreaterThan(40)
    // A script of a named page, one emitted file named by its chunk, or a file of the search runtime.
    expect(entry.match).toMatch(
      /^[\w./-]*\.html: <script|^_astro\/[\w.-]+\.$|^pagefind\/[\w-]+\.js: emitted JavaScript file$/,
    )
  }
  expect(allowlist.map((entry) => entry.match)).toEqual([
    '_astro/figures.',
    '_astro/cards.',
    '_astro/when.',
    '_astro/history.',
    '_astro/cartesian.',
    '_astro/segmented.',
    '_astro/retention.',
    '_astro/cohorts.',
    '_astro/heatmap.',
    '_astro/switch.',
    '_astro/createBaseUIEventDetails.',
    '_astro/useValueChanged.',
    '_astro/model.',
    '_astro/series.',
    '_astro/bars.',
    '_astro/canvas.',
    '_astro/client.',
    '_astro/react.',
    '_astro/react-dom.',
    '_astro/motion.',
    '_astro/filter-slot.',
    '_astro/filter-set-census.',
    '_astro/popup-position.',
    '_astro/calendar.',
    '_astro/card-control.',
    ...[
      'game',
      'shot',
      'spotlight',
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
      'confetti.module',
      'voters',
      'panel',
      'useRenderElement',
      'preload-helper',
      'menu',
      'frame-regions',
      'button',
      'arrive',
      'stage',
    ].map((name) => `_astro/${name}.`),
    // Challenger A's hero at /lab/a.
    '_astro/reveal.',
    '_astro/page.astro_astro_type_script_index_0_lang.',
    '_astro/umami.',
    '_astro/article-frame.astro_astro_type_script_index_0_lang.',
    '.html: <script type="module" src="/_astro/article-frame.astro_astro_type_script_index_0_lang.',
    'analytics.html: <script>(function(){let e=(e,t,n)=>{let r=async()=>{await(await e())()}',
    'analytics.html: <script>(function(){function e(t){"@babel/helpers - typeof"',
    // The landing page and each translation of it: the same three scripts.
    ...['index', 'de', 'es', 'fr', 'zh', 'pt-br'].flatMap((page) => [
      `${page}.html: <script>(function(){let e=[\`pointerover\`,\`focusin\`,\`touchstart\`]`,
      `${page}.html: <script>(function(){function e(t){"@babel/helpers - typeof"`,
      `${page}.html: <script type="module" src="/_astro/page.astro_astro_type_script_index_0_lang.`,
    ]),
    ...labLandings.flatMap((variant) => [
      `lab/${variant}.html: <script>(function(){let e=[\`pointerover\`,\`focusin\`,\`touchstart\`]`,
      `lab/${variant}.html: <script>(function(){function e(t){"@babel/helpers - typeof"`,
    ]),
    '.html: <script>(function(){var d=document.documentElement,a="data-theme",c=null,v;',
    '.html: <script>(function(){var d=document,r=d.documentElement,k="basalt:scheme"',
    'contact.html: <script type="module">',
    'docs/search.html: <script type="module">',
    'pagefind/pagefind.js: emitted JavaScript file',
    'pagefind/pagefind-worker.js: emitted JavaScript file',
    '.html: <script>window.fppBeforeSend=function',
    '.html: <script defer src="/api/u/p.js" data-website-id=',
  ])
})
