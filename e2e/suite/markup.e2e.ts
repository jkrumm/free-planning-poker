/**
 * The privacy check's search of a page's markup: an icon's path data holds numbers that are no text a person reads, so a
 * value in it is no leak; a value in text is.
 */
import { expect, markupWithoutHand, test, valuesIn } from './room.ts'

const VALUES = ['21', '13', '8'] as const

test('a value inside an icon path is no leak', async ({ page }) => {
  await page.setContent('<body><svg viewBox="0 0 24 24"><path d="M 13 8 L 21 3"/></svg></body>')
  expect(valuesIn(await markupWithoutHand(page), VALUES)).toEqual([])
})

test('a value in text is a leak', async ({ page }) => {
  await page.setContent('<body><p>13</p></body>')
  expect(valuesIn(await markupWithoutHand(page), VALUES)).toEqual(['13'])
})
