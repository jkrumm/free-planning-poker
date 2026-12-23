/**
 * The translated landing pages on a phone (row v9-site-landing-i18n), over make site's beta build, which holds the
 * drafts: nothing is wider than the screen. What they say and link is apps/site/test/i18n.site.test.ts.
 */
import { expect, test, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'

const away = (route: Route) => route.fulfill({ status: 503, body: '' })

test.use({ viewport: { width: 360, height: 740 } })

for (const locale of ['de', 'es', 'fr', 'zh', 'pt-br']) {
  test(`/${locale} fits a 360 px screen`, async ({ page }, info) => {
    await serve(page, away, 'beta')
    // At an anchor the page is laid out whole: a section left for later would clip what sticks out of it.
    await page.goto(`${origin}/${locale}#features`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.waitForLoadState('networkidle')
    // A failure names what sticks out: the runner's fonts differ from a Mac's, so CI can be the only place that sees it.
    const page360 = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      wide: [...document.querySelectorAll('body *')]
        .filter((element) => {
          for (let up = element.parentElement; up && up !== document.body; up = up.parentElement)
            if (getComputedStyle(up).overflowX !== 'visible') return false
          return element.getBoundingClientRect().right > 361
        })
        .map((element) => {
          const { left, right } = element.getBoundingClientRect()
          const text = (element.textContent ?? '').trim().slice(0, 40)
          return `${element.tagName}.${element.getAttribute('class')} ${Math.round(left)}..${Math.round(right)} ${text}`
        }),
    }))
    expect(page360.width, page360.wide.join('\n')).toBeLessThanOrEqual(360)
    // Every heading and paragraph stays inside its box: a long word or a Chinese line breaks.
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll('main h1, main h2, main h3, main p, main summary, main a')]
        .filter((element) => element.closest('[inert]') === null)
        .filter((element) => element.getBoundingClientRect().right > 361)
        .map((element) => element.textContent),
    )
    expect(clipped).toEqual([])
    await page.screenshot({ path: info.outputPath(`${locale}.png`), fullPage: true })
  })
}
