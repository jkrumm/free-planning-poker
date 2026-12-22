/**
 * The table's eight samples through Web Audio (a leave plays the joined one lower). Nothing is created or fetched until
 * a person who has sound on touches the page: the context is made (or resumed) inside that gesture, a sample is fetched
 * and decoded on its first use. Nothing loops, and a sound that cannot play is dropped, never queued for later.
 */
const SOURCES = {
  placed: new URL('./sounds/placed.wav', import.meta.url).href,
  voted: new URL('./sounds/voted.wav', import.meta.url).href,
  ready: new URL('./sounds/ready.wav', import.meta.url).href,
  reveal: new URL('./sounds/reveal.wav', import.meta.url).href,
  consensus: new URL('./sounds/consensus.wav', import.meta.url).href,
  decided: new URL('./sounds/decided.wav', import.meta.url).href,
  poke: new URL('./sounds/poke.wav', import.meta.url).href,
  joined: new URL('./sounds/joined.wav', import.meta.url).href,
}

/** A leave has no sample of its own: it is the joined one, played lower. */
export type Sound = keyof typeof SOURCES | 'left'

const LEFT_RATE = 0.7

/** Every sample's gain: half its recorded level, which the owner heard as loud. */
const LEVEL = 0.5

/** Votes arriving within this many seconds of one that sounded are folded into it. */
const FOLD_S = 1

let votedAt = Number.NEGATIVE_INFINITY

let context: AudioContext | null = null
const buffers = new Map<Sound, Promise<AudioBuffer>>()

/** Call inside a user gesture. A browser without Web Audio stays silent. */
export function unlockSound(): void {
  if (typeof AudioContext === 'undefined') return
  try {
    context ??= new AudioContext()
    if (context.state !== 'running') void context.resume().catch(() => undefined)
  } catch {
    context = null
  }
}

function load(audio: AudioContext, sound: keyof typeof SOURCES): Promise<AudioBuffer> {
  const known = buffers.get(sound)
  if (known !== undefined) return known
  const buffer = fetch(SOURCES[sound])
    .then((response) => response.arrayBuffer())
    .then((bytes) => audio.decodeAudioData(bytes))
  buffers.set(sound, buffer)
  return buffer
}

/** Plays a sample `after` seconds from now, if the page has been unlocked. */
export function playSound(sound: Sound, after = 0): void {
  const audio = context
  if (audio === null || audio.state !== 'running') return
  if (sound === 'voted') {
    if (audio.currentTime - votedAt < FOLD_S) return
    votedAt = audio.currentTime
  }
  const at = audio.currentTime + after
  const sample = sound === 'left' ? 'joined' : sound
  load(audio, sample)
    .then((buffer) => {
      const source = audio.createBufferSource()
      source.buffer = buffer
      source.playbackRate.value = sound === 'left' ? LEFT_RATE : 1
      const gain = audio.createGain()
      gain.gain.value = LEVEL
      gain.connect(audio.destination)
      source.connect(gain)
      source.start(Math.max(at, audio.currentTime))
      return true
    })
    // The sample did not arrive: the next time asks again.
    .catch(() => buffers.delete(sample))
}

/** Forgets the context and the samples: for a test, which brings its own `AudioContext`. */
export function resetSound(): void {
  context = null
  votedAt = Number.NEGATIVE_INFINITY
  buffers.clear()
}
