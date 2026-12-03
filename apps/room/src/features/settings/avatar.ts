/**
 * What an avatar's seed draws: one of a few shapes in one of the chart colours, with a small mark in one of four
 * places. A pure function of the seed, so every screen that draws it draws the same picture.
 */
export const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'hexagon', 'ring'] as const
export const TONES = 5
export const MARKS = 4

export type Avatar = {
  readonly shape: (typeof SHAPES)[number]
  /** 0 to TONES - 1. */
  readonly tone: number
  /** 0 to MARKS - 1. */
  readonly mark: number
}

/** FNV-1a, 32 bits: spreads seeds of any form over the pictures. */
const hash = (text: string): number => {
  let value = 0x81_1c_9d_c5
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index)
    value = Math.imul(value, 0x01_00_01_93)
  }
  return value >>> 0
}

export function avatarOf(seed: string): Avatar {
  const value = hash(seed)
  return {
    shape: SHAPES[value % SHAPES.length]!,
    tone: Math.floor(value / SHAPES.length) % TONES,
    mark: Math.floor(value / (SHAPES.length * TONES)) % MARKS,
  }
}
