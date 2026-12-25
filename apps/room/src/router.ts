import { createRouter, lazyRouteComponent, type RouterHistory } from '@tanstack/react-router'
import { routerDefaults } from 'basalt-ui/router'
import { RoutePending } from './components/route-pending.tsx'
import { routeErrorLoad } from './shell/room-parts.ts'
import { routeTree } from './routeTree.gen.ts'

/**
 * The app's router; a test passes a memory history, the page uses the browser's. `caught` is told once of whatever a
 * route's boundary catches.
 */
export function createAppRouter(options: {
  readonly history?: RouterHistory
  readonly caught: (error: unknown) => void
}) {
  const { history, caught } = options
  const defaults = routerDefaults()
  const router = createRouter({
    routeTree,
    ...defaults.options,
    defaultOnCatch: (error) => caught(error),
    defaultPendingComponent: RoutePending,
    // Lazy: their basalt-ui page parts are not part of the entry, which the budget counts.
    defaultErrorComponent: lazyRouteComponent(routeErrorLoad, 'RouteError'),
    defaultNotFoundComponent: lazyRouteComponent(
      () => import('./features/lobby/not-found.tsx'),
      'NotFound',
    ),
    // An unknown path under a room is the app's not-found page, never one inside the room's frame (which would connect).
    notFoundMode: 'root',
    ...(history === undefined ? {} : { history }),
  })
  defaults.bind(router)
  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
