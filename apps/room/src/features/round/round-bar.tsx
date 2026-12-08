import type { View } from '@fpp/room-core/types'
import { activeTopicOf, currentRound, roundStatus, type Voter } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { Card } from 'basalt-ui/ui/card'
import { Meter } from 'basalt-ui/ui/meter'
import { ArrowRight, Eye, Undo2 } from 'lucide-react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { deferred } from '../../shell/deferred.tsx'
import { tableView } from '../../own-view.ts'
import { useRoomClock } from '../../shell/use-room-clock.ts'
import { RevealConfirm } from './reveal-confirm.tsx'
import { Elapsed, RevealCountdown, RoundTimer } from './round-clocks.tsx'
import { TopicTitle } from './topic-title.tsx'
import { usePoked, useRoundVoice } from './use-round-voice.ts'

// Neither stands in a round as it opens, so each is a chunk of its own (scripts/budget.ts).
const MissingSeats = deferred(() => import('./missing-seats.tsx'), 'MissingSeats')
const TableResult = deferred(() => import('./table-result.tsx'), 'TableResult')

/**
 * The round bar under the table (docs/v9/UX.md, Flows, A round): the topic, the meter, who is missing, the reveal and
 * what follows it. Every seat runs it, a spectator's included.
 */
export function RoundBar() {
  const { view } = useRoomContext()
  return view === null ? null : <Bar view={view} />
}

function Bar(props: { readonly view: View }) {
  const { t } = useLingui()
  const { state, run } = useRoomContext()
  const { view } = props
  const round = currentRound(view)
  const topic = activeTopicOf(view)
  const voting = round.state === 'voting'
  const counting = round.countdown !== null || round.timerEndsAt !== null
  const now = useRoomClock(voting ? (counting ? 250 : 1_000) : null)
  const status = roundStatus(tableView(view, state.ownVote), now)
  const { voters } = status
  const own = voters.find((voter) => voter.seat.index === view.self)
  const progress = useRoundVoice(round, voters)
  usePoked()
  const roundNo = round.no
  const id = round.id
  return (
    <Card>
      <section
        aria-label={t`Round ${roundNo}`}
        data-testid="round"
        data-state={round.state}
        className="flex flex-col gap-3 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex min-w-0 flex-1 basis-60 flex-col items-start">
            <p className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span>{t`Round ${roundNo}`}</span>
              <Elapsed round={round} now={now} />
            </p>
            {topic === undefined ? null : <TopicTitle topic={topic} />}
          </div>
          {voting && round.countdown === null ? <RoundTimer round={round} now={now} /> : null}
        </div>
        {voting ? (
          <div className="flex flex-wrap items-center gap-3">
            <VoteMeter voters={voters} progress={progress} />
            <RevealCountdown round={round} now={now} />
            {/* Buttons that wrap under each other stand 16 px apart under a finger, so their 44 px hit areas do not overlap. */}
            <div className="ms-auto flex flex-wrap items-center justify-end gap-2 pointer-coarse:gap-y-4">
              {own?.voted === true ? (
                <Button
                  variant="ghost"
                  data-testid="clear-vote"
                  onClick={() => void run({ type: 'poker.clearVote', payload: { round: id } })}
                >
                  {t`Take back my vote`}
                </Button>
              ) : null}
              <Button
                variant="primary"
                data-testid="reveal"
                disabled={!status.canReveal}
                onClick={() => void run({ type: 'poker.reveal', payload: { round: id } })}
              >
                <Eye aria-hidden className="size-icon" />
                {t`Reveal cards`}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-end gap-2 pointer-coarse:gap-y-4">
            {status.canRevote ? (
              <Button
                data-testid="revote"
                onClick={() => void run({ type: 'poker.revote', payload: { round: id } })}
              >
                <Undo2 aria-hidden className="size-icon" />
                {t`Vote again`}
              </Button>
            ) : null}
            <Button
              variant="primary"
              data-testid="next-topic"
              onClick={() => void run({ type: 'topic.next', payload: { round: id } })}
            >
              {t`Next topic`}
              <ArrowRight aria-hidden className="size-icon" />
            </Button>
          </div>
        )}
        {status.missing ? <MissingSeats voters={voters} /> : null}
        {voting ? null : <TableResult round={round} topic={topic} />}
      </section>
      <RevealConfirm round={round} thinking={status.thinking} />
    </Card>
  )
}

/** One segment per player: filled once their card is in. */
function VoteMeter(props: { readonly voters: readonly Voter[]; readonly progress: string }) {
  const { t } = useLingui()
  return (
    <div className="min-w-48 flex-1 basis-60">
      {props.voters.length === 0 ? (
        <p data-testid="vote-meter" className="text-sm text-muted-foreground">
          {t`No players at the table`}
        </p>
      ) : (
        <Meter
          data-testid="vote-meter"
          sentence={props.progress}
          caption={props.progress}
          segments={props.voters.map(({ seat, voted }) => ({
            label: seat.name,
            tone: voted ? 'accent' : 'neutral',
          }))}
        />
      )}
    </div>
  )
}
