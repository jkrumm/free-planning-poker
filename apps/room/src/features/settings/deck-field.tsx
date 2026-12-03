import {
  BUILT_IN_DECK_IDS,
  DECKS,
  type BuiltInDeckId,
  type Command,
  type Deck,
  type DeckId,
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
import { deckText, MAX_CARDS, parseCustomDeck, type DeckProblem } from './custom-deck.ts'

const DECK_NAMES = {
  fibonacci: msg`Fibonacci`,
  'modified-fibonacci': msg`Modified Fibonacci`,
  't-shirt': msg`T-shirt sizes`,
  'powers-of-two': msg`Powers of two`,
  custom: msg`Custom`,
} as const

type SetDeck = (payload: Extract<Command, { type: 'room.setSettings' }>['payload']) => void

/** The deck: a built-in one at once, a custom one once its cards are typed and saved. */
export function DeckField(props: { readonly deck: Deck; readonly set: SetDeck }) {
  const { t, i18n } = useLingui()
  const { deck, set } = props
  // `custom` picked and not yet saved: the room keeps its deck while the cards are typed.
  const [typing, setTyping] = useState(false)
  const shown: DeckId = typing ? 'custom' : deck.id
  const choose = (id: string) => {
    if (id === 'custom') return setTyping(deck.id !== 'custom')
    setTyping(false)
    if ((BUILT_IN_DECK_IDS as readonly string[]).includes(id))
      set({ deck: DECKS[id as BuiltInDeckId] })
  }
  return (
    <>
      <FormField
        label={t`Deck`}
        description={
          <span data-testid="deck-cards" className="font-mono break-words">
            {deck.cards.map((card) => card.label).join(' ')}
          </span>
        }
        control={{ useValue: () => [shown as string, choose] }}
      >
        {(bind) => (
          <NativeSelect
            {...bind}
            data-testid="setting-deck"
            options={[...BUILT_IN_DECK_IDS, 'custom' as const].map((id) => ({
              value: id,
              label: i18n._(DECK_NAMES[id]),
            }))}
          />
        )}
      </FormField>
      {shown === 'custom' ? (
        <CustomDeck
          // Another seat's change of the deck starts the field again from the new cards.
          key={deckText(deck)}
          deck={deck}
          onSave={(next) => {
            setTyping(false)
            set({ deck: next })
          }}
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
    tooMany: t`A deck holds at most ${max} cards.`,
    entry: t`“${entry}” is no card. Use a number, or a name of up to 8 characters with its number, such as S=2.`,
    duplicate: t`“${entry}” repeats a card or a number.`,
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
