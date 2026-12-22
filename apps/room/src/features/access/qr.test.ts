import { expect, test } from 'bun:test'
import jsQR from 'jsqr'
import { inviteLink } from './link.ts'
import { QUIET, qrOf, qrPath } from './qr.ts'

/** What a camera sees: four pixels a module, dark on light, with the quiet zone round it. */
function read(text: string): string | undefined {
  const { size, dark } = qrOf(text)
  const scale = 4
  const side = (size + 2 * QUIET) * scale
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255)
  for (let y = 0; y < side; y += 1)
    for (let x = 0; x < side; x += 1)
      if (dark[Math.floor(y / scale) - QUIET]?.[Math.floor(x / scale) - QUIET])
        pixels.fill(0, (y * side + x) * 4, (y * side + x) * 4 + 3)
  return jsQR(pixels, side, side)?.data
}

test('a camera reads the very link, the password in its fragment included', () => {
  for (const code of [null, 'blue sky', 'Tür #1 & 你好'.repeat(3)]) {
    const link = inviteLink('https://free-planning-poker.com', 'platform-and-infrastructure', code)
    expect(read(link)).toBe(link)
  }
})

test('the path draws each dark module once, a run as one rectangle', () => {
  expect(qrPath([[true, true, false, true], [false], [true]])).toBe(
    'M0 0h2v1H0zM3 0h1v1H3zM0 2h1v1H0z',
  )
})
