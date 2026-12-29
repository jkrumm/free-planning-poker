/**
 * Every case of cases.ts: mounted by name, then the overflow check, and axe on the cases with a screenshot and on the
 * pseudo-locale. `UI_MODE`: `test` compares each screenshot with its baseline, `update` rewrites the baselines,
 * `shots` writes the PNG of every case and compares nothing. A PNG is written before anything is asserted, so a failing
 * case still shows its screen.
 */
import { expect, type Page, test } from '@playwright/test'
import { join } from 'node:path'
import { expectAccessible } from './axe.ts'
import {
  ALL_CASES,
  HEIGHTS,
  layoutFor,
  matchesStates,
  nameOf,
  pullRequestCases,
  ROUND_STATES,
  selectCases,
  SETTINGS_STATES,
  type Case,
} from './cases.ts'
import { resultNames } from './result-cases.ts'
import { SCENARIOS } from '@fpp/table/scenarios'
import { mount } from './mount.ts'
import { overflowFindings } from '@fpp/test-kit/overflow'
import { markBaseline, MODE, SHOTS_DIR } from './paths.ts'

/**
 * The comparison: a pixel differs when its colour is off by more than 0.2 (pixelmatch's YIQ distance, Playwright's
 * default), and one differing pixel fails. The same image on the same architecture (arm64 here and in CI) renders the
 * same bytes, so there is nothing to allow for.
 */
const COMPARISON = { threshold: 0.2, maxDiffPixels: 0 }

/** The rail stands from this width of the room's frame (shell/layout.ts); below it panels are sheets. */
const RAIL_PX = 700

/** Opens a panel: its rail icon from 700 px, below that the Room sheet at full, as its key opens it. */
async function openPanel(page: Page, item: Case, panel: string) {
  if (item.width >= RAIL_PX) {
    await page.locator(`[data-slot="panel-rail-strip"] [data-panel="${panel}"]`).click()
    return
  }
  await expect(page.getByTestId('room')).toHaveAttribute('data-keys', 'ready')
  await page.keyboard.press(panel.slice(0, 1))
  await expect(page.getByTestId('panel-sheet')).toBeVisible()
}

/** The Room sheet's other segments: opened from the dock's People button, then switched to. */
async function openSegment(page: Page, item: Case) {
  const name = item.state.name
  const segment = name === 'votes' ? 'result' : name
  if (item.state.feature !== 'phone' || !['result', 'topics', 'insights'].includes(segment)) return
  // The revealed result is opened from the strip's outcome, as its state says.
  if (name === 'result') return
  await page.getByTestId('phone-people').click()
  await page.locator(`[data-testid="sheet-segment"][data-segment="${segment}"]`).click()
  if (name === 'votes')
    await expect(page.getByTestId('panel-sheet').locator('table')).toHaveCount(2)
}

/** The phone's seat menu: a tap on another person's plate opens the drawer of reactions and Remove. */
async function openSeatMenu(page: Page, item: Case) {
  if (item.state.feature !== 'phone' || item.state.name !== 'seat') return
  await page.locator('li[data-seat] [aria-haspopup="menu"]').first().click()
  await page.locator('[role=menuitem]').last().waitFor()
}

/** The tip of the bar's help button, where the button stands. */
async function openBarTip(page: Page, item: Case) {
  if (item.state.name !== 'bar-tip' || item.width < RAIL_PX) return
  await page.getByTestId('help').hover()
  await expect(page.locator('[data-slot="tooltip-content"]')).toBeVisible()
}

/** The settings button: the rail's or the bar's, and in the phone frame an item of the dock's menu. */
async function openRoomSettings(page: Page) {
  const button = page.getByTestId('open-settings')
  if (!(await button.isVisible())) await page.getByTestId('phone-more').click()
  await button.click()
}

/** Opens a group's step of the settings, and waits for it to have grown. */
async function unfold(page: Page, group: 'room' | 'device') {
  await page.locator(`[data-testid="settings-more"][data-group="${group}"]`).click()
  await settled(page)
}

/** Resolves once every transition that ends has ended: a sheet or a tab halfway in has no final colours or place. */
const settled = async (page: Page) => {
  // A sheet's transition starts a frame after it mounts: asked before, nothing is running yet.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  )
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (one) =>
          one.playState !== 'running' ||
          one.effect?.getTiming().iterations === Number.POSITIVE_INFINITY,
      ),
  )
}

