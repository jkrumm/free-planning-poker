/**
 * The landing page's proof that a vote cannot be seen before the reveal: one round in a real room of this server, over
 * real sockets, read as one seat's browser reads it. The seven voters, their cards and their order are the round the
 * page's table plays (apps/site/src/components/landing/scripts.ts, `roundScript`; the site's test holds both together).
 * `apps/api/scripts/capture-reveal.ts` writes what it returns into the site.
 */
import { DEFAULT_SETTINGS } from '@fpp/room-core/server'
import { parseSlug, type ServerFrame } from '@fpp/room-core/types'
import { join, type TestClient } from './client.ts'
import type { Started } from './harness.ts'

const ROOM = '482913'

/** The seats in join order; seat 0 is the one whose frames are read. */
const NAMES = ['Mara', 'Jonas', 'Aiko', 'Luis', 'Ngozi', 'Émile', 'Priyanka'] as const

/** Who votes what, in order. */
const VOTES = [
  [1, '5'],
  [3, '8'],
  [0, '5'],
  [2, '13'],
  [4, '5'],
  [5, '3'],
  [6, '8'],
] as const

export type RevealCapture = {
  /** Every frame the reader's socket received before the reveal, as sent; the seat token is cut. */
  readonly before: readonly ServerFrame[]
  /** The frame that turned the cards, as sent. */
  readonly reveal: ServerFrame
}

export async function captureReveal(server: Started): Promise<RevealCapture> {
  const slug = parseSlug(ROOM)
  if (slug === undefined) throw new Error(`not a slug: ${ROOM}`)
  server.rooms.put(slug, { settings: { ...DEFAULT_SETTINGS, revealCountdown: 0 } })
  const clients: TestClient[] = []
  try {
    for (const name of NAMES) clients.push((await join(server.url(ROOM), { name })).client)
    const reader = clients[0]!
    const welcome = reader.frames.find((frame) => frame.frame === 'welcome')
    if (welcome?.frame !== 'welcome') throw new Error('the reader got no welcome')
    const round = welcome.view.activity.current
    for (const [index, [seat, card]] of VOTES.entries()) {
      clients[seat]!.send({
        frame: 'cmd',
        id: `v${index}`,
        type: 'poker.vote',
        payload: { round, card },
      })
      await reader.next(
        'evt',
        (frame) => frame.type === 'poker.voted' && frame.payload.seat === seat,
      )
    }
    reader.send({ frame: 'cmd', id: 'r', type: 'poker.reveal', payload: { round } })
    const reveal = await reader.next('evt', (frame) => frame.type === 'poker.revealed')
    return {
      before: reader.frames
        .slice(0, reader.frames.indexOf(reveal))
        .map((frame) => (frame.frame === 'welcome' ? { ...frame, seatToken: '…' } : frame)),
      reveal,
    }
  } finally {
    for (const client of clients) client.close()
  }
}
