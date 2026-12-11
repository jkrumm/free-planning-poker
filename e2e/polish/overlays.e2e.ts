/**
 * What opens over the room on a phone (docs/v9/UX.md, Principles 5: no action is missing at 360 px): the invite panel,
 * the dock's menu, the help menu, the people and every panel's sheet, the settings sheet, the reveal's confirmation and
 * the command palette, held to the same rules as the screens. Six languages nightly, two on a pull request.
 */
import type { Page } from '@playwright/test'
import { expect, expectRevealed, openSettings, test } from '../suite/room.ts'
import { dress, FULL, LANGUAGES, screens, speak, type Variant } from './inspect.ts'
import { scenario, stage } from './stage.ts'

const spoken = FULL ? LANGUAGES : (['en', 'fr'] as const)
// The Room sheet's segments; the summary stands in the Topics panel.
const SEGMENTS = ['people', 'result', 'topics', 'insights']

const segment = (page: Page, id: string) =>
  page.locator(`[data-testid=sheet-segment][data-segment=${id}]`)

/** How much of the viewport's height the sheet covers, once it has come to rest. */
const covered = async (page: Page) => {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState !== 'running'),
  )
  return page
    .getByTestId('panel-sheet')
    .evaluate((sheet) => (innerHeight - sheet.getBoundingClientRect().top) / innerHeight)
}

/** Where the felt and the dock stand: a sheet over the page moves neither. */
const places = (page: Page) =>
  page.evaluate(() =>
    ['phone-felt', 'phone-dock'].map((id) => {
      const box = document.querySelector(`[data-testid=${id}]`)!.getBoundingClientRect()
      return [box.x, box.y, box.width, box.height]
    }),
  )

test('overlays on a phone', async ({ room }) => {
  const set = await stage(room, scenario('9-voting'))
  try {
    const { page } = set.viewer
    const seen = screens(page, 'overlays')
    const gone = () => expect(page.locator('[role=dialog]')).toHaveCount(0)
    for (const language of spoken) {
      const variant: Variant = { container: 'phone', language, theme: 'light', motion: 'reduced' }
      await dress(page, variant)
      await speak(page, language)

      await page.getByTestId('invite').click()
      await expect(page.getByTestId('invite-panel')).toBeVisible()
      await seen.look('invite', variant)
      await page.keyboard.press('Escape')
      await gone()

      for (const menu of ['phone-more', 'help']) {
        await page.getByTestId(menu).click()
        await expect(page.getByRole('menu')).toBeVisible()
        await seen.look(menu, variant)
        await page.keyboard.press('Escape')
        await gone()
      }

      // The people at half, then every segment in the sheet that stays; nothing behind it moves.
      const before = await places(page)
      await page.getByTestId('phone-people').click()
      await expect(page.getByTestId('panel-sheet')).toBeVisible()
      expect(await covered(page), 'people, of the viewport').toBeCloseTo(0.5, 1)
      for (const id of SEGMENTS) {
        await segment(page, id).click()
        await expect(segment(page, id)).toHaveAttribute('aria-selected', 'true')
        expect(await covered(page), `${id} from people, of the viewport`).toBeCloseTo(0.5, 1)
        expect(await places(page), `${id}: felt and dock`).toEqual(before)
        await seen.look(id, variant)
      }
      await page.getByTestId('panel-sheet').getByTestId('open-settings').click()
      await expect(page.getByTestId('settings-sheet')).toBeVisible()
      await seen.look('settings-from-sheet', variant)
      await page.keyboard.press('Escape')
      await gone()
      expect(await places(page), 'closed: felt and dock').toEqual(before)

      // A key opens its segment at full, as a `?panel=` link does.
      for (const [key, id] of [
        ['t', 'topics'],
        ['i', 'insights'],
      ] as const) {
        await page.keyboard.press(key)
        await expect(segment(page, id)).toHaveAttribute('aria-selected', 'true')
        expect(await covered(page), `${id} by its key, of the viewport`).toBeCloseTo(0.9, 1)
        await page.keyboard.press('Escape')
        await gone()
      }

      await page.getByTestId('help').click()
      await page.getByTestId('help-feedback').click()
      await expect(page.locator('[role=dialog]')).toBeVisible()
      await seen.look('feedback', variant)
      await page.keyboard.press('Escape')
      await gone()

      await openSettings(page)
      await expect(page.getByTestId('settings-sheet')).toBeVisible()
      await seen.look('settings', variant)
      await page.keyboard.press('Escape')
      await gone()

      await page.getByTestId('reveal').click()
      await expect(page.getByTestId('confirm-reveal')).toBeVisible()
      await seen.look('confirm-reveal', variant)
      await page.getByTestId('reveal-cancel').click()
      await gone()

      await page.keyboard.press('ControlOrMeta+k')
      await expect(page.locator('[role=dialog]')).toBeVisible()
      await seen.look('palette', variant)
      await page.keyboard.press('Escape')
      await gone()
    }
    // After the reveal the strip's outcome opens the result at half on this phone (a third of 640 px holds one cut row,
    // shell/sheets.tsx), and a link opens its segment at full.
    await set.operator.send('poker.reveal', { round: set.operator.round() })
    await expectRevealed(page)
    const revealed = await places(page)
    await page.getByTestId('phone-outcome').click()
    await expect(page.getByTestId('result')).toBeVisible()
    expect(await covered(page), 'the result, of the viewport').toBeCloseTo(1 / 2, 1)
    expect(await places(page), 'the result: felt and dock').toEqual(revealed)
    await seen.look('revealed-result', {
      container: 'phone',
      language: spoken.at(-1)!,
      theme: 'light',
      motion: 'reduced',
    })
    // By basalt's slot, not its name: the sheet speaks the last language of the loop, six of them nightly.
    await page.getByTestId('panel-sheet').locator('[data-slot=sheet-close]').click()
    await gone()
    for (const id of ['topics', 'insights']) {
      await page.goto(`${new URL(page.url()).pathname}?panel=${id}`)
      await expect(segment(page, id)).toHaveAttribute('aria-selected', 'true')
      expect(await covered(page), `?panel=${id}, of the viewport`).toBeCloseTo(0.9, 1)
      await page.keyboard.press('Escape')
      await gone()
    }
    seen.report()
  } finally {
    set.close()
  }
})