/**
 * The feedback states: the panel open from the help button (a sheet below 700 px, the rail's panel above, with no icon of
 * its own), then filled, and sent for the refused state, which the fixture answers with a 429.
 */
async function openFeedback(page: Page, item: Case) {
  const name = item.state.name
  if (!name.startsWith('feedback-')) return
  await page.getByTestId('help').click()
  await page.getByTestId('help-feedback').click()
  if (name === 'feedback-empty') return
  await page.getByTestId('feedback-title').fill('Tiles overlap')
  await page.getByTestId('feedback-text').fill('Below 360 px')
  if (name !== 'feedback-refused') return
  await page.getByTestId('feedback-send').click()
  await expect(page.getByTestId('feedback-refused')).toBeVisible()
  await page.getByTestId('feedback-form').scrollIntoViewIfNeeded()
  // The pointer is still on the button it pressed, whose hover paints it a shade apart from run to run.
  await page.mouse.move(0, 0)
  // The button was disabled while it sent and is painted again in place, its label a few pixels apart from run to run:
  // paint the form once more from nothing.
  await page.getByTestId('feedback-form').evaluate(async (form) => {
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    form.style.display = 'none'
    await frame()
    form.style.display = ''
    await frame()
  })
}

/** A Jira export of seven issues, as a person would choose it. */
const EXPORT = [
  'Issue key,Issue id,Summary',
  ...Array.from(
    { length: 7 },
    (_, index) => `SHOP-${index + 101},${index},Checkout step ${index + 1}`,
  ),
].join('\r\n')

/** The topics states: the panel (a sheet below 700 px), a file chosen or the done topic's editor open. */
async function openTopics(page: Page, item: Case) {
  if (item.state.feature !== 'topics') return
  await openPanel(page, item, 'topics')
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
  // The panel from its top; the list for the states that show rows.
  const from =
    item.state.name === 'five' || item.state.name === 'editor' ? 'topic-places' : 'topic-queue'
  await page.getByTestId(from).evaluate((element) => element.scrollIntoView({ block: 'start' }))
}

/** The summary states: the Topics panel (a sheet below 700 px) scrolled to the summary, read from the route's answer. */
async function openSummary(page: Page, item: Case) {
  if (item.state.feature !== 'summary') return
  await openPanel(page, item, 'topics')
  await expect(page.getByTestId('summary')).toHaveAttribute('data-phase', 'ready')
  await page
    .getByTestId('summary')
    .evaluate((element) => element.scrollIntoView({ block: 'start' }))
}

/** The Insights states: the panel (a sheet below 700 px) once its read has settled, from its top. */
async function openInsights(page: Page, item: Case) {
  if (item.state.feature !== 'insights') return
  await openPanel(page, item, 'insights')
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
  const bars = item.state.name === 'seeded-bars'
  if (bars) {
    await page.getByTestId('insights-more').click()
    await expect(page.getByTestId('insights-more')).toHaveAttribute('aria-expanded', 'true')
    await settled(page)
  }
  const from = bars ? page.getByTestId('insights-wins') : panel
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
    await openRoomSettings(page)
    await unfold(page, 'room')
    await expect(page.getByTestId('access-state')).toBeVisible()
    await page
      .locator('[data-testid="settings-section"][data-section="access"]')
      .evaluate((section) => section.scrollIntoView({ block: 'start' }))
  }
}

/** The settings states: the sheet open and scrolled to the group the state names. */
async function openSettings(page: Page, item: Case) {
  const found = SETTINGS_STATES.find(
    (state) => item.state.feature === 'settings' && state.name === item.state.name,
  )
  if (found === undefined) return
  await openRoomSettings(page)
  await page.getByTestId('settings-sheet').waitFor()
  if (found.name === 'deck-later') await expect(page.getByTestId('deck-later')).toBeVisible()
  if (found.name === 'appearance' || found.name === 'language') await unfold(page, 'device')
  await page.locator(found.at).evaluate((element) => element.scrollIntoView({ block: 'start' }))
}

