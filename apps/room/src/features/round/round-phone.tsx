import type { RoundView, Topic, View } from '@fpp/room-core/types'
import { activeTopicOf, currentRound, roundStatus, summarize } from '@fpp/room-core/view'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { cn } from 'basalt-ui/core/cn'
import { Button, Pressable } from 'basalt-ui/ui/button'
import { MenuItem } from 'basalt-ui/ui/menu'
import { ArrowRight, Eye, RotateCcw, Undo2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { tableView } from '../../own-view.ts'
import { useRoomContext } from '../../shell/room-context.tsx'
import { useRoomClock } from '../../shell/use-room-clock.ts'
import { tableMessages } from '../../table-entry.ts'
import { MissingSeats, TableResult } from './after-the-first-seat.ts'
import { RevealConfirm } from './reveal-confirm.tsx'
import { secondsUntil } from './round.rules.ts'
import { StripClock } from './round-clocks.tsx'
import styles from './round.module.css'
import { TopicTitle } from './topic-title.tsx'
import { usePoked, useRoundVoice } from './use-round-voice.ts'

/** The round of the room's view with its status; `null` until the room has sent one. */
function useRound(tick: number | null) {
  const { view, state } = useRoomContext()
  const now = useRoomClock(tick)
  if (view === null) return null
  const round = currentRound(view)
  return { view, round, status: roundStatus(tableView(view, state.ownVote), now) }
}

/**
 * The round's strip on a phone (docs/v9/UX.md, Layout by size): the topic, the clock and the votes in, and after the
 * reveal the outcome, which opens the votes. It is always mounted there, so the reveal's question, the live region's
 * lines and a poke's notice live here.
 */
export function RoundStrip() {
  const { view } = useRoomContext()
  return view === null ? null : <Strip view={view} />
}

function Strip(props: { readonly view: View }) {
  const { t } = useLingui()
  const { state } = useRoomContext()
  const { view } = props
  const round = currentRound(view)
  const topic = activeTopicOf(view)
  const voting = round.state === 'voting'
  const counting = round.countdown !== null || round.timerEndsAt !== null
  const now = useRoomClock(voting ? (counting ? 250 : 1_000) : null)
  const status = roundStatus(tableView(view, state.ownVote), now)
  useRoundVoice(round, status.voters)
  usePoked()
  const roundNo = round.no
  // Only a reveal this strip has seen is waited for; who comes later reads the outcome at once.
  const [watched, setWatched] = useState(voting)
  if (voting && !watched) setWatched(true)
  const voted = status.voted
  const players = status.voters.length
  return (
    <section
      aria-label={t`Round ${roundNo}`}
      data-testid="round"
      data-state={round.state}
      // Its two ways in keep a 44 px hit area in a 40 px strip, so it stands above the bar and the felt.
      className="relative z-1 flex h-10 shrink-0 items-center gap-3 border-b border-border px-3"
    >
      <div className="flex min-w-0 flex-1">
        <TopicTitle topic={topic} compact />
      </div>
      <p className="shrink-0 text-xs text-muted-foreground">
        <StripClock round={round} now={now} />
      </p>
      {/* One width in every phase, so the reveal moves nothing beside it. */}
      <div className="flex w-32 shrink-0 items-center justify-end gap-2">
        {!voting ? (
          <Outcome key={round.id} round={round} topic={topic} watched={watched} />
        ) : round.countdown !== null ? (
          <Countdown round={round} now={now} />
        ) : (
          <p data-testid="vote-meter" className="text-sm font-medium tabular-nums">
            {t`${voted} of ${players}`}
          </p>
        )}
      </div>
      <RevealConfirm round={round} thinking={status.thinking} />
    </section>
  )
}

/** The countdown to an automatic reveal, which any seat may stop: the felt's own button may be scrolled away. */
function Countdown(props: { readonly round: RoundView; readonly now: number }) {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const { countdown, id } = props.round
  if (countdown === null) return null
  const left = secondsUntil(countdown.endsAt, props.now)
  const sentence = plural(left, { one: 'Revealing in # second', other: 'Revealing in # seconds' })
  return (
    <>
      <span role="timer" aria-label={sentence} data-testid="countdown" className="tabular-nums">
        {left}
      </span>
      <Button
        shape="icon"
        data-testid="cancel-reveal"
        aria-label={t`Cancel the reveal`}
        onClick={() => void run({ type: 'poker.cancelReveal', payload: { round: id } })}
      >
        <X aria-hidden />
      </Button>
    </>
  )
}

/** How the round came out; a tap shows the votes and sets the final value. */
function Outcome(props: {
  readonly round: RoundView
  readonly topic: Topic | undefined
  /** The cards turned while the strip was on screen: no result before its card. */
  readonly watched: boolean
}) {
  const { i18n } = useLingui()
  const { openPanel } = useRoomContext()
  const { round, topic } = props
  const words = tableMessages(i18n.locale)
  const { outcome, ends } = summarize(round)
  const final = topic?.final?.round === round.id ? topic.final : null
  // The card in the middle of the felt says which: the strip says that it is decided.
  const said =
    final !== null
      ? (words.result?.decided ?? '')
      : outcome === null || ends === null
        ? (words.result?.title ?? '')
        : words.outcome({ outcome, ...ends })
  return (
    <span className={cn('flex min-w-0', props.watched && styles.outcome)}>
      <Pressable
        data-testid="phone-outcome"
        aria-haspopup="dialog"
        className="min-w-0"
        onClick={() => openPanel('result')}
      >
        <span className="block text-end text-xs font-medium break-words underline">{said}</span>
      </Pressable>
    </span>
  )
}

/**
 * The final value under the table's result card, in the Room sheet. A new round closes the sheet the votes were read
 * in; one opened before the reveal stays.
 */
export function RoundResult() {
  const { view, closePanel } = useRoomContext()
  const round = view === null ? null : currentRound(view)
  const revealed = round?.state === 'revealed'
  const before = useRef(revealed)
  useEffect(() => {
    const was = before.current
    before.current = revealed
    if (was && !revealed) closePanel()
  }, [revealed, closePanel])
  if (view === null || round === null || !revealed) return null
  return <TableResult round={round} />
}

/** In the sheet's footer the button is the footer's: the ids of the next step stay with the dock's. */
const UNNAMED = { 'data-testid': undefined }

/** The next step, as the primary of the dock's action bar. */
export function RoundPrimary(props: { readonly sheet?: boolean }) {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const found = useRound(null)
  if (found === null) return null
  const { round, status } = found
  const id = round.id
  return round.state === 'voting' ? (
    <Button
      // Emphasised once nobody is left to wait for, as the table's centre does.
      variant={status.everyoneVoted ? 'primary' : 'secondary'}
      data-testid="reveal"
      {...(props.sheet === true ? UNNAMED : {})}
      className="flex-1"
      disabled={!status.canReveal}
      onClick={() => void run({ type: 'poker.reveal', payload: { round: id } })}
    >
      <Eye aria-hidden className="size-icon" />
      {t`Reveal cards`}
    </Button>
  ) : (
    <Button
      // A button of its own: the reveal's emphasis, still coming in with the last vote, would fade on under these words.
      key="next"
      variant="primary"
      data-testid="next-topic"
      {...(props.sheet === true ? UNNAMED : {})}
      className="flex-1"
      onClick={() => void run({ type: 'topic.next', payload: { round: id } })}
    >
      {t`Next topic`}
      <ArrowRight aria-hidden className="size-icon" />
    </Button>
  )
}

/** The round's other steps, in the dock's menu. */
export function RoundMore() {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const found = useRound(null)
  if (found === null) return null
  const { view, round, status } = found
  const id = round.id
  const voting = round.state === 'voting'
  const voted = status.voters.some((voter) => voter.seat.index === view.self && voter.voted)
  return (
    <>
      {voting && voted ? (
        <MenuItem
          data-testid="clear-vote"
          className="justify-start"
          onClick={() => void run({ type: 'poker.clearVote', payload: { round: id } })}
        >
          <Undo2 aria-hidden />
          {t`Take back my vote`}
        </MenuItem>
      ) : null}
      {status.canRevote ? (
        <MenuItem
          data-testid="revote"
          className="justify-start"
          onClick={() => void run({ type: 'poker.revote', payload: { round: id } })}
        >
          <Undo2 aria-hidden />
          {t`Vote again`}
        </MenuItem>
      ) : null}
      {voting ? (
        <MenuItem
          data-testid="phone-reset"
          className="justify-start"
          onClick={() => void run({ type: 'poker.reset', payload: { round: id } })}
        >
          <RotateCcw aria-hidden />
          {t`Reset the round`}
        </MenuItem>
      ) : null}
    </>
  )
}

/** Who has not voted, with a poke each, above the people in their sheet. */
export function RoundMissing() {
  const found = useRound(1_000)
  return found?.status.missing === true ? <MissingSeats voters={found.status.voters} /> : null
}
