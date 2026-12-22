import type { RoundView } from '@fpp/room-core/types'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useFormat } from 'basalt-ui'
import { Button } from 'basalt-ui/ui/button'
import { Ring } from 'basalt-ui/ui/progress'
import { RichTooltip } from 'basalt-ui/ui/tooltip'
import { X } from 'lucide-react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { elapsedOf, secondsUntil } from './round.rules.ts'

/** From here the timer's ring warns. */
const TIMER_WARNS_AT_S = 10

/** How long this round has run, as v1 counted it. */
export function Elapsed(props: { readonly round: RoundView; readonly now: number }) {
  const { t } = useLingui()
  const format = useFormat()
  const time = format.duration(elapsedOf(props.round, props.now), 'clock')
  return (
    <span data-testid="elapsed" className="tabular-nums">
      <span className="sr-only">{t`Time in this round`}</span> {time}
    </span>
  )
}

/** The optional round timer: the room's deadline, counted down. At zero nothing happens by itself. */
export function RoundTimer(props: { readonly round: RoundView; readonly now: number }) {
  const { t } = useLingui()
  const format = useFormat()
  const { startedAt, timerEndsAt } = props.round
  if (timerEndsAt === null) return null
  const total = Math.max(1, Math.round((timerEndsAt - startedAt) / 1000))
  const left = Math.min(total, secondsUntil(timerEndsAt, props.now))
  const time = format.duration(left * 1000, 'clock')
  const over = left === 0
  return (
    <div role="timer" data-testid="timer" data-seconds={left}>
      <Ring
        value={left}
        max={total}
        tone={left <= TIMER_WARNS_AT_S ? 'warn' : 'accent'}
        sentence={over ? t`Time is up` : t`Round timer, ${time} left`}
        beside={
          over
            ? { value: t`Time is up` }
            : { value: time, label: t({ message: 'left', context: 'time remaining' }) }
        }
      />
    </div>
  )
}

/** The strip's clock on a phone: what is left of the round timer, or without one how long the round has run. */
export function StripClock(props: { readonly round: RoundView; readonly now: number }) {
  const { t } = useLingui()
  const format = useFormat()
  const { timerEndsAt, state } = props.round
  if (timerEndsAt === null || state !== 'voting') return <Elapsed {...props} />
  const left = secondsUntil(timerEndsAt, props.now)
  const time = format.duration(left * 1000, 'clock')
  const sentence = left === 0 ? t`Time is up` : t`Round timer, ${time} left`
  return (
    <span
      role="timer"
      aria-label={sentence}
      data-testid="timer"
      data-seconds={left}
      className={left <= TIMER_WARNS_AT_S ? 'font-semibold tabular-nums' : 'tabular-nums'}
    >
      {time}
    </span>
  )
}

/** The countdown to an automatic reveal, and the way any seat stops it where no other part on screen holds one. */
export function RevealCountdown(props: {
  readonly round: RoundView
  readonly now: number
  readonly cancels: boolean
}) {
  const { t } = useLingui()
  const { view, run } = useRoomContext()
  const { countdown, id } = props.round
  if (countdown === null || view === null) return null
  const left = secondsUntil(countdown.endsAt, props.now)
  const sentence = plural(left, { one: 'Revealing in # second', other: 'Revealing in # seconds' })
  return (
    <>
      <div role="timer" data-testid="countdown" className="min-w-0 flex-1">
        <Ring
          value={left}
          max={Math.max(1, view.room.settings.revealCountdown)}
          sentence={sentence}
          beside={{ value: sentence }}
        />
      </div>
      {props.cancels ? (
        <RichTooltip title={t`Cancel the reveal`}>
          <Button
            shape="icon"
            data-testid="cancel-reveal"
            aria-label={t`Cancel the reveal`}
            onClick={() => void run({ type: 'poker.cancelReveal', payload: { round: id } })}
          >
            <X aria-hidden />
          </Button>
        </RichTooltip>
      ) : null}
    </>
  )
}
