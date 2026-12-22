/**
 * The order of a room's history: its live queue, with every stored topic the queue no longer holds (a closed one the
 * room let go of) kept where it stood. Such a topic follows the nearest topic before it that did not move, so a seat
 * dragging that neighbour elsewhere does not take it along.
 */
export function historyOrder(args: {
  /** Every stored topic of the room, in the order history lists it now. */
  readonly stored: readonly string[]
  /** The live queue as it is now. */
  readonly queue: readonly string[]
}): string[] {
  const place = new Map(args.queue.map((id, index) => [id, index]))
  const unmoved = longestRising(args.stored.flatMap((id) => place.get(id) ?? []))
  const behind = new Map<string | undefined, string[]>()
  let anchor: string | undefined
  for (const id of args.stored) {
    const at = place.get(id)
    if (at === undefined) behind.set(anchor, [...(behind.get(anchor) ?? []), id])
    else if (unmoved.has(at)) anchor = id
  }
  return [
    ...(behind.get(undefined) ?? []),
    ...args.queue.flatMap((id) => [id, ...(behind.get(id) ?? [])]),
  ]
}

/** The members of one longest rising subsequence of distinct numbers. */
function longestRising(values: readonly number[]): ReadonlySet<number> {
  // tails[n]: the smallest value a rising run of length n + 1 ends in.
  const tails: number[] = []
  const before = new Map<number, number | undefined>()
  for (const value of values) {
    let low = 0
    let high = tails.length
    while (low < high) {
      const middle = (low + high) >> 1
      if (tails[middle]! < value) low = middle + 1
      else high = middle
    }
    tails[low] = value
    before.set(value, tails[low - 1])
  }
  const run = new Set<number>()
  for (let value = tails.at(-1); value !== undefined; value = before.get(value)) run.add(value)
  return run
}
