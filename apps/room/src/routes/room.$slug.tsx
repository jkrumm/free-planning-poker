import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useState } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { JoinScreen } from '../shell/join.tsx'
import { RoomShell } from '../shell/room-shell.tsx'

export const Route = createFileRoute('/room/$slug')({
  component: RoomRoute,
  // `?panel=<id>`, the one search key a room reads; the id is checked against the registered panels where it is used.
  validateSearch: (search: Record<string, unknown>): { panel?: string } =>
    typeof search['panel'] === 'string' ? { panel: search['panel'] } : {},
})

/** `/room/<slug>`: a name first, on a device without one, then the room's frame around the table or a feature's page. */
function RoomRoute() {
  const env = useAppEnv()
  const { slug } = Route.useParams()
  const { panel } = Route.useSearch()
  const [named, setNamed] = useState(() => env.store.profile.get() !== null)
  if (!named)
    return (
      <JoinScreen
        slug={slug}
        onJoin={(name) => {
          env.store.profile.set({ name, avatar: env.newAvatar() })
          setNamed(true)
        }}
      />
    )
  return (
    <RoomShell slug={slug} panel={panel ?? null}>
      <Outlet />
    </RoomShell>
  )
}
