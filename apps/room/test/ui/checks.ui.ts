/**
 * The checks check: a planted label that overflows is found and named, a planted contrast violation is found, and
 * the same screen without them has neither. A helper that stops finding fails here, not silently in every case.
 */
import { expect, test } from '@playwright/test'
import { accessibilityFindings } from './axe.ts'
import { STATES } from './cases.ts'
import { mount } from './mount.ts'
import { overflowFindings } from './overflow.ts'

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

test('the pseudo-locale brackets and lengthens every message, and motion follows the case', async ({
  page,
}) => {
  await mount(page, { ...SCREEN, motion: 'full' })
  await expect(page.getByTestId('join-room')).toHaveText(/^\[.+õ.*\]$/)
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(
    false,
  )
})
