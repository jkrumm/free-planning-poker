import type { RoundView } from '@fpp/room-core/types'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { useRoomContext } from '../../shell/room-context.tsx'

/**
 * The cards to settle on under the table's result card, in a phone's Room sheet: the sheet lies over the dock, so its
 * Decide group is out of sight there, and every card is a thumb's target. The result's lead says what was decided.
 */
export function TableResult(props: { readonly round: RoundView }) {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const { round } = props
  const id = round.id
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-2">
      <fieldset
        aria-label={t`Set the final value`}
        data-testid="final-values"
        className="flex flex-wrap gap-x-3 gap-y-4"
      >
        {round.deck.cards.map((card) => (
          <Button
            key={card.label}
            className="min-w-11"
            data-testid="final-value"
            data-card={card.label}
            onClick={() =>
              void run({ type: 'poker.settle', payload: { round: id, card: card.label } })
            }
          >
            {card.label}
          </Button>
        ))}
      </fieldset>
    </div>
  )
}
