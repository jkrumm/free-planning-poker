/**
 * The invite link: the room's address, and in a locked room the password in its fragment, percent-encoded
 * (docs/v9/ARCHITECTURE.md, Room model: the lock). A fragment is never sent to a server; the other direction, from
 * the fragment to the password, is the one function in `src/shell/use-room.ts`.
 */
export const inviteLink = (origin: string, slug: string, code: string | null): string =>
  `${origin}/room/${slug}${code === null ? '' : `#${encodeURIComponent(code)}`}`
