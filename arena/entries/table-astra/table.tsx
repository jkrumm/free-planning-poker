import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { SPECIAL_CARDS, type Card, type Seat, type VoteView } from '@fpp/room-core/types'
import { distribution } from '@fpp/room-core/view'
import { AvatarPicture } from '@fpp/table/avatar'
import type { Outcome, SeatStatus, TableProps } from '@fpp/table/contract'
import { CardBack, CardFace, RangeMark } from './card.tsx'
import { tableLayout } from './layout.ts'
import { motionVars } from './motion.ts'
import styles from './table.module.css'

type Vars = CSSProperties & Record<`--${string}`, string | number>
const px = (value: number) => `${Math.round(value)}px`

function statusOf({
  seat,
  vote,
  revealed,
}: {
  seat: Seat
  vote: VoteView | undefined
  revealed: boolean
}): SeatStatus {
  if (seat.role === 'spectator') return 'spectator'
  if (seat.presence !== 'active') return seat.presence
  if (vote === undefined) return 'waiting'
  return revealed ? 'revealed' : 'voted'
}

export function AstraTable({
  view,
  now,
  size,
  preferences,
  messages,
  onIntent,
  center,
  effects,
}: TableProps) {
  const round = view.activity.rounds.find((candidate) => candidate.id === view.activity.current)
  const resultList = useRef<HTMLOListElement>(null)
  useLayoutEffect(() => {
    if (size.width >= 600 || view.seats.length <= 9 || round?.state !== 'revealed') return
    const list = resultList.current
    if (!list) return
    if (list.dataset['round'] === round.id) return
    list.dataset['round'] = round.id
    const groups = Array.from(list.children) as HTMLElement[]
    const largest = groups.reduce<HTMLElement | undefined>(
      (best, group) =>
        Number(group.dataset['count']) > Number(best?.dataset['count'] ?? 0) ? group : best,
      undefined,
    )
    if (largest) list.scrollTop = largest.offsetTop
  }, [round?.id, round?.state, size.width, view.seats.length])
  if (round === undefined) return null
  const revealed = round.state === 'revealed'
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  const decided = topic?.final?.round === round.id ? topic.final : null
  const votes = new Map(round.votes.map((vote) => [vote.seat, vote]))
  const mine = votes.get(view.self)?.card
  const me = view.seats.find((seat) => seat.index === view.self)
  const players = view.seats.filter((seat) => seat.role === 'player')
  const spectators = view.seats.length - players.length
  const hand: readonly Card[] = [...round.deck.cards, ...SPECIAL_CARDS]
  const counts = revealed
    ? distribution(round.deck, round.votes).filter((count) => count.count > 0)
    : []
  const numeric = counts
    .filter((count) => count.value !== null)
    .toSorted((a, b) => a.value! - b.value!)
  const groups = [...numeric, ...counts.filter((count) => count.value === null)]
  const low = numeric[0]?.label ?? groups[0]?.label ?? ''
  const high = numeric.at(-1)?.label ?? groups.at(-1)?.label ?? ''
  const consensus = groups.length === 1
  const gap =
    round.deck.cards.findIndex((card) => card.label === high) -
    round.deck.cards.findIndex((card) => card.label === low)
  const outcome: Outcome = consensus ? 'consensus' : gap <= 1 ? 'near' : 'split'
  const result = messages.outcome({ outcome, low, high })
  const seconds =
    round.countdown === null ? null : Math.max(0, Math.ceil((round.countdown.endsAt - now) / 1000))
  const layout = tableLayout({ size, count: view.seats.length, revealed })
  const before = revealed
    ? tableLayout({ size, count: view.seats.length, revealed: false })
    : layout
  const handRows = Math.ceil(hand.length / 5)
  const handHeight = layout.phone ? 16 + handRows * 58 + (handRows - 1) * 6 : 104
  const beforeMain =
    size.height - (layout.phone ? 82 : 112) - 48 - (me?.role === 'player' ? handHeight : 0)
  const centerShiftX = (before.width - layout.width) / 2
  const centerShiftY = layout.phone
    ? (before.height - layout.height) / 2
    : -(me?.role === 'player' ? handHeight / 2 : 0)
  const chosen = Math.max(
    0,
    hand.findIndex((card) => card.label === mine?.label),
  )
  const chosenRow = Math.floor(chosen / 5)
  const chosenRowLength = Math.min(5, hand.length - chosenRow * 5)
  const handX = layout.phone
    ? ((chosen % 5) - (chosenRowLength - 1) / 2) * 50
    : (chosen - (hand.length - 1) / 2) * 59
  const handY = layout.phone
    ? beforeMain - before.height / 2 + 34 + chosenRow * 64
    : beforeMain / 2 + 43
  const selfOrder = Math.max(
    0,
    view.seats.findIndex((seat) => seat.index === view.self),
  )
  const rootVars: Vars = {
    ...motionVars(view.seats.length),
    '--stage-w': px(layout.width),
    '--stage-h': px(layout.height),
    '--oval-w': px(layout.tableWidth),
    '--oval-h': px(layout.tableHeight),
    '--avatar': px(layout.avatar),
    '--card-w': px(layout.cardWidth),
    '--card-h': px(layout.cardHeight),
    '--side': px(layout.side),
    '--name-w': px(layout.phone ? 78 : layout.dense ? 67 : layout.compact ? 88 : 114),
    '--stack-w': px(layout.phone ? 48 : size.width > 1600 ? 90 : 66),
    '--stack-h': px(layout.phone ? 70 : size.width > 1600 ? 130 : 96),
    '--resize-x': px(centerShiftX),
    '--resize-y': px(centerShiftY),
    '--resize-sx': before.tableWidth / layout.tableWidth,
    '--resize-sy': before.tableHeight / layout.tableHeight,
  }

  return (
    <section
      className={styles.table}
      style={rootVars}
      aria-label={messages.table}
      data-phone={layout.phone}
      data-compact={layout.compact}
      data-dense={layout.dense}
      data-revealed={revealed}
      data-reduced={preferences.reducedMotion}
      data-theme={preferences.theme}
    >
      <header className={styles.header}>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>
            <span>{view.room.name}</span>
            <span>{messages.round(round.no)}</span>
          </p>
          <h2>{topic?.title ?? messages.untitledTopic}</h2>
        </div>
        {spectators > 0 ? (
          <span className={styles.spectators}>{messages.spectators(spectators)}</span>
        ) : null}
      </header>

      <div className={styles.main}>
        <div className={styles.stage}>
          <div className={styles.oval} aria-hidden="true">
            <div className={styles.felt} />
          </div>
          <div className={styles.center}>
            {center}
            {revealed ? (
              consensus ? (
                <div className={styles.consensus} key={round.id}>
                  <div className={styles.stack} aria-hidden="true">
                    <i />
                    <i />
                    <span className={styles.stackCard}>
                      <CardFace label={low} />
                    </span>
                    {preferences.calm ? null : <span className={styles.celebration} />}
                  </div>
                  <p>{result}</p>
                </div>
              ) : (
                <div className={styles.range}>
                  <span>{low}</span>
                  <svg viewBox="0 0 40 20" aria-hidden="true">
                    <path d="M1 10h36m-7-6 7 6-7 6" />
                  </svg>
                  <span>{high}</span>
                  <small>{messages.round(round.no)}</small>
                </div>
              )
            ) : (
              <>
                <p className={styles.progress} aria-live="polite">
                  {seconds === null
                    ? messages.progress({ voted: votes.size, players: players.length })
                    : messages.countdown(seconds)}
                </p>
                <div className={styles.progressDots} aria-hidden="true">
                  {players.map((seat) => (
                    <i key={seat.index} data-voted={votes.has(seat.index)} />
                  ))}
                </div>
                {seconds === null ? (
                  <button
                    type="button"
                    className={styles.reveal}
                    onClick={() => onIntent({ type: 'reveal' })}
                  >
                    {messages.reveal}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.reveal}
                    onClick={() => onIntent({ type: 'cancel' })}
                  >
                    {messages.cancel}
                  </button>
                )}
              </>
            )}
          </div>
          <ul className={styles.seats}>
            {view.seats.map((seat, index) => {
              const order = (index - selfOrder + view.seats.length) % view.seats.length
              const point = layout.points[order]!
              const previous = before.points[order]!
              const vote = votes.get(seat.index)
              const self = seat.index === view.self
              const status = statusOf({ seat, vote, revealed })
              const label = messages.seat({ name: seat.name, self, status })
              const seatVars: Vars = {
                '--x': px(point.x),
                '--y': px(point.y),
                '--card-x': px(point.cardX - point.x),
                '--card-y': px(point.cardY - point.y),
                '--gather-x': px(-point.cardX),
                '--gather-y': px(-point.cardY),
                '--order': order,
                '--from-x': px(previous.x + centerShiftX),
                '--from-y': px(previous.y + centerShiftY),
                '--card-angle': `${point.angle}deg`,
                '--deal-sx': (layout.phone ? 44 : 53) / layout.cardWidth,
                '--deal-sy': (layout.phone ? 58 : 78) / layout.cardHeight,
                '--deal-x': self ? px(handX - point.cardX) : px((point.x - point.cardX) * 1.6),
                '--deal-y': self ? px(handY - point.cardY) : px((point.y - point.cardY) * 1.6),
              }
              return (
                <li
                  key={seat.index}
                  className={styles.seat}
                  style={seatVars}
                  data-seat={seat.index}
                  data-self={self}
                  data-upper={point.y < -layout.tableHeight * 0.12}
                  data-status={status}
                  aria-label={label}
                  title={label}
                >
                  <span className={styles.identity}>
                    <span className={styles.portrait}>
                      <AvatarPicture seed={seat.avatar} className={styles.avatar!} />
                      <svg viewBox="0 0 10 10" className={styles.presence} aria-hidden="true">
                        <circle cx="5" cy="5" r="4" />
                      </svg>
                    </span>
                    <span className={styles.name} aria-hidden="true">
                      {seat.name}
                    </span>
                    {!layout.compact &&
                    (status === 'reconnecting' || status === 'away' || status === 'spectator') ? (
                      <span className={styles.status} aria-hidden="true">
                        {messages.status(status)}
                      </span>
                    ) : null}
                  </span>
                  {vote === undefined ? null : (
                    <span className={styles.cardPosition} data-gather={revealed && consensus}>
                      <span
                        key={`${round.id}-${revealed ? 'face' : 'back'}`}
                        className={styles.playedCard}
                        data-up={revealed}
                        data-own={self}
                        role="img"
                        data-card={revealed ? vote.card?.label : undefined}
                        data-card-of={revealed ? seat.index : undefined}
                        aria-label={
                          revealed && vote.card ? messages.card(vote.card) : messages.cardBack
                        }
                      >
                        <CardBack />
                        {(revealed || self) && vote.card ? (
                          <CardFace label={vote.card.label} />
                        ) : null}
                      </span>
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>

        {revealed ? (
          <aside className={styles.results} key={round.id}>
            <div className={styles.resultHeading} aria-live="polite">
              <h3>{decided ? messages.decided(decided.label) : result}</h3>
              <span>{messages.progress({ voted: votes.size, players: players.length })}</span>
            </div>
            {layout.phone && layout.compact && groups.length > 1 ? (
              <div
                className={styles.overview}
                role="group"
                aria-label={result}
                style={{ '--group-count': Math.max(1, groups.length) } as Vars}
              >
                {groups.map((group, index) => (
                  <button
                    key={group.label}
                    type="button"
                    aria-label={messages.tally(group)}
                    onClick={() =>
                      resultList.current?.children[index]?.scrollIntoView({
                        block: 'nearest',
                        inline: 'nearest',
                      })
                    }
                  >
                    <span className={styles.overviewCard}>
                      <CardFace label={group.label} decorative />
                    </span>
                    <span className={styles.overviewCount}>{messages.tally(group)}</span>
                    {!consensus && (group.label === low || group.label === high) ? (
                      <RangeMark high={group.label === high} />
                    ) : null}
                  </button>
                ))}
              </div>
            ) : null}
            <ol
              ref={resultList}
              className={styles.groups}
              tabIndex={layout.phone && layout.compact ? 0 : undefined}
              aria-label={result}
            >
              {groups.map((group, groupIndex) => {
                const card = hand.find((candidate) => candidate.label === group.label)!
                const members = view.seats.filter(
                  (seat) => votes.get(seat.index)?.card?.label === group.label,
                )
                const extreme = !consensus && (group.label === low || group.label === high)
                return (
                  <li
                    className={styles.group}
                    key={group.label}
                    data-extreme={extreme}
                    data-count={group.count}
                    style={{ '--group': groupIndex } as Vars}
                  >
                    <button
                      type="button"
                      className={styles.resultCard}
                      disabled={card.value === null}
                      aria-label={card.value === null ? messages.card(card) : messages.settle(card)}
                      onClick={() => onIntent({ type: 'settle', card })}
                    >
                      <CardFace label={group.label} />
                    </button>
                    <div className={styles.groupBody}>
                      <div className={styles.tally}>
                        {messages.tally(group)}
                        {extreme ? <RangeMark high={group.label === high} /> : null}
                      </div>
                      <ul className={styles.members}>
                        {members.map((seat) => (
                          <li
                            key={seat.index}
                            title={seat.name}
                            style={
                              {
                                '--member-order':
                                  (view.seats.indexOf(seat) - selfOrder + view.seats.length) %
                                  view.seats.length,
                              } as Vars
                            }
                          >
                            <AvatarPicture seed={seat.avatar} className={styles.memberAvatar!} />
                            <span>{seat.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                )
              })}
            </ol>
          </aside>
        ) : null}
      </div>

      <footer className={styles.footer}>
        {!revealed && me?.role === 'player' ? (
          <div className={styles.hand} role="group" aria-label={messages.hand} data-testid="deck">
            {hand.map((card, index) => (
              <button
                type="button"
                key={card.label}
                className={styles.handCard}
                style={{ '--fan': index - (hand.length - 1) / 2 } as Vars}
                data-testid="card"
                data-card={card.label}
                aria-pressed={mine?.label === card.label}
                aria-label={messages.voteFor({ card, selected: mine?.label === card.label })}
                onClick={() => onIntent({ type: 'vote', card })}
              >
                <CardFace label={card.label} />
              </button>
            ))}
          </div>
        ) : null}
        <div className={styles.bottomBar}>
          <div className={styles.reactions}>
            {preferences.calm
              ? null
              : messages.reactions.slice(0, layout.phone && revealed ? 1 : 3).map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    aria-label={messages.react({ emoji, name: null })}
                    onClick={() => onIntent({ type: 'react', emoji, to: null })}
                  >
                    {emoji}
                  </button>
                ))}
          </div>
          <div className={styles.actions}>
            {!revealed && mine ? (
              <button type="button" onClick={() => onIntent({ type: 'clear' })}>
                {messages.clear}
              </button>
            ) : null}
            {revealed && decided === null ? (
              <button type="button" onClick={() => onIntent({ type: 'revote' })}>
                {messages.revote}
              </button>
            ) : null}
            {revealed ? (
              <button
                type="button"
                className={styles.primary}
                onClick={() => onIntent({ type: 'next' })}
              >
                {messages.next}
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M2 8h11M9 4l4 4-4 4" />
                </svg>
              </button>
            ) : null}
          </div>
        </div>
      </footer>
      {preferences.calm ? null : (
        <div className={styles.effects} aria-hidden="true">
          {effects
            .filter(
              (effect) => effect.to === null || view.seats.some((seat) => seat.index === effect.to),
            )
            .slice(-3)
            .map((effect) => (
              <span key={effect.id}>{effect.emoji}</span>
            ))}
        </div>
      )}
    </section>
  )
}
