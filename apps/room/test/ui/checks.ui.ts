/**
 * The checks check: a planted label that overflows is found and named, a planted contrast violation is found, and
 * the same screen without them has neither. A helper that stops finding fails here, not silently in every case.
 */
import { expect, test } from '@playwright/test'
import { accessibilityFindings } from './axe.ts'
import { STATES } from './cases.ts'
import { mount } from './mount.ts'
import { overflowFindings } from '@fpp/test-kit/overflow'

const SCREEN = {
  state: STATES.find((state) => state.name === 'name')!,
  width: 360,
  theme: 'light',
  locale: 'pseudo',
} as const

/** Runs in the page: appends a label with this test id and style to the screen. */
const plant = (label: { readonly id: string; readonly style: string; readonly text: string }) => {
  const added = document.createElement('p')
  added.dataset['testid'] = label.id
  added.setAttribute('style', label.style)
  added.textContent = label.text
  document.querySelector('main')!.append(added)
}

test('the overflow check names a planted label by its test id', async ({ page }) => {
  await mount(page, SCREEN)
  expect(await overflowFindings(page)).toEqual([])
  const kinds = [
    ['planted-ellipsis', 'width:80px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis'],
    ['planted-wide', 'width:80px;white-space:nowrap'],
    ['planted-screen', 'white-space:nowrap;position:absolute;left:300px'],
  ] as const
  for (const [id, style] of kinds)
    await page.evaluate(plant, { id, style, text: 'a label far too long' })
  const findings = (await overflowFindings(page)).join('\n')
  for (const [id] of kinds) expect(findings).toContain(id)
  expect(findings).toContain('planted-ellipsis: ellipsised')
})

test('axe finds a planted contrast violation as color-contrast', async ({ page }) => {
  await mount(page, SCREEN)
  expect((await accessibilityFindings(page)).failing).toEqual([])
  await page.evaluate(plant, {
    id: 'planted-faint',
    style: 'color:#bbb;background:#fff',
    text: 'faint',
  })
  expect((await accessibilityFindings(page)).failing.join('\n')).toContain('serious color-contrast')
})

/** The fonts of the pinned image that hold Han glyphs; basalt-ui's own stack names the platforms' ones. */
const HAN_FONTS = /Noto Sans (CJK|SC)|Source Han|WenQuanYi|PingFang|Microsoft YaHei/

test('Chinese text renders with glyphs of an installed font, not as fallback boxes', async ({
  page,
}) => {
  await mount(page, { ...SCREEN, locale: 'zh' })
  const label = page.getByTestId('join-room')
  const text = (await label.innerText()).trim()
  expect(text).toMatch(/^\p{Script=Han}+$/u)
  const session = await page.context().newCDPSession(page)
  await session.send('DOM.enable')
  await session.send('CSS.enable')
  const { root } = await session.send('DOM.getDocument', { depth: -1 })
  const { nodeId } = await session.send('DOM.querySelector', {
    nodeId: root.nodeId,
    selector: '[data-testid=join-room]',
  })
  const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId })
  const han = fonts.filter((font) => HAN_FONTS.test(font.familyName))
  expect({ fonts: fonts.map((font) => font.familyName), glyphs: sum(han) }).toMatchObject({
    glyphs: Array.from(text).length,
  })
})

const sum = (fonts: readonly { readonly glyphCount: number }[]) =>
  fonts.reduce((total, font) => total + font.glyphCount, 0)

test('the pseudo-locale brackets and lengthens every message, and motion follows the case', async ({
  page,
}) => {
  await mount(page, { ...SCREEN, motion: 'full' })
  await expect(page.getByTestId('join-room')).toHaveText(/^\[.+õ.*\]$/)
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(
    false,
  )
})
