/**
 * Runs promise-returning tasks one after another per key: the writes of one room keep their order (its topic row is
 * written before a round that names it), while different rooms do not wait on each other.
 */
export function serialQueue() {
  const tails = new Map<string, Promise<unknown>>()
  return {
    run<A>(key: string, task: () => Promise<A>): Promise<A> {
      const previous = tails.get(key) ?? Promise.resolve()
      const result = previous.then(task, task)
      const tail = result.then(
        () => undefined,
        () => undefined,
      )
      tails.set(key, tail)
      void tail.then(() => tails.get(key) === tail && tails.delete(key))
      return result
    },
    /** Resolves when every task queued so far has ended. */
    idle: (): Promise<void> => Promise.all(tails.values()).then(() => undefined),
  }
}
