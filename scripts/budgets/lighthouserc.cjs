// Lighthouse CI's configuration for the lab budgets (docs/v9/evidence/budgets.md), read by scripts/budgets/lighthouse.ts,
// which names the URLs. The profile is Lighthouse's default unless the run says desktop: a mid-range phone (412 x 823,
// 1.75 device pixels) on simulated slow 4G (150 ms round trip, 1.6 Mbit/s) with the CPU slowed four times on a host of
// benchmark index 3500, and in proportion on any other (calibration.ts).
const median = (maxNumericValue) => ['error', { maxNumericValue, aggregationMethod: 'median' }]

module.exports = {
  ci: {
    collect: {
      numberOfRuns: 3,
      settings: { onlyCategories: ['performance'], chromeFlags: '--headless=new --no-sandbox' },
    },
    assert: {
      assertions: {
        'largest-contentful-paint': median(2000),
        'cumulative-layout-shift': median(0.1),
        'total-blocking-time': median(200),
      },
    },
  },
}
