/**
 * The hero's table (docs/v9/UX.md, The marketing site), which the visitor plays: five people have voted face down, the
 * visitor picks a card from the hand and turns the cards with the table's own Reveal cards. Round one splits; Vote again
 * starts round two, after the talk, where the five agree on 5. Every frame was played by the room's reducer at build
 * time (frames.ts) and packed (play.ts): a card, a reveal and a new round only choose which frame the table shows, so
 * the browser runs no reducer.
 *
 * The HTML holds the visitor's turn of round one, still; nothing moves until the visitor acts, and with reduced motion
 * a change shows its end state at once. The page mounts the island twice, wide and tall, and only the one the page
 * shows is visible and hydrates (`client:visible`); a box never measures itself, so nothing shifts.
 */
import { useEffect, useRef, useState } from 'react'
import { Table } from '@fpp/table'
import type { Intent, TableMessages } from '@fpp/table/contract'
import { Button } from 'basalt-ui/ui/button'
import type { LandingMessages } from './catalogue.ts'
import { viewOf, type HeroPlay, type Moment } from './play.ts'
import { tableMessages } from './table-messages.ts'
import styles from './hero.module.css'

/** The two design sizes of the hero's table: the felt and the hand under it. */
export const HERO_SIZES = {
  wide: { felt: { width: 1120, height: 520 }, dock: { width: 1120, height: 166 } },
  tall: { felt: { width: 360, height: 420 }, dock: { width: 360, height: 166 } },
} as const

export type HeroWords = {
  readonly turn: string
  readonly voted: string
  readonly spread: string
  readonly second: string
  readonly agreed: string
  readonly apart: string
  readonly replay: string
}

export type HeroTableProps = {
  readonly play: HeroPlay
  readonly words: LandingMessages['app']
  readonly hints: HeroWords
  readonly label: string
  readonly locale: string
  readonly layout: keyof typeof HERO_SIZES
}

type Phase = { readonly round: 0 | 1; readonly card: string | null; readonly revealed: boolean }

const START: Phase = { round: 0, card: null, revealed: false }
const NO_EFFECTS: never[] = []

function momentOf(play: HeroPlay, phase: Phase): Moment {
  const round = play.rounds[phase.round]
  if (phase.revealed) return round.revealed[phase.card ?? ''] ?? round.turn
  return phase.card === null ? round.turn : (round.voted[phase.card] ?? round.turn)
}

/** The visitor's turn, then their card, then the reveal: the line under the felt says what to do next. */
function hintOf(phase: Phase, decided: boolean, hints: HeroWords): string {
  if (!phase.revealed)
    return phase.card !== null ? hints.voted : phase.round === 0 ? hints.turn : hints.second
  if (phase.round === 0) return hints.spread
  return decided ? hints.agreed : hints.apart
}

/** Motion follows the visitor's setting once the island runs; the HTML, drawn before, is still either way. */
function useStill(): boolean {
  const [still, setStill] = useState(true)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setStill(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return still
}

export function HeroTable({ play, words, hints, label, locale, layout }: HeroTableProps) {
  const [phase, setPhase] = useState<Phase>(START)
  const still = useStill()
  const next = useRef<HTMLButtonElement>(null)
  const hand = useRef<HTMLDivElement>(null)
  // Set by the visitor's own act on the table, so the focus follows only a keyboard or a pointer that was here.
  const acted = useRef(false)
  const moment = momentOf(play, phase)
  const view = viewOf(play, moment)
  const decided = view.topics[0]?.final != null
  const messages: TableMessages = tableMessages(words, locale)
  const sizes = HERO_SIZES[layout]
  const preferences = { calm: true, reducedMotion: still, sound: false, theme: 'light' } as const

  // The step that follows the visitor's act takes the keyboard: after the reveal the next button, after Vote again or
  // Play again the hand's first card. Voting never changes `revealed`, so a vote leaves the focus where it is.
  useEffect(() => {
    if (!acted.current) return
    if (phase.revealed) next.current?.focus()
    else hand.current?.querySelector('button')?.focus()
  }, [phase.revealed])

  const onIntent = (intent: Intent) => {
    acted.current = true
    setPhase((shown) => {
      if (shown.revealed) return shown
      if (intent.type === 'vote') return { ...shown, card: intent.card.label }
      if (intent.type === 'clear') return { ...shown, card: null }
      if (intent.type === 'reveal') return { ...shown, revealed: true }
      return shown
    })
  }
  const advance = () =>
    setPhase(phase.round === 0 ? { round: 1, card: null, revealed: false } : START)

  return (
    <section
      className={styles.play}
      data-layout={layout}
      data-round={phase.round + 1}
      data-revealed={phase.revealed}
      aria-label={label}
    >
      <div className={styles[layout]}>
        <div className={styles.felt} data-frame-felt>
          <Table
            view={view}
            now={moment.now}
            size={sizes.felt}
            preferences={preferences}
            messages={messages}
            onIntent={onIntent}
            effects={NO_EFFECTS}
            part="felt"
          />
        </div>
      </div>
      <p className={styles.hint} aria-live="polite" data-hint>
        {hintOf(phase, decided, hints)}
      </p>
      <div className={styles[layout]}>
        <div className={styles.dock}>
          {phase.revealed ? (
            <div className={styles.next}>
              <Button
                ref={next}
                variant={phase.round === 0 ? 'primary' : 'secondary'}
                onClick={advance}
              >
                {phase.round === 0 ? words.revote : hints.replay}
              </Button>
            </div>
          ) : (
            <div className={styles.dockPart} ref={hand}>
              <Table
                view={view}
                now={moment.now}
                size={sizes.dock}
                preferences={preferences}
                messages={messages}
                onIntent={onIntent}
                effects={NO_EFFECTS}
                part="dock"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