/** The address states: the settings sheet opened at "Room address", with a name typed where the state says one. */
async function openAddress(page: Page, item: Case) {
  const name = item.state.name
  if (item.state.feature !== 'address' || name === 'changed-hands') return
  await openRoomSettings(page)
  await unfold(page, 'room')
  if (name === 'free' || name === 'taken') {
    await page.getByTestId('book-name').fill(name === 'free' ? 'team-alpha' : 'team-beta')
    await expect(page.getByTestId('name-check')).toHaveAttribute('data-state', name)
  }
  // The section from its title down, whatever stands above it in the sheet.
  await page
    .locator('[data-testid="settings-section"][data-section="address"]')
    .evaluate((section) => section.scrollIntoView({ block: 'start' }))
}

/** The features whose states are a panel; where the rail stands their screenshot is that panel alone. */
const PANEL_OF = (item: Case): string | undefined => {
  if (item.width < RAIL_PX) return undefined
  const { feature, name } = item.state
  if (feature === 'topics' || feature === 'insights') return feature
  if (feature === 'summary') return 'topics'
  if (name.startsWith('feedback-')) return 'feedback'
  return undefined
}

/**
 * What the screenshot shows. A state shows what it is about: a panel state where the rail stands is its panel alone, every
 * other state is the room with the rail as the state left it (closed on a new device). Below 700 px the panels are
 * sheets, which only their own states open.
 */
async function capture(page: Page, item: Case, path: string) {
  const options = { path, animations: 'disabled', caret: 'hide' } as const
  const panel = PANEL_OF(item)
  if (panel !== undefined) {
    // The panel's own box, as far as it is in the viewport (the 200-topic queue is taller than any screen).
    const card = page.locator(`[data-slot="panel-rail-panel"][data-panel="${panel}"]`)
    const view = page.viewportSize()
    let box = await card.boundingBox()
    if (view !== null && box !== null && (box.y + box.height <= 0 || box.y >= view.height)) {
      await card.evaluate((element) => element.scrollIntoView({ block: 'start' }))
      box = await card.boundingBox()
    }
    if (box === null || view === null) throw new Error(`the ${panel} panel is not on the page`)
    // The bar sticks over the top of the page: the panel's picture starts under it.
    const barBottom = await page
      .locator('[data-testid="room"] header')
      // The bar comes first; the open panel has a header of its own.
      .first()
      .evaluate((header) => header.getBoundingClientRect().bottom)
    const top = Math.max(box.y, barBottom)
    const bottom = Math.min(box.y + box.height, view.height)
    return page.screenshot({
      ...options,
      clip: { x: box.x, y: top, width: box.width, height: bottom - top },
    })
  }
  const whole =
    !item.state.name.startsWith('feedback-') &&
    item.state.feature !== 'topics' &&
    item.state.feature !== 'summary' &&
    item.state.feature !== 'insights' &&
    item.state.feature !== 'settings' &&
    item.state.feature !== 'rail' &&
    !(item.state.feature === 'address' && item.state.name !== 'changed-hands') &&
    !/^(invite-panel|lock-section)/.test(item.state.name)
  // A full-page capture re-lays the wide room out at the page's height and drops the panel's values (a viewport
  // capture of the same DOM keeps them), so the feedback states capture the viewport, with the form scrolled into view.
  // The same holds for what opens over the room: the invite panel and the settings sheet are the viewport's.
  if (!whole) return page.screenshot(options)
  // Playwright's own full-page capture first lays the page out 1 px wide: the room drops its rail, the table measures the
  // rail's width as its own, and the shot can land before it measures back. The viewport grows to the page instead and
  // the room settles at its own width before the shot.
  const view = page.viewportSize()
  if (view === null) throw new Error('no viewport')
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  await page.setViewportSize({ width: view.width, height: Math.max(height, view.height) })
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  )
  const png = await page.screenshot(options)
  await page.setViewportSize(view)
  return png
}

/** The removal question: the first remove button of the people list opens it (kick-confirm.tsx). */
async function openKick(page: Page, item: Case) {
  if (item.state.name !== 'kick') return
  // The people list is the rail's People panel from 700 px, which the fixture opens, and on a phone a sheet.
  await page.getByTestId('kick').first().click()
  await page.getByTestId('kick-dialog').waitFor()
}

