/**
 * The activation funnel, played once on the probed host (docs/v9/ARCHITECTURE.md, Measurement): landing page, "Start
 * planning", copy the invite, a second seat sits down, vote, reveal. First what the browser sent to /api/u is held to the steps, then Umami's
 * API is asked what it stored for this session. It creates one room and two Umami sessions on the
 * host; the second one is the joiner's.
 */
import { type BrowserContext, expect, test } from '@playwright/test'
import {
  countSteps,
  markParityRequest,
  PARITY_HOST,
  sessionActivity,
  STEPS,
  type Step,
} from './umami.ts'

const between = (low: number, high: number) => low + Math.floor(Math.random() * (high - low))

/** Every tracker request of the context leaves marked as the funnel's (umami.ts, markParityRequest). */
const markParity = (context: BrowserContext) =>
  context.route('**/api/u/api/**', (route) => {
    const body = route.request().postData()
    return route.continue(body === null ? {} : { postData: markParityRequest(body) })
  })

type Sent = { readonly type?: string; readonly payload?: { name?: string; url?: string } }

/** The step a request of the tracker stands for. */
const stepOf = ({ payload }: Sent): string =>
  payload?.name ?? `page view ${new URL(payload?.url ?? '', 'http://x').pathname}`

test('the funnel of one session is in Umami', async ({ browser }) => {
  // Umami drops a "HeadlessChrome" visitor and merges visitors with one address and user agent, so the session has a
  // user agent and a screen of its own, and is found again by the screen.
  const screen = { width: between(1300, 1500), height: between(850, 1000) }
  const major = browser.version().split('.')[0]
  const context = await browser.newContext({
    userAgent: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.${between(1000, 9999)}.${between(1, 999)} Safari/537.36`,
    screen,
    viewport: { width: 1280, height: 800 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  await markParity(context)
  const page = await context.newPage()
  const sent: string[] = []
  const dropped: string[] = []
  // The request, not its answer: the click's event leaves a page that is navigating away, and its answer never shows.
  page.on('request', (request) => {
    if (request.url().includes('/api/u/api/')) sent.push(stepOf(request.postDataJSON() as Sent))
  })
  page.on('response', (response) => {
    if (!response.url().includes('/api/u/api/')) return
    // A page that has left cannot be read: Umami's own record below is the proof.
    void response.text().then(
      (body) =>
        response.ok() && !body.includes('beep') ? 0 : dropped.push(`${response.status()}`),
      () => 0,
    )
  })
  const arrived = (step: Step) =>
    expect.poll(() => sent, { message: `sent ${step}` }).toContain(step)
  const startAt = Date.now() - 60_000

  await page.goto('/')
  const websiteId = await page.locator('script[data-website-id]').getAttribute('data-website-id')
  await arrived('page view /')
  await page.locator('a[href="/room/new"]').first().click()
  await arrived('landing_cta')
  await arrived('room_created')
  await page.getByTestId('name-input').fill('Parity')
  await page.getByTestId('join-room').click()
  await expect(page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await arrived('room_joined')
  await page.getByTestId('invite').click()
  await arrived('invite_copied')
  await page.keyboard.press('Escape')

  // The joiner: without a user agent of its own Umami would drop it as a headless bot.
  const joinerScreen = { width: between(1100, 1290), height: between(700, 840) }
  const second = await browser.newContext({
    userAgent: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.${between(1000, 9999)}.${between(1, 999)} Safari/537.36`,
    screen: joinerScreen,
    viewport: { width: 1280, height: 800 },
  })
  await markParity(second)
  const joiner = await second.newPage()
  await joiner.goto(new URL(page.url()).pathname)
  await joiner.getByTestId('name-input').fill('Parity two')
  await joiner.getByTestId('join-room').click()
  await expect(joiner.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await arrived('table_filled')

  await page.locator('[data-testid=card][data-card="5"]').click()
  await arrived('vote_cast')
  await joiner.locator('[data-testid=card][data-card="5"]').click()
  // The desktop table holds the reveal on its felt; the bar's own reveal button is not rendered there.
  await page.getByRole('button', { name: 'Reveal cards', exact: true }).click()
  await expect(page.getByTestId('round')).toHaveAttribute('data-state', 'revealed')
  await arrived('round_finished')
  expect(dropped, 'requests Umami refused or dropped as a bot').toEqual([])
  console.log(`funnel: the browser sent every step (${STEPS.join(', ')})`)
  await second.close()
  await context.close()

  const url = process.env['UMAMI_URL'] ?? ''
  const apiKey = process.env['UMAMI_API_KEY'] ?? ''
  expect(
    url !== '' && apiKey !== '',
    'Umami was not read: UMAMI_URL and UMAMI_API_KEY are unset (docs/v9/evidence/site-parity.md)',
  ).toBe(true)
  const umami = { url, apiKey, websiteId: websiteId ?? '' }
  const size = `${screen.width}x${screen.height}`
  let counts = countSteps([])
  await expect
    .poll(
      async () => {
        counts = countSteps(await sessionActivity(umami, size, startAt))
        return STEPS.filter((step) => counts[step] === 0)
      },
      { message: 'steps Umami has not stored for the session', timeout: 45_000, intervals: [3000] },
    )
    .toEqual([])
  // The marking is what keeps these visits out of the beta host and the traffic figures: every row Umami stored for
  // either session must carry the parity host, so a route that did not apply fails here.
  const joinerSize = `${joinerScreen.width}x${joinerScreen.height}`
  const markedOn = async (sessionSize: string) => {
    const activity = await sessionActivity(umami, sessionSize, startAt)
    return activity.length > 0 && activity.every((entry) => entry.hostname === PARITY_HOST)
  }
  for (const sessionSize of [size, joinerSize])
    await expect
      .poll(() => markedOn(sessionSize), {
        message: `visits of ${sessionSize} stored under ${PARITY_HOST}`,
        timeout: 45_000,
        intervals: [3000],
      })
      .toBe(true)
  console.log('funnel: what Umami stored for this session')
  for (const step of STEPS) console.log(`  ${step}: ${counts[step]}`)
})
