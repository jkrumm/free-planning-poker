/**
 * The hero's game (docs/v9/research/r28-landing-2026.md, direction B: play one round before you read): the visitor and
 * three bots at the real table (`@fpp/table`, its felt and its hand as the two parts of one table) on one short topic.
 * The visitor picks a card, the bots vote blind, the countdown runs out, the cards turn and, on an agreement, gather.
 * Where the hand was, the outcome then leads into the call to action. The room's rules are the dealer's (dealer.ts),
 * on views the room's reducer played at build time (frames.ts); nothing is decided at a table of bots.
 *
 * Each thing is said once: the felt shows the cards and how the round came out, the outcome says what a real room does
 * next, and the line under it holds one way out at a time (skip the round before it, the sound after it).
 *
 * No shift: both parts are drawn at a fixed design size and zoomed by the stylesheet's steps, the outcome takes the
 * box the hand had, and the line under it keeps its height. The HTML holds the table before anyone has voted.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { View } from '@fpp/room-core/types'
import { currentRound, summarize } from '@fpp/room-core/view'
import { Table } from '@fpp/table'
import type { Intent, Preferences, TableSize } from '@fpp/table/contract'
import { Button } from 'basalt-ui/ui/button'
import { Switch } from 'basalt-ui/ui/switch'
import type { LandingMessages } from './catalogue.ts'
import { dealt, play, type Deal, type GameTopic, type Move } from './dealer.ts'
import styles from './game.module.css'
import { formatMessage } from './icu.ts'
import { tableMessages } from './table-messages.ts'

/**
 * The design sizes of the two parts; the stylesheet zooms both by the same step. The dock's height is the table's
 * `dockHeight(400, 9)` (`@fpp/table/layout`), whose first 44 px hold reactions, which this game has none of: the
 * stylesheet tucks that strip under the felt (game.module.css, `.hand`).
 */
export const FELT: TableSize = { width: 400, height: 320 }
export const DOCK: TableSize = { width: 400, height: 166 }

/** How long the reveal takes before the outcome takes the hand's place (the table's reveal ends within 1.6 s). */
const SETTLE_MS = 1700
const TICK_MS = 100

/** The game's own words (strings.landing.<locale>.ts, `game`); the table's come from the room's catalogue. */
export type GameWords = {
  readonly topicOf: string
  readonly agreed: string
  readonly agreedNext: string
  readonly near: string
  readonly nearNext: string
  readonly split: string
  readonly splitNext: string
  readonly talkNext: string
  readonly noEstimate: string
  readonly start: { readonly text: string; readonly href: string }
  readonly skip: string
  readonly note: string
  readonly free: string
  readonly next: string
  readonly again: string
  readonly sound: string
}

export type GameProps = {
  readonly topics: readonly GameTopic[]
  readonly table: LandingMessages['app']
  readonly words: GameWords
  readonly locale: string
}

const NO_EFFECTS: never[] = []

/**
 * What the outcome says: what the felt does not. The felt shows every card and the agreement or the average, so the
 * outcome never names a value: it says how the round came out and what a real room does next.
 */
function outcomeOf(view: View, words: GameWords) {
  const summary = summarize(currentRound(view))
  if (summary.consensus) return { headline: words.agreed, line: words.agreedNext }
  if (summary.outcome === 'near') return { headline: words.near, line: words.nearNext }
  if (summary.outcome === 'split') return { headline: words.split, line: words.splitNext }
  return { headline: words.noEstimate, line: words.talkNext }
}

