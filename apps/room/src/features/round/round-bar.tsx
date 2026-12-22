import type { View } from '@fpp/room-core/types'
import { activeTopicOf, currentRound, roundStatus, type Voter } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { Card } from 'basalt-ui/ui/card'
import { Meter } from 'basalt-ui/ui/meter'
import { RichTooltip } from 'basalt-ui/ui/tooltip'
import { ArrowRight, Eye, Undo2 } from 'lucide-react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { holdsCard, tableView } from '../../own-view.ts'
import { useRoomClock } from '../../shell/use-room-clock.ts'
import { RevealConfirm } from './reveal-confirm.tsx'
import { Elapsed, RevealCountdown, RoundTimer } from './round-clocks.tsx'
import { TopicTitle } from './topic-title.tsx'
import { usePoked, useRoundVoice } from './use-round-voice.ts'

/**
 * The round bar at the head of the round's column, over the result card (docs/v9/UX.md, Flows, A round; Layout by
 * size): the topic, the meter and, where the felt on screen does not hold them, the reveal and what
 * follows it. The card under it names the round, so the bar does not. Every seat runs it, a spectator's included.
 */
export function RoundBar() {
  const { view } = useRoomContext()
  return view === null ? null : <Bar view={view} />
}

function Bar(props: { readonly view: View }) {
  const { t } = useLingui()
  const { state, run, feltSteps } = useRoomContext()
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
  const clear = () => void run({ type: 'poker.clearVote', payload: { round: id } })
  return (
    // As wide as the round's column it heads, and one height in every state of the round, so the card under it never
    // moves: a line for the clocks, the topic, and one row that holds the votes and then the steps (layout.ui.ts).
    <div className="w-full">
      <Card>
        <section
          aria-label={t`Round ${roundNo}`}
          data-testid="round"
          data-state={round.state}
          className="flex flex-col gap-2"
        >
          <div className="flex flex-col">
            <div className="flex h-5 items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                <Elapsed round={round} now={now} />
              </p>
              {voting ? <RoundTimer round={round} now={now} /> : null}
            </div>
            <div className="flex min-h-8 min-w-0 items-center">
              <TopicTitle topic={topic} />
            </div>
          </div>
          <div className="flex min-h-8 flex-wrap items-center justify-end gap-x-3 gap-y-2 pointer-coarse:gap-y-4">
            {!voting ? (
              <>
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
                  // A button of its own: "Take back my vote" stood in this place and would fade into it, grey on grey.
                  key="next"
                  variant="primary"
                  data-testid="next-topic"
                  onClick={() => void run({ type: 'topic.next', payload: { round: id } })}
                >
                  {t`Next topic`}
                  <ArrowRight aria-hidden className="size-icon" />
                </Button>
              </>
            ) : round.countdown !== null ? (
              // The felt beside it holds the way to stop the countdown, unless the invitation stands there.
              <RevealCountdown round={round} now={now} cancels={!feltSteps.reveal} />
            ) : (
              <>
                <VoteMeter voters={voters} progress={progress} />
                {/* A player's place for it is kept before their card is in, so the count beside it never moves. */}
                {own === undefined ? null : !holdsCard(view, state.ownVote) ? (
                  <span aria-hidden className="size-ctl" />
                ) : (
                  <RichTooltip title={t`Take back my vote`}>
                    <Button
                      variant="ghost"
                      shape="icon"
                      data-testid="clear-vote"
                      aria-label={t`Take back my vote`}
                      onClick={clear}
                    >
                      <Undo2 aria-hidden />
                    </Button>
                  </RichTooltip>
                )}
                {feltSteps.reveal ? null : (
                  <Button
                    variant="primary"
                    data-testid="reveal"
                    disabled={!status.canReveal}
                    onClick={() => void run({ type: 'poker.reveal', payload: { round: id } })}
                  >
                    <Eye aria-hidden className="size-icon" />
                    {t`Reveal cards`}
                  </Button>
                )}
              </>
            )}
          </div>
        </section>
        <RevealConfirm round={round} thinking={status.thinking} />
      </Card>
    </div>
  )
}

/** One segment per player: filled once their card is in. */
function VoteMeter(props: { readonly voters: readonly Voter[]; readonly progress: string }) {
  const { t } = useLingui()
  return (
    // Never narrower than its sentence: where the button beside it leaves too little, the button takes the next line.
    <div className="flex-auto">
      {props.voters.length === 0 ? (
        <p data-testid="vote-meter" className="text-sm text-muted-foreground">
          {t`No players yet. Become a player to vote.`}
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
