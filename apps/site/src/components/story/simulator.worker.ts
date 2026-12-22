/**
 * The room simulator beside the page: it plays the session a reader asks for, or a hundred of them, so that the page stays quick.
 * Created on the first click in simulator.tsx; nothing of it loads before.
 */
import { checkSession, playSession } from './play-session.ts'
import type { Session, Verdict } from './session.ts'

export type Ask =
  | { readonly kind: 'one'; readonly id: number; readonly seed: number; readonly bug: boolean }
  | {
      readonly kind: 'many'
      readonly id: number
      readonly from: number
      readonly count: number
      readonly bug: boolean
    }

export type Answer =
  | { readonly kind: 'one'; readonly id: number; readonly session: Session }
  | { readonly kind: 'many'; readonly id: number; readonly verdict: Verdict }

// The page's tsconfig types the window; in a worker the global posts to the page that made it.
const scope = globalThis as unknown as {
  addEventListener: (type: 'message', heard: (event: { readonly data: Ask }) => void) => void
  postMessage: (answer: Answer, transfer: readonly never[]) => void
}
const tell = (answer: Answer) => scope.postMessage(answer, [])

/** The newest hundred: an older one stops when a reader starts another. */
let latest = 0

async function answer(ask: Ask) {
  if (ask.kind === 'one') {
    tell({ kind: 'one', id: ask.id, session: await playSession(ask.seed, ask.bug) })
    return
  }
  latest = ask.id
  for (let nth = 0; nth < ask.count && latest === ask.id; nth += 1) {
    tell({
      kind: 'many',
      id: ask.id,
      verdict: await checkSession(ask.from + nth, ask.bug),
    })
    // A session never waits for a timer, so without this a message of the page would wait for all hundred.
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

scope.addEventListener('message', ({ data }) => {
  // A failure ends as an error of the worker, which the page hears.
  answer(data).catch((error: unknown) => {
    setTimeout(() => {
      throw error
    }, 0)
  })
})
