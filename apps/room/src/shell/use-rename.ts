import { useAppEnv } from '../app-env.tsx'
import { useRoomContext } from './room-context.tsx'

/** Renames the own seat, in the profile this device keeps and in the room. A name of spaces alone changes nothing. */
export function useRename() {
  const env = useAppEnv()
  const { run } = useRoomContext()
  return (typed: string) => {
    const name = typed.trim()
    if (name === '') return
    const profile = env.store.profile.get()
    if (profile !== null) env.store.profile.set({ ...profile, name })
    void run({ type: 'seat.rename', payload: { name } })
  }
}
