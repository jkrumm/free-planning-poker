/**
 * Makes the table's eight samples, so each is this repository's own work and carries no third party's licence
 * (packages/table/src/sounds/README.md). Pure arithmetic with a fixed noise seed: a second run writes the same bytes.
 *
 *   bun packages/table/scripts/sounds.ts
 */
import { join } from 'node:path'

const RATE = 22_050

let seed = 1
const noise = () => {
  seed = (seed * 48_271) % 2_147_483_647
  return seed / 1_073_741_824 - 1
}

type Voice = (t: number) => number

/** A struck note: a sine and a soft octave that die away. */
const note =
  (hz: number, from: number, decay: number, loud: number): Voice =>
  (t) => {
    const since = t - from
    if (since < 0) return 0
    const rise = Math.min(1, since / 0.004)
    const wave = Math.sin(2 * Math.PI * hz * since) + 0.25 * Math.sin(4 * Math.PI * hz * since)
    return loud * rise * Math.exp(-since / decay) * wave
  }

/** A card on felt: a short filtered brush of noise. */
const brush = (decay: number, loud: number, smooth: number): Voice => {
  let held = 0
  return (t) => {
    held += (noise() - held) * smooth
    return loud * Math.min(1, t / 0.002) * Math.exp(-t / decay) * held
  }
}

/** One 16-bit mono WAV of the voices summed, faded to silence at its end. */
function wav(seconds: number, voices: readonly Voice[]): Uint8Array {
  const samples = Math.round(seconds * RATE)
  const bytes = new DataView(new ArrayBuffer(44 + samples * 2))
  const text = (at: number, value: string) =>
    new TextEncoder().encode(value).forEach((byte, nth) => bytes.setUint8(at + nth, byte))
  text(0, 'RIFF')
  bytes.setUint32(4, 36 + samples * 2, true)
  text(8, 'WAVEfmt ')
  bytes.setUint32(16, 16, true)
  bytes.setUint16(20, 1, true)
  bytes.setUint16(22, 1, true)
  bytes.setUint32(24, RATE, true)
  bytes.setUint32(28, RATE * 2, true)
  bytes.setUint16(32, 2, true)
  bytes.setUint16(34, 16, true)
  text(36, 'data')
  bytes.setUint32(40, samples * 2, true)
  for (let nth = 0; nth < samples; nth += 1) {
    const t = nth / RATE
    const fade = Math.min(1, (seconds - t) / 0.02)
    const value = voices.reduce((sum, voice) => sum + voice(t), 0) * fade
    bytes.setInt16(44 + nth * 2, Math.round(Math.max(-1, Math.min(1, value)) * 32_767), true)
  }
  return new Uint8Array(bytes.buffer)
}

// Each longer than 0.1 s, so its file stays over Vite's inline limit of 4 kB and out of the script.
const SAMPLES = {
  placed: () => wav(0.11, [brush(0.018, 0.55, 0.45), note(190, 0, 0.02, 0.2)]),
  reveal: () =>
    wav(0.36, [brush(0.07, 0.4, 0.2), note(392, 0.05, 0.09, 0.16), note(587.33, 0.11, 0.09, 0.14)]),
  consensus: () =>
    wav(0.9, [
      note(523.25, 0, 0.22, 0.16),
      note(659.25, 0.09, 0.22, 0.15),
      note(783.99, 0.18, 0.24, 0.14),
      note(1046.5, 0.29, 0.28, 0.12),
    ]),
  // The room has decided: one low, soft note, under the chime of a consensus.
  decided: () => wav(0.42, [note(261.63, 0, 0.13, 0.12)]),
  poke: () => wav(0.28, [note(880, 0, 0.04, 0.24), note(880, 0.12, 0.05, 0.22)]),
  joined: () => wav(0.32, [note(440, 0, 0.08, 0.17), note(659.25, 0.09, 0.1, 0.15)]),
  // Somebody else's card: the own card's brush, further off.
  voted: () => wav(0.12, [brush(0.014, 0.18, 0.3), note(165, 0, 0.018, 0.05)]),
  ready: () => wav(0.3, [note(783.99, 0, 0.06, 0.07), note(1174.66, 0.08, 0.09, 0.06)]),
}

for (const [name, make] of Object.entries(SAMPLES)) {
  seed = 1
  await Bun.write(join(import.meta.dir, '../src/sounds', `${name}.wav`), make())
}
