/**
 * The hero's game: the visitor and three bots at the real table (`@fpp/table`, the whole room's table: the round's
 * bar, the felt, the result card and the hand) on one short topic. The bots vote blind (on the first topic before the
 * page loads), the visitor picks a card, the countdown runs out, the cards turn and, on an agreement, gather, and the
 * result card fills. The table's own next
 * steps work as in the room (vote again, decide on a card, the next topic); the line under the table says how the
 * round came out and leads to a real table. The room's rules are the dealer's (dealer.ts), on views the room's reducer
 * played at build time (frames.ts).
 *
 * No shift: the HTML holds the first topic's table waiting for the visitor's card, drawn at a fixed design size per width (the laptop's
 * lying table, the phone's standing one) and fitted by the stylesheet's zoom steps, never by measuring. Once awake
 * the island keeps only the table its width shows, so one table plays its sound.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { track } from '@fpp/telemetry/browser'
import { UMAMI_EVENT } from '@fpp/telemetry/umami'
import type { View } from '@fpp/room-core/types'
import { currentRound, summarize } from '@fpp/room-core/view'
import { Table } from '@fpp/table'
import type { Intent, Preferences, TableSize } from '@fpp/table/contract'
import { Button, buttonVariants } from 'basalt-ui/ui/button'
import { Switch } from 'basalt-ui/ui/switch'
import type { LandingMessages } from './catalogue.ts'
import { opened, play, type Deal, type GameTopic, type Move } from './dealer.ts'
import styles from './game.module.css'
import { formatMessage } from './icu.ts'
import { tableMessages } from './table-messages.ts'

/**
 * The design sizes: the laptop's table lies wide with the result in a column beside it (from 1100 px, the table's
 * `WIDE_BOX_PX`), the phone's stands with the result under it. The stylesheet shows the wide one from
 * `WIDE_FROM` px of the game's width, at the zoom steps of game.module.css.
 */
export const GAME_SIZES = {
  wide: { width: 1230, height: 520 },
  tall: { width: 356, height: 500 },
} as const satisfies Record<string, TableSize>

type GameSize = keyof typeof GAME_SIZES

/** The least width of the game that shows the wide table: its design width at the smallest zoom step, 0.7. */
export const WIDE_FROM = 861

/** How long the reveal takes before the line under the table says how it came out (the reveal ends within 1.6 s). */
const SETTLE_MS = 1700
const TICK_MS = 100

/** The game's own words (strings.landing.<locale>.ts, `game`); the table's come from the room's catalogue. */
export type GameWords = {
  readonly topicOf: string
  readonly pick: string
  readonly agreed: string
  readonly agreedNext: string
  readonly near: string
  readonly nearNext: string
  readonly split: string
  readonly splitNext: string
  readonly noEstimate: string
  readonly talkNext: string
  readonly start: { readonly text: string; readonly href: string }
  readonly skip: string
  readonly sound: string
}

export type GameProps = {
  readonly topics: readonly GameTopic[]
  readonly table: LandingMessages['app']
  readonly words: GameWords
  readonly locale: string
}

const NO_EFFECTS: never[] = []

/** How the round came out, in words the table does not say: what a team does next. */
function outcomeOf(view: View, words: GameWords) {
  const round = currentRound(view)
  const topic = view.topics.find((candidate) => candidate.id === round.topic)
  if (topic?.final?.round === round.id) return { headline: words.agreed, line: words.agreedNext }
  const { outcome } = summarize(round)
  if (outcome === 'near') return { headline: words.near, line: words.nearNext }
  if (outcome === 'split') return { headline: words.split, line: words.splitNext }
  return { headline: words.noEstimate, line: words.talkNext }
}

