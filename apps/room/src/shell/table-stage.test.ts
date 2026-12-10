import { describe, expect, test } from 'bun:test'
import type { RoundView } from '@fpp/room-core/protocol'
import { stageClockCounts } from './table-stage.tsx'

const countdown = { endsAt: 5_000 } as NonNullable<RoundView['countdown']>

describe("the table stage's clock (the round bar draws the round timer)", () => {
  test('a round timer with no countdown does not move the stage: nothing it draws reads the clock', () => {
    expect(stageClockCounts({ countdown: null, timerEndsAt: 60_000 })).toBe(false)
  })

  test('a reveal countdown moves the stage, which draws its seconds', () => {
    expect(stageClockCounts({ countdown, timerEndsAt: null })).toBe(true)
  })

  test('no round, no clock', () => {
    expect(stageClockCounts(null)).toBe(false)
  })
})
