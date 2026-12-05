import { describe, expect, test } from 'bun:test'
import { allOutputs, outputRoot } from './output.ts'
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
    // A script of a named page, or one emitted file named by its chunk.
    expect(entry.match).toMatch(/^[\w./-]*\.html: <script|^_astro\/[\w-]+\.$/)
  }
  expect(allowlist.map((entry) => entry.match)).toEqual([
    '_astro/figures.',
    '_astro/weeks.',
    '_astro/cards.',
    '_astro/when.',
    '_astro/read-at.',
    '_astro/series.',
    '_astro/bars.',
    '_astro/canvas.',
    '_astro/client.',
    '_astro/react.',
    '_astro/react-dom.',
    '_astro/motion.',
    'analytics.html: <script>(function(){let e=(e,t,n)=>{let r=async()=>{await(await e())()}',
    'analytics.html: <script>(function(){function e(t){"@babel/helpers - typeof"',
    '.html: <script>(function(){var d=document.documentElement,a="data-theme",c=null,v;',
    '.html: <script>(function(){var d=document,r=d.documentElement,k="basalt:scheme"',
    'contact.html: <script type="module">',
    '.html: <script>window.fppBeforeSend=function',
    '.html: <script defer src="/api/u/p.js" data-website-id=',
  ])
})
