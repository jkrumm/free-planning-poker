/**
 * A run as somebody watching it would tell it: who took a seat, voted, lost the connection, what the network lost or sent
 * twice, when all cards turned and when the server was replaced. It listens beside the checker and draws nothing from the
 * seeded source, so a watched run is the same run.
 */
import type { ConnectionId } from '../runtime/ports.ts'
import type { SeatIndex } from '../values.ts'
import type { Observer } from './network.ts'

type At = { /** Milliseconds since the run began. */ readonly at: number }
type OfSeat = At & { readonly seat: SeatIndex }

export type Moment =
  /** A socket was welcomed: the seat's first, or one that came back. */
  | (OfSeat & { readonly kind: 'seated'; readonly name: string })
  /** The seat's last socket is gone, as the server sees it. */
  | (OfSeat & { readonly kind: 'gone' })
  | (OfSeat & { readonly kind: 'voted' })
  /** One frame to or from this seat never arrived, arrived twice, or was the last before its connection broke. */
  | (OfSeat & { readonly kind: 'lost' | 'doubled' | 'cut' })
  | (At & { readonly kind: 'revealed'; readonly votes: number })
  /** The old server drains and a new one takes the room over. */
  | (At & { readonly kind: 'swapped' })

export type Watcher = {
  readonly observer: Observer
  readonly swapped: () => void
}

/** The checker's observer with a second listener behind it, which tells each moment to `tell`. */
export function watcher(
  inner: Observer,
  now: () => number,
  tell: (moment: Moment) => void,
): Watcher {
  const seats = new Map<ConnectionId, SeatIndex>()

  function gone(conn: ConnectionId) {
    const seat = seats.get(conn)
    if (seat === undefined || !seats.delete(conn)) return
    if (![...seats.values()].includes(seat)) tell({ at: now(), kind: 'gone', seat })
  }

  return {
    swapped: () => tell({ at: now(), kind: 'swapped' }),
    observer: {
      opened: inner.opened,
      received: inner.received,
      sent(conn, frame, text) {
        inner.sent(conn, frame, text)
        if (frame.frame !== 'welcome') return
        seats.set(conn, frame.seat)
        const name = frame.view.seats.find((seat) => seat.index === frame.seat)?.name ?? ''
        tell({ at: now(), kind: 'seated', seat: frame.seat, name })
      },
      published(room, frame) {
        inner.published(room, frame)
        if (frame.frame !== 'evt') return
        if (frame.type === 'poker.voted')
          tell({ at: now(), kind: 'voted', seat: frame.payload.seat })
        if (frame.type === 'poker.revealed')
          tell({ at: now(), kind: 'revealed', votes: frame.payload.votes.length })
      },
      closed(conn, code) {
        inner.closed(conn, code)
        gone(conn)
      },
      lost(conn) {
        inner.lost(conn)
        gone(conn)
      },
      // A frame of a socket that holds no seat yet belongs to nobody the watcher could name.
      faulted(conn, fault) {
        const seat = seats.get(conn)
        if (seat !== undefined) tell({ at: now(), kind: fault, seat })
      },
    },
  }
}
