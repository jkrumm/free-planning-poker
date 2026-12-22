import { createRootRoute, Outlet, useMatches, useRouterState } from '@tanstack/react-router'
import { AppHeader } from '../features/language/app-header.tsx'
import { NEW } from '../features/lobby/use-new-room.ts'

export const Route = createRootRoute({ component: Root })

/** Every page but a room carries the app's header. A room carries it only while the router loads the first room on
 * screen: the brand paints before the room's code runs, and the join screen takes its place with the same header. A
 * seated room has none, and a new room's own join screen draws its header. */
function Root() {
  const inRoom = useMatches({
    // By the table under a room's address: an address below one that is no page matches the room and not its table.
    select: (matches) => matches.some((match) => match.routeId === '/room/$slug/'),
  })
  const loading = useRouterState({ select: (state) => state.status === 'pending' })
  const seated = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === '/room/$slug/'),
  })
  const onNew = useRouterState({ select: (state) => state.location.pathname === `/room/${NEW}` })
  if (!inRoom) {
    return (
      <div className="@container flex min-h-dvh flex-col">
        <AppHeader />
        <Outlet />
      </div>
    )
  }
  // A sibling, not a wrapper: the room's outlet keeps its place when the header leaves.
  return (
    <>
      {loading && !seated && !onNew ? <AppHeader /> : null}
      <Outlet />
    </>
  )
}