/** A round whose scenario seats people who only watch: their card stands under the result, and loads after it. */
function hasWatchers(item: Case): boolean {
  if (item.state.feature !== 'round') return false
  // The narrow layout (a phone, held upright or on its side) draws no watchers' card in the table.
  if (layoutFor(item.width, HEIGHTS[item.width]) === 'narrow') return false
  const round = ROUND_STATES[item.state.name]
  // A watching viewer is a spectator of the room, so the card stands whatever the scenario seats.
  if (round?.watching === true) return true
  return (SCENARIOS.find((one) => one.id === round?.scenario)?.people.spectators.length ?? 0) > 0
}

/**
 * The result card beside the felt load after the felt does, behind an empty box or the table's hidden `data-pending`
 * marker: a shot taken then misses them. A room with no view yet draws neither, behind its status screen. The spectators'
 * card is a lazy chunk of its own, so a round with watchers also waits for the card itself: a shot never misses it.
 */
async function waitForResultCard(page: Page, item: Case) {
  await page.waitForFunction(() => {
    const box = document.querySelector('[data-testid=table-result]')
    if (box === null || box.querySelector('[data-slot="scroll-area"], section') !== null) {
      return document.querySelector('[data-pending]') === null
    }
    const felt = document.querySelector('[data-testid=table] > *')
    return felt === null && document.querySelector('[data-testid=status-screen]') !== null
  })
  if (hasWatchers(item)) await page.getByTestId('spectators').waitFor({ state: 'attached' })
}

/** Settings and Insights open with less than a screen of content: their panel's body does not scroll before a fold is opened. */
async function expectOneScreen(page: Page, item: Case) {
  const { feature, name } = item.state
  if (feature !== 'rail' || (name !== 'insights' && name !== 'settings')) return
  if (item.width !== 1280) return
  await page.getByTestId(name === 'insights' ? 'insights-rounds' : 'settings-room').waitFor()
  const hidden = await page
    .locator('[data-slot="panel-rail-panel"] [data-slot="scroll-area"]')
    .evaluate((viewport) => viewport.scrollHeight - viewport.clientHeight)
  expect(hidden, 'the part of the panel below the screen, in px').toBeLessThanOrEqual(0)
}

// Only a comparison is cut to the pull request's set: a named state wants its whole overflow sweep, the nightly asks for
// all of it (UI_SWEEP=full), and a whole update deletes every baseline no case compared, so it must run every one (prune.ts).
const sweep = process.env['UI_SWEEP'] ?? ''
if (sweep !== '' && sweep !== 'full') throw new Error(`UI_SWEEP=${sweep}: unset or full`)
const full = sweep === 'full' || Boolean(process.env['STATES']) || MODE !== 'test'
const selected = selectCases(full ? ALL_CASES : pullRequestCases(ALL_CASES), process.env['STATES'])
// A name result.ui.ts runs in this mode is its file's to select: the run fails only when neither file holds it.
const pattern = process.env['STATES'] ?? ''
const inResults =
  pattern !== '' && resultNames(MODE === 'shots').some((name) => matchesStates(name, pattern))
if (selected.length === 0 && !inResults)
  throw new Error('STATES=' + process.env['STATES'] + ' matches no case of this run')

for (const item of selected) {
  const name = nameOf(item)
  test(name, { tag: item.shot ? [] : '@sweep' }, async ({ page }) => {
    await mount(page, item)
    await openFeedback(page, item)
    await openBarTip(page, item)
    await openAccess(page, item)
    await openSettings(page, item)
    await openAddress(page, item)
    await openTopics(page, item)
    await openSummary(page, item)
    await openInsights(page, item)
    await openSegment(page, item)
    await openSeatMenu(page, item)
    await openKick(page, item)
    await expectOneScreen(page, item)
    await waitForResultCard(page, item)
    await settled(page)
    if (item.shot || MODE === 'shots') {
      const png = await capture(page, item, join(SHOTS_DIR, `${name}.png`))
      if (item.shot && MODE !== 'shots') {
        markBaseline(`${name}.png`)
        expect.soft(png).toMatchSnapshot(`${name}.png`, COMPARISON)
      }
    }
    // A language changes the words, not the structure: axe runs on the shots and the pseudo-locale.
    if (item.shot || item.locale === 'pseudo') {
      await settled(page)
      await expectAccessible(page, name)
    }
    const overflow = await overflowFindings(page)
    expect
      .soft(
        overflow.map((finding) => `${finding} [locale ${item.locale}, ${item.width} px]`),
        'overflow',
      )
      .toEqual([])
  })
}
