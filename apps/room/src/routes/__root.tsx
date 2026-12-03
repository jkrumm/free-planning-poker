import { createRootRouteWithContext, Outlet, useMatches } from '@tanstack/react-router'
import { AppHeader } from '../features/language/app-header.tsx'

import type { RoomFeature } from '../shell/feature.ts'

/** What every route's `beforeLoad` receives: a test's registry, else none (the app's own is loaded with the room). */
export interface RouterContext {
  readonly features: readonly RoomFeature[] | undefined
}

export const Route = createRootRouteWithContext<RouterContext>()({ component: Root })

/** Every page but a room carries the app's header; a room draws its own bar. */
function Root() {
  const inRoom = useMatches({
    select: (matches) => matches.some((match) => match.routeId === '/room/$slug'),
  })
  return (
    <>
      {inRoom ? null : <AppHeader />}
      <Outlet />
    </>
  )
}
