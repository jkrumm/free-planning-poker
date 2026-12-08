import { describe, expect, test } from 'bun:test'
import { cpuSlowdown } from './calibration'

describe('cpuSlowdown', () => {
  test("keeps Lighthouse's four times on the reference host", () => {
    expect(cpuSlowdown(3500)).toBe(4)
  })

  test('slows a slower host less and a faster host more, in proportion', () => {
    expect(cpuSlowdown(2500)).toBe(2.86)
    expect(cpuSlowdown(4375)).toBe(5)
  })

  test('stops following a host outside the measured range', () => {
    expect(cpuSlowdown(1000)).toBe(2.5)
    expect(cpuSlowdown(20_000)).toBe(10)
  })

  test('refuses a run without a benchmark index', () => {
    expect(() => cpuSlowdown(Number.NaN)).toThrow('benchmark index')
  })
})
