import { type FunctionComponent, type ReactNode, useEffect, useSyncExternalStore } from 'react'

/**
 * A part of the room that is a chunk of its own, so it does not load before the first seat (scripts/budget.ts, what
 * loads to the first seat). Once the table is drawn the shell fetches every such part (`prefetchDeferred`), so opening
 * one waits for nothing, and an open room needs neither the network nor the same build on the server to open it. Until
 * a part has loaded, its place stays empty. A fetch that fails never throws into the room and never reloads it: the
 * shell says that a part is missing (`usePartFailure`) and the person reloads when it suits them.
 */
const parts: (() => Promise<void>)[] = []

// By the chunk's own loader (tracked), or by the event of a chunk Vite announced (watchChunkFailures).
const failures = new Map<object, unknown>()
const watchers = new Set<() => void>()
const changed = () => {
  for (const watcher of watchers) watcher()
}
const watch = (watcher: () => void) => {
  watchers.add(watcher)
  return () => void watchers.delete(watcher)
}
const firstFailure = (): unknown => failures.values().next().value

/**
 * Hears every chunk Vite failed to load, also one no `deferred` asked for: basalt-ui's rail fetches its icons and
 * panel itself and draws nothing when that fails. The error still reaches its asker and the error reporting.
 */
export function watchChunkFailures(page: EventTarget): void {
  page.addEventListener('vite:preloadError', (event) => {
    // By the error itself: the chunk's loader, if it has one, takes the entry over and drops it when a later try succeeds.
    const { payload } = event as Event & { readonly payload: object }
    failures.set(payload, payload)
    changed()
  })
}

/** Why a part is missing, outside a component. */
export const partFailure = firstFailure

/** Why a part is missing, while one is. */
export const usePartFailure = (): unknown => useSyncExternalStore(watch, firstFailure)

/**
 * A chunk's loader that owns its failure: a failed try is a missing part, and a later try that succeeds ends it. Every
 * part that can be asked for again loads through one.
 */
export function tracked<Module>(load: () => Promise<Module>): () => Promise<Module> {
  const self = {}
  return async () => {
    try {
      const module = await load()
      failures.delete(self)
      changed()
      return module
    } catch (error) {
      // Takes over the entry Vite's announcement made (watchChunkFailures).
      failures.delete(error as object)
      failures.set(self, error)
      changed()
      throw error
    }
  }
}

type PropsOf<Part> = Part extends (props: infer Props) => ReactNode ? Props : never

export function deferred<
  Name extends string,
  Module extends Readonly<Record<Name, (props: never) => ReactNode>>,
>(load: () => Promise<Module>, name: Name): (props: PropsOf<Module[Name]>) => ReactNode {
  let loaded: FunctionComponent<object> | undefined
  let loading: Promise<void> | undefined
  const chunk = tracked(load)
  const take = async (): Promise<void> => {
    try {
      loaded = (await chunk())[name] as unknown as FunctionComponent<object>
      changed()
    } catch {
      // The next one to want it asks again.
      loading = undefined
    }
  }
  const fetchPart = (): Promise<void> => (loading ??= take())
  const current = () => loaded
  parts.push(fetchPart)
  return function Deferred(props: PropsOf<Module[Name]>) {
    // A store, so every mounted one follows the arrival, whoever asked.
    const Part = useSyncExternalStore(watch, current)
    useEffect(() => {
      void fetchPart()
    }, [])
    return Part === undefined ? null : <Part {...(props as object)} />
  }
}

/** A part that fetches itself (room-parts.ts), loaded with the others. */
export function addPart(fetchPart: () => Promise<void>): void {
  parts.push(fetchPart)
}

/** Fetches every part. */
export function prefetchDeferred(): void {
  for (const fetchPart of parts) void fetchPart()
}

/** Every part, loaded: a component test starts from here, so nothing it opens waits for a file. */
export async function loadDeferred(): Promise<void> {
  // A part's module registers parts of its own as it loads (room-shell.tsx: the palette, which binds the keys).
  for (let loaded = 0; loaded < parts.length;) {
    const more = parts.slice(loaded)
    loaded = parts.length
    await Promise.all(more.map((fetchPart) => fetchPart()))
  }
}
