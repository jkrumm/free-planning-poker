import { useLingui } from '@lingui/react/macro'
import { notify } from 'basalt-ui'
import { useEffect } from 'react'
import { useAppEnv, type AppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'

/** The pages that have been told: once per load, however many rooms it sits in. */
const told = new WeakSet<AppEnv>()

/** Draws nothing: tells a seated person once that this browser keeps nothing, so a reload loses the seat. */
export function StorageNotice() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { view } = useRoomContext()
  const message = t`This browser keeps nothing for this site. If you reload, you lose your seat.`
  const seated = view !== null
  useEffect(() => {
    if (env.keepsStorage || !seated || told.has(env)) return
    told.add(env)
    notify('info', { message, key: 'storage-blocked' })
  }, [env, seated, message])
  return null
}
