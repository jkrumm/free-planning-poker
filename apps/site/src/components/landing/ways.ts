/**
 * The ways into a room from the landing page, as data (docs/v9/UX.md, Flows): where the join field leads, and the
 * rooms this device came back from. Pure: the stored text and the clock arrive as arguments, and `ways.client.ts`
 * wires them to the page.
 *
 * The site may not import `@fpp/room-client` (boundaries.toml), so `recentRooms` reads the value its
 * `createLocalStore` writes under `fpp:v9:recent` by itself. `recent.fixture.json` is a value written by the room
 * client's own code (`packages/room-client/test/landing-recent.test.ts` proves it), and `ways.test.ts` reads it here.
 */
import { parseSlug, parseV1Address, type Slug } from '@fpp/room-core/types'

/** The storage key of the rooms this device visited (docs/v9/ARCHITECTURE.md, Client). */
export const RECENT_KEY = 'fpp:v9:recent'
/** The schema version of that value this reader knows; another reads as no rooms. */
const RECENT_SCHEMA = 1
/** An unpinned room nobody visited for this long is dropped, as the room client's list drops it. */
const RECENT_KEEP_MS = 182 * 86_400_000
/** How many rooms "Back to" shows. */
export const BACK_TO = 3

/** `/room/new` creates a room, so the word is no room's address. */
const RESERVED = 'new'
const DIGITS = /^\d+$/
const SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i
const ROOM_PATH = /^\/room\/([^/]+)\/?$/

/** Where the join field leads: the address and, from a link, its fragment as it was written. */
export type JoinTarget = { readonly slug: Slug; readonly fragment: string }

/** A pasted link: any URL whose path is `/room/<address>`, with or without its scheme (the room's join field's rule). */
function targetOfLink(text: string): JoinTarget | undefined {
  const absolute = SCHEME.test(text)
    ? text
    : text.startsWith('/')
      ? `https://link.invalid${text}`
      : `https://${text}`
  try {
    const url = new URL(absolute)
    const segment = ROOM_PATH.exec(url.pathname)?.[1]
    if (segment === undefined) return undefined
    const slug = parseV1Address(decodeURIComponent(segment))
    return slug === undefined || slug === RESERVED
      ? undefined
      : { slug, fragment: url.hash.slice(1) }
  } catch {
    // Neither a URL nor a well-formed escape: no link.
    return undefined
  }
}

/**
 * What a person typed or pasted into the join field: a link (its fragment kept), a six-digit number with or without
 * spaces, or a name (docs/v9/ARCHITECTURE.md, Room model). The same reading as the room's own join field.
 */
export function parseJoin(input: string): JoinTarget | undefined {
  const text = input.trim()
  if (text.includes('/')) return targetOfLink(text)
  const digits = text.replaceAll(/\s/g, '')
  const slug = parseSlug(DIGITS.test(digits) ? digits : text)
  return slug === undefined || slug === RESERVED ? undefined : { slug, fragment: '' }
}

/** The path a join target opens. */
export const joinHref = (target: JoinTarget) =>
  `/room/${target.slug}${target.fragment === '' ? '' : `#${target.fragment}`}`

/** One room of "Back to": the link (a locked room's password in its fragment) and what it is called. */
export type RecentLink = { readonly href: string; readonly name: string }

type StoredRoom = {
  slug: Slug
  name: string | null
  code: string | null
  pinned: boolean
  visitedAt: number
}

const isRecord = (input: unknown): input is Record<string, unknown> =>
  typeof input === 'object' && input !== null && !Array.isArray(input)

function roomOf(raw: unknown): StoredRoom | undefined {
  if (!isRecord(raw)) return undefined
  const slug = parseSlug(raw['slug'])
  const visitedAt = raw['visitedAt']
  if (slug === undefined || typeof visitedAt !== 'number') return undefined
  return {
    slug,
    name: typeof raw['name'] === 'string' && raw['name'] !== '' ? raw['name'] : null,
    code: typeof raw['code'] === 'string' && raw['code'] !== '' ? raw['code'] : null,
    pinned: raw['pinned'] === true,
    visitedAt,
  }
}

/**
 * The first `limit` rooms of the stored value, in the order the room's list shows them: pinned first, then the latest
 * visit. Nothing for a value that is absent, does not parse or has a schema version this reader does not know.
 */
export function recentRooms(stored: string | null, now: number, limit = BACK_TO): RecentLink[] {
  if (stored === null) return []
  let raw: unknown
  try {
    raw = JSON.parse(stored)
  } catch {
    return []
  }
  if (!isRecord(raw) || raw['v'] !== RECENT_SCHEMA || !Array.isArray(raw['rooms'])) return []
  return raw['rooms']
    .flatMap((entry) => {
      const room = roomOf(entry)
      return room === undefined ? [] : [room]
    })
    .filter((room) => room.pinned || now - room.visitedAt < RECENT_KEEP_MS)
    .toSorted((a, b) => Number(b.pinned) - Number(a.pinned) || b.visitedAt - a.visitedAt)
    .slice(0, limit)
    .map((room) => ({
      href: `/room/${room.slug}${room.code === null ? '' : `#${encodeURIComponent(room.code)}`}`,
      name: room.name ?? room.slug,
    }))
}
