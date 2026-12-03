import type { View } from '@fpp/room-core/types'
import { activeTopicOf, currentRound, distribution, ownSeat } from '@fpp/room-core/view'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useEffect, useState } from 'react'
import { Card } from 'basalt-ui/ui/card'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'

/** The seconds left until `endsAt`, ticking while there is a countdown. */
function useSecondsLeft(endsAt: number | undefined): number | undefined {
  const env = useAppEnv()
  const { timers } = env.ports
  const [now, setNow] = useState(() => timers.now())
  useEffect(() => {
    if (endsAt === undefined) return
    let handle: unknown
    const tick = () => {
      setNow(timers.now())
      handle = timers.setTimeout(tick, 250)
    }
    tick()
    return () => timers.clearTimeout(handle)
  }, [endsAt, timers])
  return endsAt === undefined ? undefined : Math.max(0, Math.ceil((endsAt - now) / 1000))
}

/**
 * The plain room's round controls, docked under the table until v9-room-round builds the round bar: the meter, reveal,
 * the countdown, the result and the final value. The cards are the table's hand.
 */
export function PlainRound() {
  const { view } = useRoomContext()
  return view === null ? null : <Round view={view} />
}

function Round(props: { readonly view: View }) {
  const { t } = useLingui()
  const { state, run } = useRoomContext()
  const { view } = props
  const round = currentRound(view)
  const topic = activeTopicOf(view)
  const me = ownSeat(view)
  const isPlayer = me?.role === 'player'
  const secondsLeft = useSecondsLeft(round.countdown?.endsAt)
  const players = view.seats.filter((seat) => seat.role === 'player').length
  const voted =
    round.votes.length +
    (state.ownVote !== null && !round.votes.some((vote) => vote.seat === view.self) ? 1 : 0)
  const counts = distribution(round.deck, round.votes)
  const topicName = topic?.title ?? t`Untitled topic`
  const roundNo = round.no
  const id = round.id
  const final = topic?.final ?? null
  const finalLabel = final?.label

  return (
    <Card>
      <section
        aria-labelledby="round-heading"
        data-testid="round"
        data-state={round.state}
        className="flex flex-col gap-2 p-4"
      >
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-round replaces it; the end-to-end suite selects it by test id */}
        <h2 id="round-heading">{t`Round ${roundNo}`}</h2>
        <p data-testid="round-topic">{topicName}</p>
        <p data-testid="vote-meter">
          {plural(players, {
            one: `${voted} of # player voted`,
            other: `${voted} of # players voted`,
          })}
        </p>
        {round.state === 'voting' ? (
          <>
            {isPlayer ? null : <p>{t`You are watching. Become a player to vote.`}</p>}
            {isPlayer ? (
              // oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-round replaces it; the end-to-end suite selects it by test id
              <button
                type="button"
                data-testid="clear-vote"
                onClick={() => void run({ type: 'poker.clearVote', payload: { round: id } })}
              >
                {t`Clear my vote`}
              </button>
            ) : null}
            {isPlayer ? (
              // oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-round replaces it; the end-to-end suite selects it by test id
              <button
                type="button"
                data-testid="reveal"
                onClick={() => void run({ type: 'poker.reveal', payload: { round: id } })}
              >
                {t`Reveal cards`}
              </button>
            ) : null}
            {secondsLeft === undefined ? null : (
              <p role="timer" data-testid="countdown">
                {plural(secondsLeft, {
                  one: 'Revealing in # second',
                  other: 'Revealing in # seconds',
                })}{' '}
                {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-round replaces it; the end-to-end suite selects it by test id */}
                <button
                  type="button"
                  data-testid="cancel-reveal"
                  onClick={() => void run({ type: 'poker.cancelReveal', payload: { round: id } })}
                >
                  {t`Cancel the reveal`}
                </button>
              </p>
            )}
          </>
        ) : (
          <>
            <ul data-testid="result">
              {counts.map((count) => {
                const votes = count.count
                return (
                  <li key={count.label} data-testid="result-card" data-card={count.label}>
                    {count.label} {plural(votes, { one: '# vote', other: '# votes' })}
                  </li>
                )
              })}
            </ul>
            {final === null ? null : (
              <p data-testid="final-value-result" data-card={final.label}>
                {t`Final value ${finalLabel}`}
              </p>
            )}
            <fieldset aria-label={t`Set the final value`} data-testid="final-values">
              {round.deck.cards.map((card) => (
                // oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-round replaces it; the end-to-end suite selects it by test id
                <button
                  key={card.label}
                  type="button"
                  data-testid="final-value"
                  data-card={card.label}
                  onClick={() =>
                    void run({ type: 'poker.settle', payload: { round: id, card: card.label } })
                  }
                >
                  {card.label}
                </button>
              ))}
            </fieldset>
            {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-round replaces it; the end-to-end suite selects it by test id */}
            <button
              type="button"
              data-testid="revote"
              onClick={() => void run({ type: 'poker.revote', payload: { round: id } })}
            >
              {t`Vote again`}
            </button>
          </>
        )}
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-round replaces it; the end-to-end suite selects it by test id */}
        <button
          type="button"
          data-testid="next-topic"
          onClick={() => void run({ type: 'topic.next', payload: { round: id } })}
        >
          {t`Next topic`}
        </button>
      </section>
    </Card>
  )
}
