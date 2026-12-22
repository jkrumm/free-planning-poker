import { createRootRoute, Outlet, useMatches } from '@tanstack/react-router'
import { AppHeader } from '../features/language/app-header.tsx'

export const Route = createRootRoute({ component: Root })

/** Every page but a room carries the app's header; a room draws its own bar. */
function Root() {
  const inRoom = useMatches({
    // By the table under a room's address: an address below one that is no page matches the room and not its table.
    select: (matches) => matches.some((match) => match.routeId === '/room/$slug/'),
  })
  if (inRoom) return <Outlet />
  return (
    <div className="@container flex min-h-dvh flex-col">
      <AppHeader />
      <Outlet />
    </div>
  )
}
