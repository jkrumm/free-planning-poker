/**
 * What every screen of the polish suite is held to: the document does not scroll sideways, no text is clipped,
 * ellipsised or wider than its box, every name of the people list wraps, and axe finds nothing serious or critical. The
 * one cut the overflow check allows, a name on a table plate whose whole name the people list shows, is counted apart.
 * Findings are collected, not thrown, so a run names every screen that fails, and written with the counts to
 * e2e/polish/results.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { overflowFindings } from '@fpp/test-kit/overflow'
import { CONTAINERS } from '@fpp/table/scenarios'
import { settle } from '../arena/support.ts'
import { closeSettings, openSettings, unfoldSettings } from '../suite/room.ts'

export const OUT = resolve(import.meta.dirname, 'results')
export const FULL = process.env['POLISH'] === 'full'
/** `POLISH_SHOTS=<pattern>`: also keep a picture of every screen whose name matches. */
const SHOTS = process.env['POLISH_SHOTS']

export const LANGUAGES = ['en', 'de', 'es', 'fr', 'zh', 'pt-BR'] as const
export type Language = (typeof LANGUAGES)[number]

export type Variant = {
  readonly container: (typeof CONTAINERS)[number]['id']
  readonly theme: 'light' | 'dark'
  readonly motion: 'full' | 'reduced'
  readonly language: Language
}

export const nameOf = (state: string, variant: Variant) =>
  [state, variant.container, variant.language, variant.theme, variant.motion].join('~')

/** The width class the room takes at each container's width (docs/v9/UX.md, Layout by size). */
const LAYOUTS = { phone: 'narrow', laptop: 'wide', wall: 'wide' } as const

const sizeOf = (container: Variant['container']) => {
  const found = CONTAINERS.find((candidate) => candidate.id === container)!
  return { width: found.width, height: found.height }
}

/** The language, chosen as a person does it: the settings sheet of the room. */
export async function speak(page: Page, language: Language): Promise<void> {
  if ((await page.locator('html').getAttribute('lang')) === language) return
  await openSettings(page)
  await unfoldSettings(page, 'device')
  await page.getByTestId('language').selectOption(language)
  await expect(page.locator('html')).toHaveAttribute('lang', language)
  await closeSettings(page)
}

export async function dress(page: Page, variant: Variant): Promise<void> {
  await page.setViewportSize(sizeOf(variant.container))
  await page.emulateMedia({
    colorScheme: variant.theme,
    reducedMotion: variant.motion === 'reduced' ? 'reduce' : 'no-preference',
  })
  // The room lays itself out a frame or more after the resize: what is read before that belongs to the last screen.
  await expect(page.getByTestId('room')).toHaveAttribute('data-layout', LAYOUTS[variant.container])
}

/** The names of the people list that would be cut instead of wrapping. */
const unwrapped = (page: Page) =>
  page.locator('[data-testid=seats] [data-testid=seat-name]').evaluateAll((names) =>
    names
      .filter((name) => {
        const style = getComputedStyle(name)
        return style.whiteSpace === 'nowrap' || style.textOverflow === 'ellipsis'
      })
      .map((name) => `seat-name does not wrap: ${name.textContent}`),
  )

export async function findingsOf(page: Page): Promise<readonly string[]> {
  await settle(page)
  const overflow = await overflowFindings(page)
  const { violations } = await new AxeBuilder({ page }).analyze()
  const axe = violations
    .filter((finding) => finding.impact === 'serious' || finding.impact === 'critical')
    .flatMap((finding) =>
      finding.nodes.map((node) => `axe ${finding.impact} ${finding.id}: ${node.target.join(' ')}`),
    )
  return [...overflow, ...(await unwrapped(page)), ...axe]
}

export type Screens = {
  /** Holds the page as it stands to the rules, under this name. */
  readonly look: (state: string, variant: Variant) => Promise<void>
  /** Writes what was seen and fails with every finding. */
  readonly report: () => void
}

export function screens(page: Page, report: string): Screens {
  const seen: string[] = []
  const found: { screen: string; finding: string }[] = []
  const plateCuts: string[] = []
  return {
    look: async (state, variant) => {
      const screen = nameOf(state, variant)
      const findings = await findingsOf(page)
      seen.push(screen)
      const strict = await overflowFindings(page, { cutPlates: 'findings' })
      if (strict.some((finding) => !findings.includes(finding))) plateCuts.push(screen)
      for (const finding of findings) found.push({ screen, finding })
      if (findings.length > 0 || (SHOTS !== undefined && new RegExp(SHOTS).test(screen)))
        await page.screenshot({
          path: join(OUT, 'shots', `${screen}.png`),
          animations: 'disabled',
          caret: 'hide',
          fullPage: true,
        })
    },
    report: () => {
      mkdirSync(OUT, { recursive: true })
      writeFileSync(
        join(OUT, `${report}.json`),
        `${JSON.stringify({ screens: seen.length, findings: found, plateCuts }, null, 2)}\n`,
      )
      expect(found.map(({ screen, finding }) => `${screen}: ${finding}`)).toEqual([])
    },
  }
}
