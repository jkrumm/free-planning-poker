import { createRouter, lazyRouteComponent, type RouterHistory } from '@tanstack/react-router'
import { routerDefaults } from 'basalt-ui/router'
import { RoutePending } from './components/route-pending.tsx'
import { NotFound } from './features/lobby/not-found.tsx'
import { routeTree } from './routeTree.gen.ts'
import type { RoomFeature } from './shell/feature.ts'

/**
 * The app's router; a test passes a memory history, the page uses the browser's. `features` replaces the registry for a
 * test, as the shell's `FeaturesProvider` does; unset, a feature page is looked up in `src/features/index.ts`. `caught`
 * is told once of whatever a route's boundary catches.
 */
export function createAppRouter(options: {
  readonly history?: RouterHistory
  readonly features?: readonly RoomFeature[] | undefined
  readonly caught: (error: unknown) => void
}) {
  const { history, features, caught } = options
  const defaults = routerDefaults()
  const router = createRouter({
    routeTree,
    ...defaults.options,
    context: { features },
    defaultOnCatch: (error) => caught(error),
    defaultPendingComponent: RoutePending,
    // Lazy: its basalt-ui page parts are not part of the entry, which the budget counts.
    defaultErrorComponent: lazyRouteComponent(
      () => import('./components/route-error.tsx'),
      'RouteError',
    ),
    defaultNotFoundComponent: NotFound,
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
