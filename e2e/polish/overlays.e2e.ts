/**
 * What opens over the room on a phone (docs/v9/UX.md, Principles 5: no action is missing at 360 px): the invite panel,
 * the dock's menu, the help menu, the people and every panel's sheet, the settings sheet, the reveal's confirmation and
 * the command palette, held to the same rules as the screens. Six languages nightly, two on a pull request.
 */
import { expect, openSettings, test } from '../suite/room.ts'
import { dress, FULL, LANGUAGES, screens, speak, type Variant } from './inspect.ts'
import { scenario, stage } from './stage.ts'

const spoken = FULL ? LANGUAGES : (['en', 'fr'] as const)
// The summary stands in the Topics panel.
const PANELS = ['topics', 'insights']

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

      await page.getByTestId('phone-people').click()
      await expect(page.getByTestId('panel-sheet')).toBeVisible()
      await seen.look('people', variant)
      await page.keyboard.press('Escape')
      await gone()

      for (const panel of PANELS) {
        await page.getByTestId('phone-more').click()
        await page.locator(`[data-testid=open-panel][data-panel=${panel}]`).click()
        await expect(page.locator(`[role=dialog]`)).toBeVisible()
        await seen.look(panel, variant)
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
    seen.report()
  } finally {
    set.close()
  }
})
