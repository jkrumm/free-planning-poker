/**
 * The planning poker cards to print (/guides/printable-cards): one PDF per deck and paper size, one page per person,
 * written here as plain PDF from room-core's DECKS. No library: a card is a rectangle and a label in Helvetica, which
 * every PDF reader has, and the break card's cup is drawn as a path. The sheets hold no words, so one file serves every
 * language. pages/print/[sheet].pdf.ts writes them in the build.
 */
import { BREAK, DECKS, SPECIAL_CARDS, type BuiltInDeckId, type Card } from '@fpp/room-core/types'

export type Paper = 'a4' | 'letter'

export type PrintSheet = { file: string; deck: BuiltInDeckId; paper: Paper }

/** In points, 72 to the inch. */
const papers: Readonly<Record<Paper, readonly [number, number]>> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
}

const millimetre = 72 / 25.4
// Three by three cards of 60 x 84 mm leave at least 13 mm to the edge of either paper, more than a printer cuts off.
const cardWidth = 60 * millimetre
const cardHeight = 84 * millimetre
const columns = 3
const people = 4

export const printSheets: readonly PrintSheet[] = (['fibonacci', 't-shirt'] as const).flatMap(
  (deck) =>
    (['a4', 'letter'] as const).map((paper) => ({
      file: `planning-poker-cards-${deck}-${paper}`,
      deck,
      paper,
    })),
)

// Advance widths of Helvetica Bold in thousandths of the size, for the characters a sheet's labels hold.
const widths: Readonly<Record<string, number>> = {
  '0': 556,
  '1': 556,
  '2': 556,
  '3': 556,
  '4': 556,
  '5': 556,
  '6': 556,
  '7': 556,
  '8': 556,
  '9': 556,
  L: 611,
  M: 833,
  S: 667,
  X: 667,
  '?': 611,
}

const widthOf = (label: string, size: number) =>
  label.split('').reduce((sum, character) => {
    const width = widths[character]
    if (width === undefined) throw new Error(`no width for "${character}" of the card "${label}"`)
    return sum + (width * size) / 1000
  }, 0)

// PDF coordinates to a hundredth of a point.
const at = (value: number) => String(Math.round(value * 100) / 100)

const write = (label: string, size: number, x: number, y: number) =>
  `BT /F1 ${size} Tf ${at(x)} ${at(y)} Td (${label}) Tj ET`

/** A coffee cup, `size` points wide, centred on x and y: a body, a handle and two lines of steam. */
function cup(x: number, y: number, size: number): string {
  const p = (dx: number, dy: number) => `${at(x + dx * size)} ${at(y + dy * size)}`
  return [
    `q ${at(size * 0.09)} w 1 J 1 j`,
    `${p(-0.4, 0.1)} m ${p(0.25, 0.1)} l ${p(0.25, -0.2)} l ${p(0.25, -0.34)} ${p(0.14, -0.4)} ${p(0, -0.4)} c`,
    `${p(-0.15, -0.4)} l ${p(-0.29, -0.4)} ${p(-0.4, -0.34)} ${p(-0.4, -0.2)} c h S`,
    `${p(0.25, 0.02)} m ${p(0.5, 0.04)} ${p(0.5, -0.24)} ${p(0.23, -0.22)} c S`,
    `${p(-0.2, 0.22)} m ${p(-0.3, 0.3)} ${p(-0.1, 0.34)} ${p(-0.2, 0.44)} c S`,
    `${p(0.05, 0.22)} m ${p(-0.05, 0.3)} ${p(0.15, 0.34)} ${p(0.05, 0.44)} c S Q`,
  ].join('\n')
}

/** One card with its lower left corner at x and y: the cut line, the label in the middle and small in two corners. */
function drawCard(card: Card, x: number, y: number): string {
  const centreX = x + cardWidth / 2
  const centreY = y + cardHeight / 2
  const inset = 4 * millimetre
  const parts = [
    `% card ${card.label}`,
    `${at(x)} ${at(y)} ${at(cardWidth)} ${at(cardHeight)} re S`,
  ]
  // A half turn about the card's centre puts the second corner upside down at the lower right.
  const turned = `-1 0 0 -1 ${at(2 * centreX)} ${at(2 * centreY)} cm`
  if (card.label === BREAK.label) {
    const small = 16
    const corner = cup(x + inset + small / 2, y + cardHeight - inset - small / 2, small)
    parts.push(cup(centreX, centreY, 70), corner, `q ${turned}`, corner, 'Q')
  } else {
    const size = 72
    const small = 16
    const corner = write(card.label, small, x + inset, y + cardHeight - inset - small * 0.72)
    parts.push(
      // Helvetica's capitals and digits are 0.72 of the size high.
      write(card.label, size, centreX - widthOf(card.label, size) / 2, centreY - size * 0.36),
      corner,
      `q ${turned}`,
      corner,
      'Q',
    )
  }
  return parts.join('\n')
}

function drawPage(cards: readonly Card[], paper: Paper): string {
  const [width, height] = papers[paper]
  const rows = Math.ceil(cards.length / columns)
  const left = (width - columns * cardWidth) / 2
  const top = (height + rows * cardHeight) / 2
  return [
    '0.5 w 0 G 0 g',
    ...cards.map((card, index) =>
      drawCard(
        card,
        left + (index % columns) * cardWidth,
        top - (Math.floor(index / columns) + 1) * cardHeight,
      ),
    ),
  ].join('\n')
}

/** The sheet as the bytes of a PDF 1.4 file: a page per person, each with the whole deck. */
export function sheetPdf({ deck, paper }: PrintSheet): Uint8Array<ArrayBuffer> {
  const cards = [...DECKS[deck].cards, ...SPECIAL_CARDS]
  const [width, height] = papers[paper]
  const encoder = new TextEncoder()
  const page = drawPage(cards, paper)
  // Objects 1 to 3 are the catalogue, the page tree and the font; then a page and its content per person.
  const pageIds = Array.from({ length: people }, (_, index) => 4 + 2 * index)
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${people} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    ...pageIds.flatMap((id) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${id + 1} 0 R >>`,
      `<< /Length ${encoder.encode(page).length} >>\nstream\n${page}\nendstream`,
    ]),
  ]
  let file = '%PDF-1.4\n'
  const offsets = objects.map((object, index) => {
    const offset = encoder.encode(file).length
    file += `${index + 1} 0 obj\n${object}\nendobj\n`
    return offset
  })
  const xref = encoder.encode(file).length
  file += [
    'xref',
    `0 ${objects.length + 1}`,
    '0000000000 65535 f ',
    ...offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n `),
    'trailer',
    `<< /Size ${objects.length + 1} /Root 1 0 R >>`,
    'startxref',
    String(xref),
    '%%EOF',
    '',
  ].join('\n')
  return encoder.encode(file)
}
