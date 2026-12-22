import { parseV1Address } from '@fpp/room-core/types'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { RoomDoor } from '../shell/room-door.tsx'

export const Route = createFileRoute('/room/$slug')({
  component: RoomRoute,
  // `?panel=<id>`, the one search key a room reads; the id is checked against the registered panels where it is used.
  validateSearch: (search: Record<string, unknown>): { panel?: string } =>
    typeof search['panel'] === 'string' ? { panel: search['panel'] } : {},
})

/** `/room/<slug>`, and `/room/new`, which is the same page while its room is made. */
function RoomRoute() {
  const { slug: typed } = Route.useParams()
  // Read once, as the server reads it for the link's preview: in lower case, a v1 name mapped to the one it has now.
  const slug = parseV1Address(typed) ?? typed.toLowerCase()
  const { panel } = Route.useSearch()
  return (
    <RoomDoor slug={slug} panel={panel ?? null}>
      <Outlet />
    </RoomDoor>
  )
}
