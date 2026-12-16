/**
 * A W3C Trace Context `traceparent` for one command: version `00`, a 32-hex trace id, a 16-hex parent id and the
 * flag `01` (sampled). The ids guard nothing, so they come from the client's random port, never from a vote, a name
 * or a seat. An id of all zeros is invalid, so its last digit becomes 1 instead of a second draw.
 */
function hexId(random: () => number, length: number): string {
  let id = ''
  for (let i = 0; i < length; i += 1) id += Math.floor(random() * 16).toString(16)
  return /^0+$/.test(id) ? `${id.slice(0, -1)}1` : id
}

export function newTraceparent(random: () => number): string {
  return `00-${hexId(random, 32)}-${hexId(random, 16)}-01`
}
