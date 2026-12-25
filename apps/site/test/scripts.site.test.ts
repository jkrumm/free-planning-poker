import { describe, expect, test } from 'bun:test'
import { allOutputs, listFiles, outputRoot, readText } from './output.ts'
import { allowlist } from './script-allowlist.ts'
import { notAllowed, scriptsIn } from './scripts.ts'

describe.each(allOutputs)('zero JavaScript by default, build %s', (output) => {
  test('no executable script and no emitted .js file outside the allowlist', async () => {
    expect(notAllowed(await scriptsIn(outputRoot(output)), allowlist)).toEqual([])
  })

  test('no header holds an island, so React does not load for a search nobody opened', async () => {
    const root = outputRoot(output)
    const pages = (await listFiles(root)).filter((file) => file.endsWith('.html'))
    const withIsland: string[] = []
    for (const page of pages) {
      const header = /<header[\s\S]*?<\/header>/.exec(await readText(root, page))?.[0]
      if (header?.includes('<astro-island')) withIsland.push(page)
    }
    expect(withIsland).toEqual([])
  })
})

test('every allowlist entry names its page and gives a reason', () => {
  for (const entry of allowlist) {
    expect(entry.reason.length).toBeGreaterThan(40)
    // A script of a named page, one emitted file named by its chunk, or a file of the search runtime.
    expect(entry.match).toMatch(
      /^[\w./-]*\.html: <script|^_astro\/[\w.-]+[.-]$|^pagefind\/[\w-]+\.js: emitted JavaScript file$/,
    )
  }
  expect(allowlist.map((entry) => entry.match)).toEqual([
    '_astro/error-capture.',
    '.html: <script type="module" src="/_astro/error-capture.astro_astro_type_script_index_0_lang.',
    '_astro/error-report.',
    '_astro/figures.',
    '_astro/agreement.',
    '_astro/when.',
    '_astro/history.',
    '_astro/traffic.',
    '_astro/cartesian.',
    '_astro/retention.',
    '_astro/cohorts.',
    '_astro/heatmap.',
    '_astro/switch.',
    '_astro/model.',
    '_astro/series.',
    '_astro/bars.',
    '_astro/canvas.',
    '_astro/client.',
    '_astro/react.',
    '_astro/react-dom.',
    '_astro/motion.',
    '_astro/chart-card.',
    '_astro/filter-set-census.',
    '_astro/filter-slot.',
    '_astro/control-group.',
    '_astro/control-scope.',
    '_astro/cards.',
    '_astro/list-link.',
    '_astro/action-menu-items.',
    '_astro/object-menu.',
    '_astro/basalt-words.',
    '_astro/popup-position.',
    '_astro/calendar.',
    ...[
      'game',
      'shot',
      'format',
      'table-messages',
      'useLabelableId',
      'types.entry',
      'values',
      'decks',
      'card',
      'card-tick',
      'sheet',
      'focus',
      'board-layout',
      'gallery-layout',
      'object-menu-popup',
      'card-menu-popup',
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
      'size-classes',
      'confetti.module',
      'voters',
      'panel',
      'useRenderElement',
      'preload-helper',
      'menu',
      'frame-regions',
      'button',
      'confirm-dialog',
      'dialog',
      'useScrollLock',
      'visuallyHidden',
      // basalt-ui's words, one pack per translated landing page.
      'de',
      'es',
      'fr',
      'pt-br',
      'zh-hans',
    ].map((name) => `_astro/${name}.`),
    ...['panes', 'simulator', 'result', 'input', 'status', 'useValueChanged'].map(
      (name) => `_astro/${name}.`,
    ),
    '_astro/simulator.worker-',
    'how-it-is-built.html: <script>(function(){let e=[`pointerover`,`focusin`,`touchstart`]',
    '_astro/dist.',
    '_astro/page.astro_astro_type_script_index_0_lang.',
    '_astro/room-language.',
    '.html: <script type="module" src="/_astro/room-language.astro_astro_type_script_index_0_lang.',
    '_astro/funnel-registry.',
    '_astro/article-frame.astro_astro_type_script_index_0_lang.',
    '.html: <script type="module" src="/_astro/article-frame.astro_astro_type_script_index_0_lang.',
    '_astro/article-cta.',
    '_astro/chapters.astro_astro_type_script_index_0_lang.',
    'guide.html: <script type="module" src="/_astro/chapters.astro_astro_type_script_index_0_lang.',
    'guide.html: <script>(function(){let e=[`pointerover`,`focusin`,`touchstart`]',
    'analytics.html: <script>(function(){let e=(e,t,n)=>{let r=async()=>{await(await e())()}',
    // The landing page and each translation of it: the same two scripts.
    ...['index', 'de', 'es', 'fr', 'zh', 'pt-br'].flatMap((page) => [
      `${page}.html: <script>(function(){let e=[\`pointerover\`,\`focusin\`,\`touchstart\`]`,
      `${page}.html: <script type="module" src="/_astro/page.astro_astro_type_script_index_0_lang.`,
    ]),
    '.html: <script>(function(){var d=document.documentElement,a="data-theme",c=null,v;',
    '.html: <script>(function(){var d=document,r=d.documentElement,k="basalt:scheme"',
    'contact.html: <script type="module">',
    '.html: <script>(function(){function e(t){"@babel/helpers - typeof"',
    '.html: <script>(function(){let e=(e,t)=>{let n=async()=>{await(await e())()}',
    '_astro/index.',
    'pagefind/pagefind.js: emitted JavaScript file',
    'pagefind/pagefind-worker.js: emitted JavaScript file',
    '.html: <script>window.fppBeforeSend=function',
    '.html: <script defer src="/api/u/p.js" data-website-id=',
  ])
})
