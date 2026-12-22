import { useRoomContext } from '../../shell/room-context.tsx'
import { NoRoom } from './no-room.tsx'

/** The room's screen of an address no room holds, to a device that has a name. */
export function NoRoomScreen() {
  const { slug, room } = useRoomContext()
  // Another address opens a client of its own; the one asked for is still this one's to join.
  return <NoRoom slug={slug} onMade={room.rejoin} />
}
