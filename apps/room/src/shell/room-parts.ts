/**
 * The room's frame and its table stage, each a chunk of its own: a person who is asked for a name needs neither. The door
 * fetches both as soon as it has mounted, so they are there when the name is (scripts/budget.ts, what loads before the
 * name field). A chunk that fails to load reaches the route's error page, as the route's own would.
 */
import { lazyRouteComponent } from '@tanstack/react-router'
import { addPart, tracked } from './deferred.tsx'

export const RoomShell = lazyRouteComponent(
  tracked(() => import('./room-shell.tsx')),
  'RoomShell',
)
export const TableStage = lazyRouteComponent(
  tracked(() => import('./table-stage.tsx')),
  'TableStage',
)

export const loadRoom = async (): Promise<void> => {
  await Promise.all([RoomShell.preload?.(), TableStage.preload?.()])
}

addPart(loadRoom)

// The route's error screen (router.ts) is wanted when the network is gone, so it is fetched while there is one. Not by
// `lazyRouteComponent`'s preload, which reloads the page on a chunk that is not there.
/** The error page's part: a chunk that failed is a missing part until a later try loads it (`tracked`). */
export const errorPagePart = (load: () => Promise<unknown>): (() => Promise<void>) => {
  const chunk = tracked(load)
  return async () => {
    try {
      await chunk()
    } catch {
      // The boundary asks again when it is drawn.
    }
  }
}

addPart(errorPagePart(() => import('../components/route-error.tsx')))
