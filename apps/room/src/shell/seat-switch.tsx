import { currentRound } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { Armchair, Play } from 'lucide-react'
import { swapRole } from './role.ts'
import { useRoomContext } from './room-context.tsx'

/**
 * The switch between player and spectator in the hand's place (docs/v9/UX.md, The room): the table puts it beside the
 * reactions for a player and where the cards would be for a spectator. In a narrow box the reactions' row has room for
 * its icon alone.
 */
export function SeatSwitch(props: { readonly narrow: boolean }) {
  const { t } = useLingui()
  const room = useRoomContext()
  const { self, view } = room
  if (self === undefined || view === null) return null
  const playing = self.role === 'player'
  const label = playing ? t`Spectate` : t`Play`
  // A spectator's switch stands among the cards while people vote, and in the reactions' row once they are up.
  const compact = props.narrow && (playing || currentRound(view).state === 'revealed')
  const Icon = playing ? Armchair : Play
  const swap = () => swapRole(room)
  return compact ? (
    <Button shape="icon" aria-label={label} data-testid="hand-role" onClick={swap}>
      <Icon aria-hidden />
    </Button>
  ) : (
    <Button data-testid="hand-role" onClick={swap}>
      <Icon aria-hidden />
      {label}
    </Button>
  )
}
