/**
 * What a browser's error may say about itself: its type and its stack frames, never its message, which can quote what a
 * person typed. A frame keeps its function and the path, line and column of its script: no origin, no query and no
 * fragment (an access code rides there), and a room's path is `/room/:slug`.
 */
import type { ErrorCause } from './names.ts'
import { LOG_LIMITS } from './otlp.ts'
import { TYPE_NAME } from './shapes.ts'

const MAX_FRAMES = 30

/** The paths that name a room. */
const ROOM_PATH = /^(\/room|\/api\/rooms|\/api\/ws)\/[^/]+/

// V8 puts where the eval was called before the place in the evaluated script: `(eval at f (url:1:2), <anonymous>:3:4)`.
const V8_EVAL_ORIGIN = /\(eval at .*\), /
// Gecko writes it after the script's path: `/a.js line 3 > eval:1:2`, the place in the evaluated script last.
const GECKO_EVAL = /^.* line \d+ > (?:eval|Function)$/

function frameOf(line: string): string | undefined {
  const text = line.trim().replace(V8_EVAL_ORIGIN, '(')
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
    .replace(GECKO_EVAL, '<anonymous>')
    .replace(ROOM_PATH, '$1/:slug')
  const place = `${path}:${position[1]}:${position[2]}`
  return name === '' || name === 'at' ? `at ${place}` : `at ${name.slice(0, 100)} (${place})`
}

// V8's header: one line that ends in ": " before the message. A Gecko or WebKit frame holds an @.
const V8_HEADER = /^[^@\n]*: $/

/** The stack without V8's header, which holds the message; Firefox and Safari stacks have none. */
function withoutHeader(stack: string, message: string): string {
  const at = message === '' ? -1 : stack.indexOf(message)
  if (at === -1) return stack
  const rest = stack.slice(at + message.length)
  const header = at === 0 ? /^(\r?\n|$)/.test(rest) : V8_HEADER.test(stack.slice(0, at))
  return header ? rest : stack
}

// What the browsers and Vite put first in their messages. A chunk's comes first: Chrome's also begins "Failed to fetch".
const CAUSES: readonly (readonly [ErrorCause, readonly string[]])[] = [
  [
    'chunk',
    [
      'Failed to fetch dynamically imported module',
      'error loading dynamically imported module',
      'Importing a module script failed',
      'Unable to preload CSS',
    ],
  ],
  ['network', ['Failed to fetch', 'NetworkError when attempting to fetch', 'Load failed']],
]

/** The error's frames as one string, empty where it has none. */
export function framesOf(error: Error): string {
  const stack = typeof error.stack === 'string' ? error.stack : ''
  // Chrome's stack opens with the message, which may span lines that look like frames.
  const message = typeof error.message === 'string' ? error.message : ''
  const lines = withoutHeader(stack, message).split('\n')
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
  return TYPE_NAME.test(error.name) ? error.name : 'Error'
}

/** Why an error that left no frame failed, from the start of its message; the message itself is never sent. */
export function causeOf(error: unknown): ErrorCause {
  const message = error instanceof Error && typeof error.message === 'string' ? error.message : ''
  const found = CAUSES.find(([, starts]) => starts.some((start) => message.startsWith(start)))
  return found?.[0] ?? 'other'
}
