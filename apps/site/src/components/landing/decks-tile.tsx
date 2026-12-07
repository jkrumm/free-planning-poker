/**
 * The decks tile: the person's hand drawn from each built-in deck in turn. The room's reducer plays the table; the
 * tile swaps the deck of the round the view shows, which is all a deck changes in a hand. The switch under it picks one,
 * and stops the turns.
 */
import { useEffect, useRef, useState } from 'react'
import type { ScriptFrame } from '@fpp/room-core/sim'
import { BUILT_IN_DECK_IDS, DECKS, type BuiltInDeckId } from '@fpp/room-core/types'
import { Segmented } from 'basalt-ui/ui/segmented'
import type { LandingMessages } from './catalogue.ts'
import { Stage } from './stage.tsx'
import { tableMessages } from './table-messages.ts'

const TURN_MS = 2600

const withDeck = (frame: ScriptFrame, id: BuiltInDeckId): ScriptFrame => ({
  ...frame,
  view: {
    ...frame.view,
    activity: {
      ...frame.view.activity,
      rounds: frame.view.activity.rounds.map((round) =>
        round.id === frame.view.activity.current ? { ...round, deck: DECKS[id] } : round,
      ),
    },
  },
})

export type DecksTileProps = {
  /** The frame the room's reducer played at build time (frames.ts). */
  readonly frame: ScriptFrame
  readonly words: LandingMessages['app']
  readonly locale: string
  readonly label: string
  readonly names: Readonly<Record<BuiltInDeckId, string>>
}

export function DecksTile({ frame, words, locale, label, names }: DecksTileProps) {
  const box = useRef<HTMLDivElement>(null)
  const [deck, setDeck] = useState<BuiltInDeckId>(BUILT_IN_DECK_IDS[0])
  const [picked, setPicked] = useState(false)
  useEffect(() => {
    const element = box.current
    if (element === null || picked || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    let timer: ReturnType<typeof setInterval> | undefined
    const observer = new IntersectionObserver((entries) => {
      clearInterval(timer)
      if (!entries.some((entry) => entry.isIntersecting)) return
      timer = setInterval(
        () =>
          setDeck(
            (shown) =>
              BUILT_IN_DECK_IDS[(BUILT_IN_DECK_IDS.indexOf(shown) + 1) % BUILT_IN_DECK_IDS.length]!,
          ),
        TURN_MS,
      )
    })
    observer.observe(element)
    return () => {
      clearInterval(timer)
      observer.disconnect()
    }
  }, [picked])
  return (
    <div ref={box} className="flex flex-col gap-3">
      <Stage frame={withDeck(frame, deck)} size="tile" messages={tableMessages(words, locale)} />
      <Segmented<BuiltInDeckId>
        size="sm"
        fill
        aria-label={label}
        value={deck}
        onValueChange={(value) => {
          setPicked(true)
          setDeck(value)
        }}
        options={BUILT_IN_DECK_IDS.map((id) => ({ value: id, label: names[id] }))}
      />
    </div>
  )
}
