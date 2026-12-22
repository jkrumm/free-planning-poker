// The second pass of the lab budgets (lighthouserc.cjs is the first): the same pages and phone with the line and the CPU
// slowed for real (Chrome's DevTools throttling: 562.5 ms added to each request, 1.47 Mbit/s down) instead of simulated
// after an unthrottled load, which reported half of what a really slowed line measured. It holds the two figures of the
// paint. Blocking time stays with the first pass: a really slowed landing page, whose demo plays by itself, never leaves
// the CPU quiet long enough on every runner, and Lighthouse then has no figure. The limits come from ten runs on hosted
// runners (docs/v9/evidence/budgets.md).
const median = (maxNumericValue) => ['error', { maxNumericValue, aggregationMethod: 'median' }]
const paint = (matchingUrlPattern, lcp) => ({
  matchingUrlPattern,
  assertions: { 'largest-contentful-paint': median(lcp), 'cumulative-layout-shift': median(0.1) },
})
const { ci } = require('./lighthouserc.cjs')

module.exports = {
  ci: {
    collect: { ...ci.collect, settings: { ...ci.collect.settings, throttlingMethod: 'devtools' } },
    // The room's figures were taken before the room lab gzipped its text (asEdge in lighthouse.ts): not yet measured on the gzipped lab.
    assert: {
      assertMatrix: [
        paint('^http://[^/]+/room(/|$)', 8500),
        paint('^http://[^/]+/(?!room(/|$))', 2000),
      ],
    },
  },
}
