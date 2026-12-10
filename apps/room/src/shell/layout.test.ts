import { expect, test } from 'bun:test'
import { BESIDE_PX, besideOf } from './layout.ts'
import { clampWidth } from './panel-rail/panel-store.ts'

test("the round's column stands beside the table from a stage that holds the felt's least width beside it", () => {
  expect(BESIDE_PX).toBe(680)
  expect(besideOf(BESIDE_PX - 1)).toBe(false)
  expect(besideOf(BESIDE_PX)).toBe(true)
  // An iPad Mini upright: 768 px less the rail and the padding.
  expect(besideOf(768 - 56 - 32)).toBe(true)
  // Not measured yet, it is beside, as the layout counts an unmeasured box wide.
  expect(besideOf(0)).toBe(true)
})

test('no panel, at any width it may be dragged to, narrows the stage under the column beside the table', () => {
  for (let container = 1280; container <= 2560; container += 8) {
    const stage = container - 56 - 32 - clampWidth(Number.MAX_SAFE_INTEGER, container)
    expect(besideOf(stage)).toBe(true)
  }
})
