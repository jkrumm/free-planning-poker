import { expect, test } from 'bun:test'
import { avatarOf, MARKS, SHAPES, TONES } from './avatar.ts'

test('a seed draws one picture, and seeds spread over every shape, colour and mark', () => {
  expect(avatarOf('3f9a01bc')).toEqual(avatarOf('3f9a01bc'))
  const pictures = Array.from({ length: 2000 }, (_, i) => avatarOf(`seed-${i}`))
  expect(new Set(pictures.map((picture) => picture.shape)).size).toBe(SHAPES.length)
  expect(new Set(pictures.map((picture) => picture.tone))).toEqual(
    new Set(Array.from({ length: TONES }, (_, i) => i)),
  )
  expect(new Set(pictures.map((picture) => picture.mark))).toEqual(
    new Set(Array.from({ length: MARKS }, (_, i) => i)),
  )
})
