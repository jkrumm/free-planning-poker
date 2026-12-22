/**
 * "What the others receive": the reader picks a card, and two panes show what the server sends to each of two browsers, as cards
 * and as the message itself. Every pane is the room's own `project` (room.ts). The HTML holds the round with an 8 picked; the
 * rules load on the first reach (client:interaction).
 */
import { useState } from 'react'
import { DECKS } from '@fpp/room-core/types'
import { Button } from 'basalt-ui/ui/button'
import type { StoryWords } from '../../strings.story.en.ts'
import { PlayingCard } from '../guide/playing-card.tsx'
import { again, openRoom, OTHER, paneLines, paneOf, pick, reveal, YOU, type Pane } from './room.ts'
import s from './panes.module.css'

const NEW_LINE = '\n'

export type PanesProps = { readonly words: StoryWords['receive'] }

type ViewProps = {
  readonly title: string
  readonly pane: Pane
  readonly names: readonly [string, string]
  readonly faceDown: string
}

function View({ title, pane, names, faceDown }: ViewProps) {
  return (
    <section className={s.pane} aria-label={title}>
      <h3>{title}</h3>
      <ul className={s.felt}>
        {names.map((name, seat) => {
          const vote = pane.votes.find((one) => one.seat === seat)
          const label = vote?.card?.label ?? null
          return (
            <li key={name}>
              {vote === undefined ? (
                <span className={s.empty} aria-hidden="true" />
              ) : (
                <span key={label ?? ''} className={label === null ? undefined : s.face}>
                  <PlayingCard label={label} />
                  <span className={s.unseen}>{label ?? faceDown}</span>
                </span>
              )}
              <span>{name}</span>
            </li>
          )
        })}
      </ul>
      <pre className={s.message}>
        {paneLines(pane).map((line, nth) => (
          <span key={nth} data-card={line.card}>
            {line.text}
            {NEW_LINE}
          </span>
        ))}
      </pre>
    </section>
  )
}

export function Panes({ words }: PanesProps) {
  const names = [words.you, words.other] as const
  const [card, setCard] = useState<string | null>(words.card)
  const [room, setRoom] = useState(() => pick(openRoom(names, words.otherCard), words.card))
  const yours = paneOf(room, YOU)
  const revealed = yours.state === 'revealed'

  function choose(label: string) {
    setRoom(pick(room, label))
    setCard(label)
  }

  /** The button is the reveal and then the next round: the second click of a double click must not take the reveal away. */
  function turn(clicks: number) {
    if (revealed && clicks > 1) return
    if (revealed) setCard(null)
    setRoom(revealed ? again(room, words.otherCard) : reveal(room))
  }

  const says = revealed
    ? words.revealed
    : card === null
      ? words.waiting
      : words.hidden.replace('{card}', card)

  return (
    <div className={s.receive} data-receive={yours.state}>
      <div className={s.controls}>
        <fieldset className={s.hand}>
          <legend>{words.hand}</legend>
          {DECKS.fibonacci.cards.map(({ label }) => (
            <button
              type="button"
              key={label}
              className={s.pick}
              aria-pressed={label === card}
              aria-label={label}
              disabled={revealed}
              onClick={() => choose(label)}
            >
              <PlayingCard label={label} />
            </button>
          ))}
        </fieldset>
        <Button variant="primary" disabled={card === null} onClick={(event) => turn(event.detail)}>
          {revealed ? words.again : words.turn}
        </Button>
      </div>
      <div className={s.panes}>
        <View title={words.yours} pane={yours} names={names} faceDown={words.faceDown} />
        <View
          title={words.theirs}
          pane={paneOf(room, OTHER)}
          names={names}
          faceDown={words.faceDown}
        />
      </div>
      <p className={s.says} aria-live="polite">
        {says}
      </p>
    </div>
  )
}