export function Game({ topics, table, words, locale }: GameProps) {
  const [nth, setNth] = useState(0)
  const topic = topics[nth]!
  const [deal, setDeal] = useState<Deal>(() => dealt(topic.view, { decides: false }))
  const [now, setNow] = useState(topic.now)
  const [shown, setShown] = useState(false)
  const [played, setPlayed] = useState(0)
  const [sound, setSound] = useState(false)
  const [still, setStill] = useState(false)
  // The bots vote once the visitor has: their cards are on the way from the first vote of a topic.
  const [started, setStarted] = useState(false)
  // The room's clock: the frame's time when the topic opened, moved on by the page's own clock from the first move.
  const clock = useRef<{ base: number; at: number | null }>({ base: topic.now, at: null })
  const read = useCallback(() => {
    const started = (clock.current.at ??= performance.now())
    return clock.current.base + (performance.now() - started)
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

  const tell = useCallback(
    (move: Move) => {
      const at = read()
      setNow(at)
      setDeal((current) => play(current, move, at))
    },
    [read],
  )

  useEffect(() => {
    if (!started) return
    const timers = topic.bots.map((bot) =>
      setTimeout(() => tell({ type: 'vote', seat: bot.seat, card: bot.card }), bot.after),
    )
    return () => {
      for (const timer of timers) clearTimeout(timer)
    }
  }, [started, topic, tell])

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

  // Once the cards have turned, the outcome takes the hand's place.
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

  // A new topic opens a fresh table on its own clock.
  const open = (next: number) => {
    const fresh = topics[next]!
    clock.current = { base: fresh.now, at: null }
    setStarted(false)
    setNth(next)
    setDeal(dealt(fresh.view, { decides: false }))
    setNow(fresh.now)
    setShown(false)
  }

  const self = topic.view.self
  const onIntent = useCallback(
    (intent: Intent) => {
      switch (intent.type) {
        case 'vote':
          setStarted(true)
          return tell({ type: 'vote', seat: self, card: intent.card })
        case 'clear':
          return tell({ type: 'clear', seat: self })
        case 'reveal':
          return tell({ type: 'reveal', by: self })
        case 'cancel':
          return tell({ type: 'cancel' })
        default:
          return
      }
    },
    [tell, self],
  )

  const preferences: Preferences = { calm: !sound, reducedMotion: still, sound, theme: 'light' }
  const outcome = shown && revealed ? outcomeOf(deal.view, words) : null
  const last = nth === topics.length - 1
  const title = deal.view.topics.find((candidate) => candidate.id === round.topic)?.title ?? ''

  return (
    <div className={styles.game} data-game data-step={outcome === null ? round.state : 'outcome'}>
      <div className={styles.head}>
        <p className={styles.count}>
          {formatMessage(words.topicOf, { no: nth + 1, count: topics.length }, locale)}
        </p>
        <p className={styles.topic}>{title}</p>
      </div>
      <div className={styles.fit}>
        <div className={styles.felt}>
          <Table
            view={deal.view}
            now={now}
            size={FELT}
            preferences={preferences}
            messages={messages}
            onIntent={onIntent}
            effects={NO_EFFECTS}
            part="felt"
            docked
          />
        </div>
        <div className={styles.dock}>
          {outcome === null ? (
            <div className={styles.hand}>
              <Table
                view={deal.view}
                now={now}
                size={DOCK}
                preferences={preferences}
                messages={messages}
                onIntent={onIntent}
                effects={NO_EFFECTS}
                part="dock"
                docked
              />
            </div>
          ) : (
            <div className={styles.outcome}>
              <p className={styles.headline}>{outcome.headline}</p>
              <p className={styles.line}>{outcome.line}</p>
              <div className={styles.actions}>
                <Button variant="primary" render={<a href={words.start.href} />}>
                  {words.start.text}
                </Button>
                <Button variant="secondary" onClick={() => open(last ? 0 : nth + 1)}>
                  {last ? words.again : words.next}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className={styles.foot}>
        {outcome === null ? (
          <>
            <a className={styles.skip} href={words.start.href}>
              {words.skip}
            </a>
            <span>{words.note}</span>
          </>
        ) : (
          <>
            <span>{words.free}</span>
            {played < 1 ? null : (
              <label className={styles.sound}>
                <Switch checked={sound} onCheckedChange={setSound} />
                {words.sound}
              </label>
            )}
          </>
        )}
      </div>
      <p className={styles.said} aria-live="polite">
        {outcome === null ? '' : `${outcome.headline} ${outcome.line}`}
      </p>
    </div>
  )
}
