/**
 * Challenger A's hero (plan row land-fpp-a): the real table with seven votes face down, beside the messages one seat
 * received for that round from a room of the API (wire.ts). The table's own Reveal turns the cards and drops the one
 * message that carries them into the log, the counter from 0 to 7: the bold moment of the page. After it, Play again
 * replays the votes, each with its message, and waits for the reveal again; the table's Vote again and Next topic do
 * the same.
 *
 * No shift: the HTML holds the table waiting for the reveal, the lying felt and the standing one, of which the
 * stylesheet shows the one its width fits (reveal.module.css); the island wakes on the first pointer, focus or touch
 * (client:interaction), which presses a Reveal pressed meanwhile. Under reduced motion every step is a still frame.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { Intent } from '@fpp/table/contract'
import { Button } from 'basalt-ui/ui/button'
import type { LandingMessages } from '../landing/catalogue.ts'
import { Stage } from '../landing/stage.tsx'
import { tableMessages } from '../landing/table-messages.ts'
import type { WireLine } from './wire.ts'
import styles from './reveal.module.css'

/** How long the cards keep turning after the reveal: the table's wave ends within 1.6 s. */
const SETTLE_MS = 1600

export type RevealWords = {
  readonly received: string
  readonly cards: string
  readonly before: string
  readonly after: string
  readonly again: string
  readonly captured: string
  readonly script: string
}

export type RevealProps = {
  /** The round's frames (frames.ts, `reveal`): seated, one per vote, the reveal last. */
  readonly frames: readonly ScriptFrame[]
  readonly lines: readonly WireLine[]
  readonly table: LandingMessages['app']
  readonly locale: string
  readonly words: RevealWords
}

const CARD = /("card":\{[^}]*\})/

/** A message as the socket carried it, every card in it marked. */
function Message({ text }: { readonly text: string }) {
  const parts = text.split(CARD)
  return (
    <code className={styles.code}>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <mark key={index} className={styles.card}>
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </code>
  )
}

export function Reveal({ frames, lines, table, locale, words }: RevealProps) {
  const last = frames.length - 1
  const waiting = last - 1
  const [index, setIndex] = useState(waiting)
  const [moving, setMoving] = useState(false)
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(pending.current), [])

  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const reveal = () => {
    clearTimeout(pending.current)
    setIndex(last)
    if (still()) return setMoving(false)
    setMoving(true)
    pending.current = setTimeout(() => setMoving(false), SETTLE_MS)
  }

  const replay = () => {
    clearTimeout(pending.current)
    if (still()) {
      setMoving(false)
      return setIndex(waiting)
    }
    const show = (at: number) => {
      setIndex(at)
      setMoving(true)
      if (at === waiting) {
        pending.current = setTimeout(() => setMoving(false), SETTLE_MS)
        return
      }
      pending.current = setTimeout(
        () => show(at + 1),
        frames[at + 1]!.elapsed - frames[at]!.elapsed,
      )
    }
    show(0)
  }

  const onIntent = (intent: Intent) => {
    if (intent.type === 'reveal') return reveal()
    if (intent.type === 'revote' || intent.type === 'next') return replay()
  }

  const messages = tableMessages(table, locale)
  const frame = frames[index]!
  const shown = lines.filter((line) => line.at <= index)
  const cards = shown.reduce((sum, line) => sum + line.cards, 0)
  const revealed = index === last

  return (
    <div className={styles.reveal}>
      <div className={styles.body} data-reveal data-state={revealed ? 'revealed' : 'voting'}>
        <div className={styles.table}>
          <div className={styles.wide}>
            <Stage
              frame={frame}
              size="lying"
              part="felt"
              messages={messages}
              moving={moving}
              onIntent={onIntent}
            />
          </div>
          <div className={styles.tall}>
            <Stage
              frame={frame}
              size="felt"
              part="felt"
              messages={messages}
              moving={moving}
              onIntent={onIntent}
            />
          </div>
        </div>
        <div className={styles.wire}>
          <p className={styles.head}>
            <span>{words.received}</span>
            <span className={styles.count} data-count={cards}>
              <strong className={styles.number}>{cards}</strong>
              <span>{words.cards}</span>
            </span>
          </p>
          <ol className={styles.log} aria-label={words.received}>
            {shown.map((line, nth) => (
              <li
                key={line.key}
                className={styles.line}
                data-kind={line.kind}
                style={{ '--i': nth } as CSSProperties}
              >
                <Message text={line.text} />
              </li>
            ))}
          </ol>
          <p className={styles.foot}>
            <a href={words.script}>{words.captured}</a>
          </p>
        </div>
        <div className={styles.say}>
          <p className={styles.said} aria-live="polite">
            {revealed ? words.after : words.before}
          </p>
          {revealed ? (
            <Button variant="secondary" size="sm" onClick={replay} disabled={moving}>
              {words.again}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
