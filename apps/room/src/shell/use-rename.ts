import { parseSeatName } from '@fpp/room-core/types'
import { useAppEnv } from '../app-env.tsx'
import { useRoomContext } from './room-context.tsx'

/**
 * Renames the own seat, in the profile this device keeps and in the room. A name the room's rule refuses changes
 * nothing: the forms say why while it is typed.
 */
export function useRename() {
  const env = useAppEnv()
  const { run } = useRoomContext()
  return (typed: string) => {
    const name = parseSeatName(typed)
    if (name === undefined) return
    const profile = env.store.profile.get()
    if (profile !== null) env.store.profile.set({ ...profile, name })
    void run({ type: 'seat.rename', payload: { name } })
  }
}
