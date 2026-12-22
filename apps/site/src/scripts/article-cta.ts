/**
 * An article's way into the app (docs/v9/ARCHITECTURE.md, Measurement): a click on any link of the page to `/room…`,
 * the header's action included, counts one `article_cta` with the kind of page, which the article carries as
 * `data-page-type` (components/article-frame.astro). Without JavaScript the link works and nothing is counted.
 */
import { track } from '@fpp/telemetry/browser'
import { UMAMI_EVENT, type UmamiData } from '@fpp/telemetry/umami'
import { captureErrors } from './error-capture.ts'

type PageType = UmamiData<'article_cta'>['page_type']

captureErrors()

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return
  if (event.target.closest('a[href="/room"], a[href^="/room/"]') === null) return
  const pageType = document.querySelector<HTMLElement>('[data-page-type]')?.dataset['pageType']
  if (pageType !== undefined) track(UMAMI_EVENT.articleCta, { page_type: pageType as PageType })
})
