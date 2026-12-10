import type { RoundView, Topic } from '@fpp/room-core/types'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { useRoomContext } from '../../shell/room-context.tsx'

/**
 * The final value under the table's result card, in a phone's Room sheet: the sheet lies over the dock, so the felt's
 * decision and its Decide group are out of sight there, and every card to settle on is a thumb's target.
 */
export function TableResult(props: {
  readonly round: RoundView
  readonly topic: Topic | undefined
}) {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const { round } = props
  const final = props.topic?.final ?? null
  const finalLabel = final?.label
  const id = round.id
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-2">
      {final === null ? null : <p className="font-semibold">{t`Final value ${finalLabel}`}</p>}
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
