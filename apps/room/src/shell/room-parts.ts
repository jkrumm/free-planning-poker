/**
 * The room's frame and its table, each a chunk of its own: a person who is asked for a name needs neither. The door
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
