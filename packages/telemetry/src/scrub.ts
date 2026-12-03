/**
 * What a browser's error may say about itself: its type and its stack frames, never its message, which can quote what a
 * person typed. A frame keeps its function and the path, line and column of its script: no origin, no query and no
 * fragment (an access code rides there), and a room's path is `/room/:slug`.
 */
import { LOG_LIMITS } from './otlp.ts'

const MAX_FRAMES = 30

/** The paths that name a room. */
const ROOM_PATH = /^(\/room|\/api\/rooms|\/api\/ws)\/[^/]+/

function frameOf(line: string): string | undefined {
  const text = line.trim()
  const position = /:(\d+):(\d+)\)?$/.exec(text)
  if (position === null) return undefined
  const head = text.slice(0, position.index)
  const scheme = head.search(/[a-z][a-z0-9+.-]*:\/\//i)
  // Chrome writes `at name (url`, Firefox and Safari `name@url`; a script with no URL keeps what stands there.
  const start = scheme === -1 ? Math.max(head.lastIndexOf('('), head.lastIndexOf('@')) + 1 : scheme
  const name = head
    .slice(0, start)
    .replace(/^at\s+/, '')
    .replace(/[\s(@]+$/, '')
  const path = head
    .slice(start)
    .replace(/^at\s+/, '')
    .replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]*/i, '')
    .split(/[?#]/)[0]!
    .replace(ROOM_PATH, '$1/:slug')
  const place = `${path}:${position[1]}:${position[2]}`
  return name === '' || name === 'at' ? `at ${place}` : `at ${name.slice(0, 100)} (${place})`
}

/** The error's frames as one string, empty where it has none. */
export function framesOf(error: Error): string {
  let stack = typeof error.stack === 'string' ? error.stack : ''
  // Chrome's stack opens with the message, which may span lines that look like frames.
  const message = typeof error.message === 'string' ? error.message : ''
  const at = message === '' ? -1 : stack.indexOf(message)
  if (at !== -1) stack = stack.slice(at + message.length)
  const lines = stack.split('\n')
  const chrome = lines.filter((line) => /^\s+at /.test(line))
  const frames = chrome.length > 0 ? chrome : lines.filter((line) => line.includes('@'))
  return frames
    .flatMap((line) => frameOf(line) ?? [])
    .slice(0, MAX_FRAMES)
    .join('\n')
    .slice(0, LOG_LIMITS.stack)
}

/** The error's class name, or the type of what was thrown instead of an error. */
export function typeOf(error: unknown): string {
  if (!(error instanceof Error)) return typeof error
  return /^[A-Za-z0-9_$.]{1,64}$/.test(error.name) ? error.name : 'Error'
}
