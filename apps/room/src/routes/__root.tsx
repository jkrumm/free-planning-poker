import { createRootRoute, Outlet, useMatches } from '@tanstack/react-router'
import { AppHeader } from '../features/language/app-header.tsx'

export const Route = createRootRoute({ component: Root })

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
