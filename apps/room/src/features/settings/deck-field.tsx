import { THEMED_DECK_IDS, THEMED_DECKS, type ThemedDeckId } from '@fpp/room-core/themed-decks'
import {
  BUILT_IN_DECK_IDS,
  DECKS,
  type Command,
  type Deck,
  type DeckId,
  MAX_CARDS,
} from '@fpp/room-core/types'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { NativeSelect } from 'basalt-ui/ui/select'
import { useState } from 'react'
import { deckText, parseCustomDeck, type DeckProblem } from './custom-deck.ts'

const DECK_NAMES = {
  fibonacci: msg`Fibonacci`,
  'modified-fibonacci': msg`Modified Fibonacci`,
  't-shirt': msg`T-shirt sizes`,
  'powers-of-two': msg`Powers of two`,
  fruit: msg`Fruit`,
  animals: msg`Animals`,
  custom: msg`Custom`,
} as const

/** The decks on offer, in the list's order: each one a pick deals as it is. */
const OFFERED = { ...DECKS, ...THEMED_DECKS }
const isOffered = (id: string): id is keyof typeof OFFERED => id in OFFERED

/** What the list calls a deck: a themed one is a custom deck on the wire, known by its cards. */
const offeredAs = (deck: Deck): DeckId | ThemedDeckId =>
  THEMED_DECK_IDS.find((id) => deckText(THEMED_DECKS[id]) === deckText(deck)) ?? deck.id

type SetDeck = (payload: Extract<Command, { type: 'room.setSettings' }>['payload']) => void

/** The deck: a built-in or a themed one at once, a custom one once its cards are typed and saved. */
export function DeckField(props: {
  readonly deck: Deck
  /** The deck the open round plays: it keeps its own while a card is in, so a change waits for the next round. */
  readonly roundDeck: Deck
  readonly set: SetDeck
}) {
  const { t, i18n } = useLingui()
  const { deck, set } = props
  const later = deckText(props.roundDeck) !== deckText(deck)
  // The room's cards over which `custom` was picked: the field stays, with what is typed, until the room's deck is
  // another one. A saved deck the room has not taken (offline, refused) can so be sent again.
  const cards = deckText(deck)
  const [over, setOver] = useState<string | null>(null)
  if (over !== null && over !== cards) setOver(null)
  const offered = offeredAs(deck)
  const shown = over === cards ? 'custom' : offered
  const choose = (id: string) => {
    if (id === 'custom') return setOver(offered === 'custom' ? null : cards)
    setOver(null)
    if (isOffered(id)) set({ deck: OFFERED[id] })
  }
  return (
    <>
      <FormField
        layout="stack"
        label={t`Deck`}
        description={
          <>
            <span data-testid="deck-cards" className="font-mono break-words">
              {deck.cards.map((card) => card.label).join(' ')}
            </span>
            {later ? (
              <span className="block" data-testid="deck-later">
                {t`Applies from the next round.`}
              </span>
            ) : null}
          </>
        }
        control={{ useValue: () => [shown as string, choose] }}
      >
        {(bind) => (
          <NativeSelect
            {...bind}
            data-testid="setting-deck"
            options={[...BUILT_IN_DECK_IDS, ...THEMED_DECK_IDS, 'custom' as const].map((id) => ({
              value: id,
              label: i18n._(DECK_NAMES[id]),
            }))}
          />
        )}
      </FormField>
      {shown === 'custom' ? (
        <CustomDeck
          // Another seat's change of the deck starts the field again from the new cards.
          key={cards}
          deck={deck}
          onSave={(next) => set({ deck: next })}
        />
      ) : null}
    </>
  )
}

function CustomDeck(props: { readonly deck: Deck; readonly onSave: (deck: Deck) => void }) {
  const { t } = useLingui()
  const control = useLocalControl(() => deckText(props.deck))
  const [text] = useControl(control)
  const [problem, setProblem] = useState<DeckProblem | null>(null)
  const max = MAX_CARDS
  const entry = problem !== null && 'entry' in problem ? problem.entry : ''
  const said: Readonly<Record<DeckProblem['reason'], string>> = {
    empty: t`Type at least one card.`,
    tooMany: t`A deck holds at most ${max} cards. Remove some.`,
    entry: t`“${entry}” does not work as a card. Use a number, or a name of up to 8 characters with its number, such as S=2.`,
    duplicate: t`“${entry}” repeats a card or a number. Remove it.`,
  }
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = parseCustomDeck(text)
        setProblem(parsed.ok ? null : parsed.problem)
        if (parsed.ok) props.onSave(parsed.deck)
      }}
    >
      <FormField
        layout="stack"
        label={t`Card values`}
        description={t`Separate cards with spaces or commas. Every deck also offers “?” and the break card.`}
        control={control}
      >
        {(bind) => <Input {...bind} data-testid="custom-deck" autoComplete="off" />}
      </FormField>
      {problem === null ? null : (
        <Alert tone="bad" data-testid="custom-deck-error">
          {said[problem.reason]}
        </Alert>
      )}
      <Button type="submit" data-testid="custom-deck-save">
        {t`Use these cards`}
      </Button>
    </form>
  )
}
