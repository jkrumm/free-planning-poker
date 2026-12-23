/**
 * Every v1 room address asked of a v9 origin: a room's number and, where it has one, its name as `parseV1Address` maps
 * it, each sent to `GET /api/rooms/<address>`. An answer `held` or `released` is the room; `free` is a v1 link that
 * leads nowhere. Reads `<number>\t<hex of name>` lines on stdin, as `scripts/v1-addresses.sh` selects them from v1's
 * MariaDB, and prints counts only: no address, name or id leaves this process. `make v1-addresses ORIGIN=<origin>`.
 */

import { parseV1Address } from '../packages/room-core/src/values.ts'

export type V1Addresses = {
  /** Distinct addresses, numbers first. */
  readonly addresses: readonly string[]
  readonly numbers: number
  readonly names: number
  /** Names `parseV1Address` maps to no address: the importer skips them too. */
  readonly unmappable: number
  /** Rooms whose number is missing or not a positive integer: the importer skips them too. */
  readonly badNumbers: number
}

const fromHex = (hex: string): string =>
  new TextDecoder().decode(
    Uint8Array.from(hex.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16)),
  )

/** The addresses of v1's rooms from lines of `<number>\t<hex of name or empty>`. */
export function addressesOf(lines: readonly string[]): V1Addresses {
  const numbers = new Set<string>()
  const names = new Set<string>()
  let named = 0
  let unmappable = 0
  let badNumbers = 0
  for (const line of lines) {
    if (line.trim() === '') continue
    const [number = '', hex = ''] = line.split('\t')
    if (/^\d+$/.test(number.trim()) && Number(number.trim()) > 0)
      numbers.add(String(Number(number.trim())))
    else badNumbers += 1
    if (hex.trim() === '') continue
    named += 1
    const address = parseV1Address(fromHex(hex.trim()))
    if (address === undefined) unmappable += 1
    else names.add(address)
  }
  const addresses = [...new Set([...numbers, ...names])]
  return { addresses, numbers: numbers.size, names: named, unmappable, badNumbers }
}

export type Answer = 'room' | 'free' | 'other'

/** What `GET /api/rooms/<address>` said, retrying a 429 after its Retry-After. */
export async function ask(input: {
  readonly origin: string
  readonly address: string
  readonly fetch?: typeof fetch
  readonly wait?: (ms: number) => Promise<void>
}): Promise<Answer> {
  const get = input.fetch ?? fetch
  const wait =
    input.wait ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)))
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const response = await get(`${input.origin}/api/rooms/${encodeURIComponent(input.address)}`)
    if (response.status === 429) {
      await wait(Math.min(60, Number(response.headers.get('retry-after') ?? '1') || 1) * 1000)
      continue
    }
    if (response.status !== 200) return 'other'
    const body = (await response.json()) as { readonly state?: string }
    if (body.state === 'held' || body.state === 'released') return 'room'
    return body.state === 'free' ? 'free' : 'other'
  }
  return 'other'
}

/** Asks every address, a few at a time, and counts the answers. */
export async function check(input: {
  readonly origin: string
  readonly addresses: readonly string[]
  readonly fetch?: typeof fetch
  readonly parallel?: number
}): Promise<Record<Answer, number>> {
  const counts: Record<Answer, number> = { room: 0, free: 0, other: 0 }
  let next = 0
  const worker = async () => {
    while (next < input.addresses.length) {
      const address = input.addresses[next] ?? ''
      next += 1
      counts[
        await ask({ origin: input.origin, address, ...(input.fetch ? { fetch: input.fetch } : {}) })
      ] += 1
    }
  }
  await Promise.all(Array.from({ length: input.parallel ?? 4 }, worker))
  return counts
}

if (import.meta.main) {
  const origin = (process.argv[2] ?? '').replace(/\/$/, '')
  if (!/^https:\/\/[a-z0-9.-]+$/.test(origin)) {
    console.log('usage: v1-addresses.ts <https origin> < lines')
    process.exit(2)
  }
  const v1 = addressesOf((await Bun.stdin.text()).split('\n'))
  const counts = await check({ origin, addresses: v1.addresses })
  console.log(
    `v1 addresses of ${origin}: ${v1.addresses.length} (${v1.numbers} numbers, ${v1.names} names, ${v1.unmappable} names with no address, ${v1.badNumbers} rooms with no number)`,
  )
  console.log(`answered with a room: ${counts.room}`)
  console.log(`free: ${counts.free}`)
  console.log(`other answer: ${counts.other}`)
  process.exit(
    counts.free + counts.other + v1.unmappable + v1.badNumbers === 0 && v1.addresses.length > 0
      ? 0
      : 1,
  )
}
