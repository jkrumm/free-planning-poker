/**
 * One thumb on a 360 by 640 phone (docs/v9/evidence/room-polish.md, The rule of one thumb), with the page as it opens:
 * - every target's tap area is at least 44 by 44 CSS px, found by hit testing, so an invisible hit area counts and a
 *   neighbour that covers it does not;
 * - every card of the hand is wholly on the screen without scrolling, in its lower two thirds;
 * - reveal (and its confirmation), vote again and next topic come to rest in the lower two thirds with a scroll of at
 *   most one screen;
 * - Invite stands in the header, as docs/v9/UX.md asks, and is held to the size alone.
 */
import type { Locator, Page } from '@playwright/test'
import { settle } from '../arena/support.ts'
import { expect, test } from '../suite/room.ts'
import { FULL, LANGUAGES, speak } from './inspect.ts'
import { scenario, stage } from './stage.ts'

const PHONE = { width: 360, height: 640 }
const TOUCH = { viewport: PHONE, isMobile: true, hasTouch: true }
const TARGET = 44
const ZONE_TOP = PHONE.height / 3

/** The sides of a 44 px square about the element's centre that a tap would not give to the element. */
const missedSides = async (target: Locator) => {
  // A dialog that is still growing in is smaller than it will be.
  await settle(target.page())
  return target.evaluate((element, size) => {
    const box = element.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    // One pixel inside the square: Chrome rounds a point that lies on the edge of two hit areas to either.
    const reach = size / 2 - 1
    const probes = {
      top: [x, y - reach],
      bottom: [x, y + reach],
      start: [x - reach, y],
      end: [x + reach, y],
    } as const
    return Object.entries(probes).flatMap(([side, [px, py]]) => {
      const hit = document.elementFromPoint(px, py)
      if (element.contains(hit)) return []
      const other = hit?.closest('[data-testid]')?.getAttribute('data-testid') ?? hit?.tagName
      return [
        `${side}: ${other ?? 'off the screen'} (button ${Math.round(box.width)}x${Math.round(box.height)} at y ${Math.round(box.top)})`,
      ]
    })
  }, TARGET)
}

async function size(target: Locator, name: string) {
  await target.evaluate((element) => element.scrollIntoView({ block: 'center' }))
  expect.soft(await missedSides(target), `${name}: a 44 px tap misses`).toEqual([])
}

/** The scroll, from the top of the page, that brings the element's centre into the lower two thirds. */
async function swipeTo(page: Page, target: Locator, name: string) {
  await page.evaluate(() => window.scrollTo(0, 0))
  const box = await target.boundingBox()
  if (box === null) throw new Error(`${name} is not on the page`)
  const centre = box.y + box.height / 2
  const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  const needed = Math.max(0, centre - PHONE.height + box.height / 2)
  expect.soft(needed, `${name}: scroll needed, px`).toBeLessThanOrEqual(PHONE.height)
  const scroll = Math.min(room, needed)
  expect.soft(centre - scroll, `${name}: where it rests`).toBeGreaterThanOrEqual(ZONE_TOP)
}

async function hand(page: Page) {
  await page.evaluate(() => window.scrollTo(0, 0))
  const cards = page.getByTestId('card')
  await expect(cards.first()).toBeVisible()
  for (const card of await cards.all()) {
    const label = await card.getAttribute('data-card')
    const box = await card.boundingBox()
    if (box === null) throw new Error(`card ${label} is not on the page`)
    expect.soft(box.y + box.height, `card ${label}: its foot, px`).toBeLessThanOrEqual(PHONE.height)
    expect
      .soft(box.y + box.height / 2, `card ${label}: its centre, px`)
      .toBeGreaterThanOrEqual(ZONE_TOP)
    expect.soft(await missedSides(card), `card ${label}: a 44 px tap misses`).toEqual([])
  }
}

// German wraps the round's two buttons under each other, French has the longest word for the connection.
const spoken = FULL ? LANGUAGES : (['en', 'de', 'fr'] as const)

for (const seats of [5, 30]) {
  test(`thumb: voting at ${seats} seats`, async ({ room }) => {
    const set = await stage(room, scenario(`${seats}-voting`), { contextOptions: TOUCH })
    try {
      const { page } = set.viewer
      for (const language of spoken) {
        await speak(page, language)
        await hand(page)
        await size(page.getByTestId('invite'), `${language} invite`)
        await swipeTo(page, page.getByTestId('reveal'), `${language} reveal`)
        await size(page.getByTestId('reveal'), `${language} reveal`)
        // Players are still thinking, so the reveal asks first.
        await page.getByTestId('reveal').tap()
        for (const answer of ['reveal-confirm', 'reveal-cancel']) {
          const button = page.getByTestId(answer)
          await expect(button).toBeVisible()
          const box = await button.boundingBox()
          expect.soft(box!.y, `${language} ${answer}`).toBeGreaterThanOrEqual(ZONE_TOP)
          expect
            .soft(await missedSides(button), `${language} ${answer}: a 44 px tap misses`)
            .toEqual([])
        }
        await page.getByTestId('reveal-cancel').tap()
        await expect(page.getByTestId('confirm-reveal')).toHaveCount(0)
      }
    } finally {
      set.close()
    }
  })

  test(`thumb: after the reveal at ${seats} seats`, async ({ room }) => {
    const set = await stage(room, scenario(`${seats}-split-reveal`), { contextOptions: TOUCH })
    try {
      const { page } = set.viewer
      for (const language of spoken) {
        await speak(page, language)
        for (const id of ['revote', 'next-topic']) {
          const button = page.getByTestId(id)
          await swipeTo(page, button, `${language} ${id}`)
          await size(button, `${language} ${id}`)
        }
        // The cards to decide on are a group of buttons, each a tap target like the rest.
        const group = page.getByTestId('decide')
        await expect(group).toBeVisible()
        await swipeTo(page, group, `${language} decide`)
        for (const card of await group.getByRole('button').all()) {
          await size(card, `${language} decide ${(await card.textContent())?.trim()}`)
        }
      }
    } finally {
      set.close()
    }
  })
}
