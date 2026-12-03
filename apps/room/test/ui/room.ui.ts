/**
 * Every case of cases.ts: mounted by name, a screenshot where the case has one, then axe and the overflow check.
 * `UI_MODE`: `test` compares each screenshot with its baseline, `update` rewrites the baselines, `shots` only writes
 * the PNGs. The PNG of a case is written before anything is asserted, so a failing case still shows its screen.
 */
import { expect, type Page, test } from '@playwright/test'
import { join } from 'node:path'
import { expectAccessible } from './axe.ts'
import { CASES, nameOf, selectCases, SETTINGS_STATES, type Case } from './cases.ts'
import { mount } from './mount.ts'
import { expectNoOverflow } from './overflow.ts'
import { MODE, SHOTS_DIR } from './paths.ts'

/**
 * The comparison: a pixel differs when its colour is off by more than 0.2 (pixelmatch's YIQ distance, Playwright's
 * default), and one differing pixel fails. The same image on the same architecture (arm64 here and in CI) renders the
 * same bytes, so there is nothing to allow for.
 */
const COMPARISON = { threshold: 0.2, maxDiffPixels: 0 }

/**
 * The feedback states: the panel open (from the room menu below 1100 px, beside the table above it), then filled, and
 * sent for the refused state, which the fixture answers with a 429.
 */
async function openFeedback(page: Page, item: Case) {
  const name = item.state.name
  if (!name.startsWith('feedback-')) return
  if (item.width < 1100) {
    await page.getByTestId('room-menu').click()
    await page.locator('[data-testid="open-panel"][data-panel="feedback"]').click()
  }
  if (name === 'feedback-empty') return
  await page.getByTestId('feedback-title').fill('Tiles overlap')
  await page.getByTestId('feedback-text').fill('Below 360 px')
  if (name !== 'feedback-refused') return
  await page.getByTestId('feedback-send').click()
  await expect(page.getByTestId('feedback-refused')).toBeVisible()
  await page.getByTestId('feedback-form').scrollIntoViewIfNeeded()
}

/** A Jira export of seven issues, as a person would choose it. */
const EXPORT = [
  'Issue key,Issue id,Summary',
  ...Array.from(
    { length: 7 },
    (_, index) => `SHOP-${index + 101},${index},Checkout step ${index + 1}`,
  ),
].join('\r\n')

/** The topics states: the panel (a sheet below 1100 px), a file chosen or the done topic's editor open. */
async function openTopics(page: Page, item: Case) {
  if (item.state.feature !== 'topics') return
  if (item.width < 1100) {
    await page.getByTestId('room-menu').click()
    await page.locator('[data-testid="open-panel"][data-panel="topics"]').click()
  }
  const queue = page.getByTestId('topic-queue')
  await queue.waitFor()
  if (item.state.name === 'csv') {
    await queue
      .locator('input[type=file]')
      .setInputFiles({ name: 'jira.csv', mimeType: 'text/csv', buffer: Buffer.from(EXPORT) })
    await expect(page.getByTestId('csv-preview')).toBeVisible()
  }
  if (item.state.name === 'editor') {
    await page.getByTestId('topic-edit').first().click()
    await page.getByTestId('topic-editor').waitFor()
  }
  // The panel from its top, below the people where it stands beside the table; the list for the states that show rows.
  const from =
    item.state.name === 'five' || item.state.name === 'editor' ? 'topic-places' : 'topic-queue'
  await page.getByTestId(from).evaluate((element) => element.scrollIntoView({ block: 'start' }))
}

/** The summary states: the panel (a sheet below 1100 px), read from the route's answer. */
async function openSummary(page: Page, item: Case) {
  if (item.state.feature !== 'summary') return
  if (item.width < 1100) {
    await page.getByTestId('room-menu').click()
    await page.locator('[data-testid="open-panel"][data-panel="summary"]').click()
  }
  await expect(page.getByTestId('summary')).toHaveAttribute('data-phase', 'ready')
  await page
    .getByTestId('summary')
    .evaluate((element) => element.scrollIntoView({ block: 'start' }))
}

