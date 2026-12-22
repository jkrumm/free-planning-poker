/**
 * A sliding window of submissions per client and over all clients (v1's `feedback.ts`, kept: three per client and 30
 * overall within 10 minutes). A submission counts from the moment it is let through, whether or not its upstream then
 * answers, because it cost the upstream a call. In memory, per process: a restart or a second process starts empty,
 * and the overall cap is what bounds a client that forges its key. A null client (`clientIp` in `ws/edge.ts` cannot
 * tell it apart) meets the overall cap alone.
 */
export type RateLimit = {
  /** Seconds until the client may try again, or undefined and the attempt is counted. */
  readonly take: (client: string | null) => number | undefined
}

const WINDOW_MS = 10 * 60 * 1000
const PER_CLIENT = 3
const OVERALL = 30

export function createRateLimit(options: {
  readonly now: () => number
  readonly perClient?: number
  readonly overall?: number
  readonly windowMs?: number
}): RateLimit {
  const perClient = options.perClient ?? PER_CLIENT
  const overall = options.overall ?? OVERALL
  const windowMs = options.windowMs ?? WINDOW_MS
  const byClient = new Map<string, number[]>()
  let all: number[] = []

  return {
    take(client) {
      const now = options.now()
      const live = (stamps: readonly number[]) => stamps.filter((stamp) => now - stamp < windowMs)
      all = live(all)
      // Every key is swept, so a client that never returns leaves nothing behind.
      for (const [key, stamps] of byClient) {
        const kept = live(stamps)
        if (kept.length === 0) byClient.delete(key)
        else byClient.set(key, kept)
      }
      const mine = client === null ? [] : (byClient.get(client) ?? [])
      const oldest =
        client !== null && mine.length >= perClient
          ? mine[0]
          : all.length >= overall
            ? all[0]
            : undefined
      if (oldest !== undefined) return Math.max(1, Math.ceil((oldest + windowMs - now) / 1000))
      // With no overall cap, the list over all clients is never read.
      if (Number.isFinite(overall)) all.push(now)
      if (client !== null) byClient.set(client, [...mine, now])
      return undefined
    },
  }
}

/** Different room addresses one client may ask for within the window, by lookup and by upgrade together. */
export const ADDRESSES_PER_CLIENT = 100

export type AddressLimit = {
  /** Seconds until the client may ask for a new address, or undefined and the address is counted. */
  readonly ask: (client: string | null, address: string) => number | undefined
}

/**
 * How many different addresses a client asks for within the window, so nobody walks through the numbers. An address
 * asked for within it is free, however often: a team behind one line reloads its room as it likes. A null client
 * cannot be told apart and is not counted. In memory, per process, like `createRateLimit`.
 */
export function createAddressLimit(options: { readonly now: () => number }): AddressLimit {
  /** When each client last asked for each address. Both maps are in order of the last question, the oldest first. */
  const byClient = new Map<string, Map<string, number>>()
  const expired = (stamp: number | undefined, now: number) =>
    stamp === undefined || now - stamp >= WINDOW_MS

  return {
    ask(client, address) {
      if (client === null) return undefined
      const now = options.now()
      const asked = byClient.get(client) ?? new Map<string, number>()
      for (const [old, stamp] of asked) {
        if (!expired(stamp, now)) break
        asked.delete(old)
      }
      const [oldest] = asked.values()
      if (!asked.has(address) && asked.size >= ADDRESSES_PER_CLIENT && oldest !== undefined)
        return Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000))
      asked.delete(address)
      asked.set(address, now)
      byClient.delete(client)
      byClient.set(client, asked)
      // A client that never returns leaves nothing behind.
      for (const [key, stamps] of byClient) {
        if (!expired([...stamps.values()].at(-1), now)) break
        byClient.delete(key)
      }
      return undefined
    },
  }
}
