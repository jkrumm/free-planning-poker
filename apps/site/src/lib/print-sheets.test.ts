import { expect, test } from 'bun:test'
import { DECKS, SPECIAL_CARDS } from '@fpp/room-core/types'
import { printSheets, sheetPdf } from './print-sheets.ts'

const points = 72 / 25.4
// What an office or home printer can reliably print inside: nothing closer to the paper's edge than 10 mm.
const safeMargin = 10 * points
const papers = { a4: [595.28, 841.89], letter: [612, 792] } as const

const text = (sheet: (typeof printSheets)[number]) => new TextDecoder().decode(sheetPdf(sheet))

test('there is a sheet for each of the two decks on A4 and on Letter', () => {
  expect(printSheets.map((sheet) => sheet.file)).toEqual([
    'planning-poker-cards-fibonacci-a4',
    'planning-poker-cards-fibonacci-letter',
    'planning-poker-cards-t-shirt-a4',
    'planning-poker-cards-t-shirt-letter',
  ])
})

test.each(printSheets)(
  '$file holds the deck of room-core once per person, for four people',
  (sheet) => {
    const expected = [...DECKS[sheet.deck].cards, ...SPECIAL_CARDS].map((card) => card.label)
    const pages = text(sheet).split('\nstream\n').slice(1)
    expect(pages).toHaveLength(4)
    for (const page of pages) {
      // The comment before each card names it; the large label in its middle is what the reader sees.
      const cards = [...page.matchAll(/^% card (.+)$/gm)].map((match) => match[1])
      expect(cards).toEqual(expected)
      const faces = [...page.matchAll(/\/F1 72 Tf [\d. ]+ Td \((.+?)\) Tj/g)].map(
        (match) => match[1],
      )
      expect(faces).toEqual(expected.filter((label) => label !== '☕'))
    }
  },
)

test.each(printSheets)('$file keeps every cut line inside what a printer prints', (sheet) => {
  const pdf = text(sheet)
  const [width, height] = papers[sheet.paper]
  expect(pdf).toContain(`/MediaBox [0 0 ${width} ${height}]`)
  const boxes = [...pdf.matchAll(/^([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) re S$/gm)]
  expect(boxes.length).toBeGreaterThan(0)
  for (const [, x, y, w, h] of boxes) {
    expect(Number(x)).toBeGreaterThanOrEqual(safeMargin)
    expect(Number(y)).toBeGreaterThanOrEqual(safeMargin)
    expect(Number(x) + Number(w)).toBeLessThanOrEqual(width - safeMargin)
    expect(Number(y) + Number(h)).toBeLessThanOrEqual(height - safeMargin)
  }
})

test.each(printSheets)('$file has a cross-reference table that points at its objects', (sheet) => {
  const pdf = text(sheet)
  const bytes = sheetPdf(sheet)
  const start = Number(/startxref\n(\d+)/.exec(pdf)?.[1])
  const ascii = new TextDecoder('latin1')
  expect(ascii.decode(bytes.slice(start, start + 4))).toBe('xref')
  const offsets = [...pdf.matchAll(/^(\d{10}) 00000 n $/gm)].map((match) => Number(match[1]))
  offsets.forEach((offset, index) => {
    expect(ascii.decode(bytes.slice(offset, offset + 8))).toStartWith(`${index + 1} 0 obj`)
  })
})