/** The Insights states: the panel (a sheet below 1100 px) once its read has settled, from its top. */
async function openInsights(page: Page, item: Case) {
  if (item.state.feature !== 'insights') return
  if (item.width < 1100) {
    await page.getByTestId('room-menu').click()
    await page.locator('[data-testid="open-panel"][data-panel="insights"]').click()
  }
  const panel = page.getByTestId('insights')
  await panel.waitFor()
  const phase = {
    empty: 'empty',
    seeded: 'ready',
    'seeded-bars': 'ready',
    loading: 'loading',
    error: 'error',
  }[item.state.name]
  await expect(panel).toHaveAttribute('data-phase', phase ?? 'ready')
  // The bars of the winning cards, or the panel from its top.
  const from = item.state.name === 'seeded-bars' ? page.getByTestId('insights-wins') : panel
  await from.evaluate((element) => element.scrollIntoView({ block: 'start' }))
}

/** The access states: the panel opened, or the lock section in the settings sheet. */
async function openAccess(page: Page, item: Case) {
  if (item.state.feature !== 'access') return
  const name = item.state.name
  if (name.startsWith('invite-panel')) {
    await page.getByTestId('invite').click()
    await expect(page.getByTestId('invite-panel')).toBeVisible()
  }
  if (name === 'lock-section') {
    await page.getByTestId('open-settings').click()
    await expect(page.getByTestId('access-state')).toBeVisible()
  }
}

/** The settings states: the sheet open and scrolled to the group the state names. */
async function openSettings(page: Page, item: Case) {
  const found = SETTINGS_STATES.find(
    (state) => item.state.feature === 'settings' && state.name === item.state.name,
  )
  if (found === undefined) return
  await page.getByTestId('open-settings').click()
  await page.getByTestId('settings-sheet').waitFor()
  await page.locator(found.at).evaluate((element) => element.scrollIntoView({ block: 'start' }))
}

/** The address states: the settings sheet opened at "Room address", with a name typed where the state says one. */
async function openAddress(page: Page, item: Case) {
  const name = item.state.name
  if (item.state.feature !== 'address' || name === 'changed-hands') return
  await page.getByTestId('open-settings').click()
  if (name === 'free' || name === 'taken') {
    await page.getByTestId('book-name').fill(name === 'free' ? 'team-alpha' : 'team-beta')
    await expect(page.getByTestId('name-check')).toHaveAttribute('data-state', name)
  }
  // The section from its title down, whatever stands above it in the sheet.
  await page
    .locator('[data-testid="settings-section"][data-section="address"]')
    .evaluate((section) => section.scrollIntoView({ block: 'start' }))
}

const selected = selectCases(CASES, process.env['STATES']).filter(
  (item) => MODE !== 'shots' || item.shot,
)
if (selected.length === 0) throw new Error(`STATES=${process.env['STATES']} matches no case`)

for (const item of selected) {
  const name = nameOf(item)
  test(name, async ({ page }) => {
    await mount(page, item)
    await openFeedback(page, item)
    await openAccess(page, item)
    await openSettings(page, item)
    await openAddress(page, item)
    await openTopics(page, item)
    await openSummary(page, item)
    await openInsights(page, item)
    if (item.shot) {
      const png = await page.screenshot({
        path: join(SHOTS_DIR, `${name}.png`),
        // A full-page capture re-lays the wide room out at the page's height and drops the panel's values (a viewport
        // capture of the same DOM keeps them), so the feedback states capture the viewport, with the form scrolled into view.
        // The same holds for what opens over the room: the invite panel and the settings sheet are the viewport's.
        fullPage:
          !item.state.name.startsWith('feedback-') &&
          item.state.feature !== 'topics' &&
          item.state.feature !== 'summary' &&
          item.state.feature !== 'insights' &&
          item.state.feature !== 'settings' &&
          !(item.state.feature === 'address' && item.state.name !== 'changed-hands') &&
          !/^(invite-panel|lock-section)/.test(item.state.name),
        animations: 'disabled',
        caret: 'hide',
      })
      if (MODE !== 'shots') expect.soft(png).toMatchSnapshot(`${name}.png`, COMPARISON)
    }
    await expectAccessible(page, name)
    await expectNoOverflow(page, item)
  })
}
