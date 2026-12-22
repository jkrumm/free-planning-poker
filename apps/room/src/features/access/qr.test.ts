import { expect, test } from 'bun:test'
import { inviteLink } from './link.ts'
import { qrOf, qrPath } from './qr.ts'

/** The path's rectangles back as squares, row by row. */
function squares(path: string, size: number): boolean[][] {
  const rows = Array.from({ length: size }, () => Array.from({ length: size }, () => false))
  for (const [, x, y, width] of path.matchAll(/M(\d+) (\d+)h(\d+)v1H\1z/g))
    rows[Number(y)]!.fill(true, Number(x), Number(x) + Number(width))
  return rows
}

test('the picture of an invite link is its code square for square, the password in it included', () => {
  const pictures = [null, 'blue sky', 'Tür #1 & 你好'.repeat(3)].map((code) => {
    const { size, dark } = qrOf(
      inviteLink('https://free-planning-poker.com', 'platform-and-infrastructure', code),
    )
    const path = qrPath(dark)
    expect(squares(path, size)).toEqual(dark.map((row) => [...row]))
    return path
  })
  expect(new Set(pictures).size).toBe(pictures.length)
})

test('the path draws each dark module once, a run as one rectangle', () => {
  expect(qrPath([[true, true, false, true], [false], [true]])).toBe(
    'M0 0h2v1H0zM3 0h1v1H3zM0 2h1v1H0z',
  )
})
