import type { RoundView, Topic } from '@fpp/room-core/types'
import { distribution } from '@fpp/room-core/view'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { useRoomContext } from '../../shell/room-context.tsx'

/**
 * The revealed votes and the final value as plain controls under the bar. The picked table shows both in its result
 * card and its Decide group, but the end-to-end suite reads the round's result and sets the final value by these ids
 * (e2e/TESTIDS.md), so they stay until a row moves them onto the table with the suite.
 */
export function TableResult(props: {
  readonly round: RoundView
  readonly topic: Topic | undefined
  /** In a phone's sheet: the table's own card shows the votes there, and every card to settle on is a thumb's target. */
  readonly touch?: boolean
}) {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const { round } = props
  const final = props.topic?.final ?? null
  const finalLabel = final?.label
  const id = round.id
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-2">
      {props.touch === true ? null : (
        <ul data-testid="result" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {distribution(round.deck, round.votes).map((count) => {
            const label = count.label
            const votes = count.count
            return (
              <li key={label} data-testid="result-card" data-card={label}>
                {plural(votes, { one: `${label}: # vote`, other: `${label}: # votes` })}
              </li>
            )
          })}
        </ul>
      )}
      {final === null ? null : (
        <p data-testid="final-value-result" data-card={final.label} className="font-semibold">
          {t`Final value ${finalLabel}`}
        </p>
      )}
      <fieldset
        aria-label={t`Set the final value`}
        data-testid="final-values"
        className={props.touch === true ? 'flex flex-wrap gap-x-3 gap-y-4' : 'flex flex-wrap gap-1'}
      >
        {round.deck.cards.map((card) => (
          <Button
            key={card.label}
            size={props.touch === true ? 'md' : 'sm'}
            className={props.touch === true ? 'min-w-11' : undefined}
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
