/**
 * What the room's size budget counts (docs/v9/evidence/budgets.md): the static entry, which is the shell's module script
 * and every chunk it preloads. A language's catalogue, a route and a table load on demand and are not part of it.
 * Read by apps/room/.size-limit.js; `make size-room` is the gate.
 */

/** kB are thousands, as Vite and size-limit print them (docs/v9/ENGINEERING.md, Targets). */
export const ENTRY_LIMIT = '180 kB'

/** The files the shell loads at once: its module script and the chunks it preloads. */
export function entryFiles(shell: string): string[] {
  const names = [
    ...shell.matchAll(/<(?:script|link)[^>]*(?:src|href)="\/_room\/([^"]+\.js)"/g),
  ].map((match) => match[1] as string)
  return [...new Set(names)]
}
