import { LIMITS } from '@fpp/room-core/types'
import { currentRound } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { Armchair, Play } from 'lucide-react'
import { noSeatFree, swapRole } from './role.ts'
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
  const label = playing ? t`Spectate` : t`Become a player`
  // While people vote a spectator's switch stands among the cards and keeps its word. Once the cards are up a narrow
  // box draws it as its icon too: it stands in the reactions' row then, unless nothing is left to decide.
  const compact = props.narrow && (playing || currentRound(view).state === 'revealed')
  const Icon = playing ? Armchair : Play
  // At a full table the press says why, as People does: the server's refusal alone names no reason.
  const max = LIMITS.players
  const full = t`All ${max} player seats are taken, so you watch as a spectator. Become a player when a seat is free.`
  const swap = () => (noSeatFree(view, self) ? room.showNotice(full) : swapRole(room))
  return compact ? (
    // Not `shape="icon"`: under a finger that one's hit area reaches 8 px past each side, which here is past the row.
    <Button
      className="pointer-coarse:min-w-11"
      aria-label={label}
      data-testid="hand-role"
      onClick={swap}
    >
      <Icon aria-hidden />
    </Button>
  ) : (
    <Button data-testid="hand-role" onClick={swap}>
      <Icon aria-hidden />
      {label}
    </Button>
  )
}
