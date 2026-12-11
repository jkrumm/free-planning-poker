import { expect, test } from 'bun:test'
import { BESIDE_PX, besideOf } from './layout.ts'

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
  // The limits basalt-ui's PanelRail publishes (a panel is 320 to 560 px and leaves 720 px beside its 56 px strip), held
  // against besideOf alone; the part's own widths are read in a browser (test/ui/rail-feel.ui.ts).
  for (let container = 1280; container <= 2560; container += 8) {
    const stage = container - 56 - 32 - Math.min(Math.max(container - 56 - 720, 320), 560)
    expect(besideOf(stage)).toBe(true)
  }
})
