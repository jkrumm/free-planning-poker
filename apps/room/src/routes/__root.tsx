import { createRootRoute, Outlet, useMatches, useRouterState } from '@tanstack/react-router'
import { AppHeader } from '../features/language/app-header.tsx'

export const Route = createRootRoute({ component: Root })

/** A room page: `/room/<slug>`, or `/room/new`, whose join screen draws its own header. */
function isRoomPage(pathname: string | undefined): boolean {
  const [, page, slug] = (pathname ?? '').split('/')
  return page === 'room' && slug !== undefined && slug !== ''
}

/** Every page but a room carries the app's header. A room carries it only while the router loads it, and not once a
 * room page is on screen: the brand paints before the room's code runs, and the join screen takes its place with the
 * same header. A seated room has none. */
function Root() {
  const inRoom = useMatches({
    // By the table under a room's address: an address below one that is no page matches the room and not its table.
    select: (matches) => matches.some((match) => match.routeId === '/room/$slug/'),
  })
  const loading = useRouterState({ select: (state) => state.status === 'pending' })
  const roomOnScreen = useRouterState({
    select: (state) => isRoomPage(state.resolvedLocation?.pathname),
  })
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
      {loading && !roomOnScreen ? <AppHeader /> : null}
      <Outlet />
    </>
  )
}