export function Game({ topics, table, words, locale }: GameProps) {
  const root = useRef<HTMLDivElement>(null)
  const [nth, setNth] = useState(0)
  const topic = topics[nth]!
  const [deal, setDeal] = useState<Deal>(() => opened(topic))
  const [now, setNow] = useState(topic.now)
  const [shown, setShown] = useState(false)
  const [played, setPlayed] = useState(0)
  const [sound, setSound] = useState(false)
  const [still, setStill] = useState(false)
  // Both tables until the island knows its width, as the HTML has them; then the one the stylesheet shows.
  const [size, setSize] = useState<GameSize | null>(null)
  // The dealer's table as the timers read it: a bot whose card is down already does not vote again.
  const current = useRef(deal)
  useEffect(() => {
    current.current = deal
  }, [deal])
  // The room's clock: the frame's time when the topic opened, moved on by the page's own clock from the first move.
  const clock = useRef<{ base: number; at: number | null }>({ base: topic.now, at: null })
  const read = useCallback(() => {
    const first = (clock.current.at ??= performance.now())
    return clock.current.base + (performance.now() - first)
  }, [])

  const messages = useMemo(() => tableMessages(table, locale), [table, locale])
  const round = currentRound(deal.view)
  const revealed = round.state === 'revealed'

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setStill(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const element = root.current
    if (element === null) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry !== undefined) setSize(entry.contentRect.width >= WIDE_FROM ? 'wide' : 'tall')
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const tell = useCallback(
    (move: Move) => {
      const at = read()
      setNow(at)
      setDeal((current) => play(current, move, at))
    },
    [read],
  )

  // The bots vote blind as a round opens, their second card when the table votes again; on a table that opened with
  // their cards down, none is left to play.
  const opening = round.state === 'voting' ? round.id : null
  const again = round.attempt > 1
  useEffect(() => {
    if (opening === null) return
    const timers = topic.bots
      .filter((bot) => !current.current.cards.has(bot.seat))
      .map((bot) =>
        setTimeout(
          () => tell({ type: 'vote', seat: bot.seat, card: again ? bot.again : bot.card }),
          bot.after,
        ),
      )
    return () => {
      for (const timer of timers) clearTimeout(timer)
    }
  }, [opening, again, topic, tell])

  // The countdown runs on the room's clock: tick while it counts, and let it run out.
  const endsAt = round.state === 'voting' ? (round.countdown?.endsAt ?? null) : null
  useEffect(() => {
    if (endsAt === null) return
    const tick = setInterval(() => {
      const at = read()
      setNow(at)
      if (at >= endsAt) setDeal((current) => play(current, { type: 'elapse' }, at))
    }, TICK_MS)
    return () => clearInterval(tick)
  }, [endsAt, read])

  // One `demo_round_done` each time the cards turn: deciding on a card keeps them up, voting again turns them anew.
  useEffect(() => {
    if (revealed) track(UMAMI_EVENT.demoRoundDone, {})
  }, [revealed])

  // Once the cards have turned, the line under the table says how the round came out.
  useEffect(() => {
    if (!revealed) return
    const timer = setTimeout(
      () => {
        setShown(true)
        setPlayed((count) => count + 1)
      },
      still ? 0 : SETTLE_MS,
    )
    return () => clearTimeout(timer)
  }, [revealed, still])

  // The next topic opens a fresh table on its own clock; after the last, the first again.
  const open = useCallback(
    (next: number) => {
      const fresh = topics[next % topics.length]!
      clock.current = { base: fresh.now, at: null }
      setNth(next % topics.length)
      setDeal(opened(fresh))
      setNow(fresh.now)
      setShown(false)
    },
    [topics],
  )

  const self = topic.view.self
  const onIntent = useCallback(
    (intent: Intent) => {
      switch (intent.type) {
        case 'vote':
          return tell({ type: 'vote', seat: self, card: intent.card })
        case 'clear':
          return tell({ type: 'clear', seat: self })
        case 'reveal':
          return tell({ type: 'reveal', by: self })
        case 'cancel':
          return tell({ type: 'cancel' })
        case 'revote':
          setShown(false)
          return tell({ type: 'revote' })
        case 'settle':
          return tell({ type: 'settle', card: intent.card })
        case 'next':
          return open(nth + 1)
        default:
          return
      }
    },
    [tell, open, self, nth],
  )

  const preferences: Preferences = { calm: !sound, reducedMotion: still, sound, theme: 'light' }
  const outcome = shown && revealed ? outcomeOf(deal.view, words) : null
  const sizes: readonly GameSize[] = size === null ? ['wide', 'tall'] : [size]

  return (
    <div
      ref={root}
      className={styles.game}
      data-game
      data-topic={nth}
      data-step={outcome === null ? round.state : 'outcome'}
    >
      {sizes.map((key) => (
        <div key={key} className={styles[key]} data-size={key}>
          <div className={styles.table}>
            <Table
              view={deal.view}
              now={now}
              size={GAME_SIZES[key]}
              preferences={preferences}
              messages={messages}
              onIntent={onIntent}
              effects={NO_EFFECTS}
              emphasizeReveal
            />
          </div>
        </div>
      ))}
      <div className={styles.foot}>
        {outcome === null ? (
          <>
            <p className={styles.say}>
              <span className={styles.count}>
                {formatMessage(words.topicOf, { no: nth + 1, count: topics.length }, locale)}
              </span>
              <span>{words.pick}</span>
            </p>
            <a
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
              href={words.start.href}
              data-demo-skip
            >
              {words.skip}
            </a>
          </>
        ) : (
          <>
            <p className={styles.say}>
              <strong className={styles.headline}>{outcome.headline}</strong>
              <span>{outcome.line}</span>
            </p>
            <div className={styles.actions}>
              {played < 1 ? null : (
                <label className={styles.sound}>
                  <Switch checked={sound} onCheckedChange={setSound} />
                  {words.sound}
                </label>
              )}
              <Button variant="primary" render={<a href={words.start.href} />}>
                {words.start.text}
              </Button>
            </div>
          </>
        )}
      </div>
      <p className={styles.said} aria-live="polite">
        {outcome === null ? '' : `${outcome.headline} ${outcome.line}`}
      </p>
    </div>
  )
}
