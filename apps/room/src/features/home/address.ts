import { parseSlug, parseV1Address, type Slug } from '@fpp/room-core/types'

/** `/room/new` creates a room, so the word is no room's address (the API reserves it too). */
const RESERVED = 'new'
const DIGITS = /^\d+$/
const SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i
const ROOM_PATH = /^\/room\/([^/]+)\/?$/

/** Where the join field leads: the address and, from a link, its fragment as it was written. */
export type Target = { readonly slug: Slug; readonly fragment: string }

/** A pasted link: any URL whose path is `/room/<address>`, with or without its scheme. */
function targetOfLink(text: string): Target | undefined {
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

/** What a person typed or pasted into the join field: a link, a number with or without spaces, or a name. */
export function parseJoin(input: string): Target | undefined {
  const text = input.trim()
  if (text.includes('/')) return targetOfLink(text)
  const digits = text.replaceAll(/\s/g, '')
  const slug = parseSlug(DIGITS.test(digits) ? digits : text)
  return slug === undefined || slug === RESERVED ? undefined : { slug, fragment: '' }
}
