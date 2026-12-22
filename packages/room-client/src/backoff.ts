/** The client's waits, in milliseconds (docs/plan.yaml, v9-room-client, change 2). */
export const WAITS = {
  /** Full jitter: a wait is uniform between 0 and min(cap, base * 2^attempt). */
  backoffBaseMs: 500,
  backoffCapMs: 30_000,
  /** A connection that held this long counts the next loss as a first one. */
  stableMs: 60_000,
  /** After close 4002 the room moves: a uniform wait up to this. */
  drainMaxMs: 2_000,
  /** The status says `reconnecting` only after this long without a connection, unless the device says it is offline. */
  reconnectingAfterMs: 3_000,
  /** A vote with no answer after this long is shown as not sent: nobody else has seen it. */
  unsentAfterMs: 2_000,
  /** A room still `connecting` after this long says so: a network that blocks WebSockets never answers. */
  slowAfterMs: 10_000,
  /** A lookup with no answer after this long is skipped, as a failed one is: the socket says what the room is. */
  lookupMs: 5_000,
  /** A socket with no `welcome` after this long is given up. */
  connectTimeoutMs: 10_000,
  /** A welcomed socket is pinged this often (the server pings every 25 s on its own). */
  pingEveryMs: 15_000,
  /** A ping that no frame follows within this long means the socket is dead. */
  pongWithinMs: 8_000,
  /** A page that becomes visible after this much silence replaces its socket without waiting. */
  staleMs: 30_000,
  /**
   * Subscribers hear of a room's events once none has followed for this long: the frames of one command are one
   * change of the screen.
   */
  notifyQuietMs: 4,
  /** The most an event waits for that, however many follow it: under one animation frame. */
  notifyWithinMs: 16,
  /** A page hidden this long says its seat is away. */
  awayAfterMs: 30_000,
} as const

export function backoffDelay(attempt: number, random: () => number): number {
  const ceiling = Math.min(WAITS.backoffCapMs, WAITS.backoffBaseMs * 2 ** attempt)
  return Math.floor(random() * ceiling)
}

export const drainDelay = (random: () => number): number => Math.floor(random() * WAITS.drainMaxMs)
