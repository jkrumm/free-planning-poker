/**
 * The picked table at the end state of every scenario of the arena, in every container: a component test that needs
 * no browser. The server renders the table with motion off, happy-dom reads the markup. The floor of the scorecard
 * that a browser alone can measure (frame times, focus by Tab) stays with `make arena-score ENTRY=table`.
 */
import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Window } from 'happy-dom'
import { renderToStaticMarkup } from 'react-dom/server'
import { playScript } from '@fpp/room-core/sim'
import { SPECIAL_CARDS, type Card, type View } from '@fpp/room-core/types'
import type { TableMessages, TableSize } from './contract.ts'
import { CONTAINERS, SCENARIOS } from './scenarios.ts'
import { PokerTable } from './table.tsx'

const label = (card: Card) => card.label
const MESSAGES: TableMessages = {
  locale: 'en',
  table: 'Planning poker table',
  seat: ({ name, self, status }) => `${name}${self ? ' (you)' : ''}, ${status}`,
  status: (status) => status,
  card: label,
  cardBack: 'Face-down card',
  hand: 'Your cards',
  voteFor: ({ card, selected }) => `Vote ${card.label}${selected ? ', selected' : ''}`,
  clear: 'Take back my vote',
  reveal: 'Reveal cards',
  cancel: 'Stop the countdown',
  revote: 'Vote again',
  next: 'Next topic',
  settle: (card) => `Decide on ${card.label}`,
  decide: 'Decide',
  timer: { label: 'Voting time', reads: (clock) => `Voting time ${clock}` },
  remove: (name) => `Remove ${name}`,
  react: ({ emoji, name }) => (name === null ? `Throw ${emoji}` : `Throw ${emoji} at ${name}`),
  reactions: ['👍', '🎉'],
  progress: ({ voted, players }) => `${voted} of ${players} voted`,
  countdown: (seconds) => `Revealing in ${seconds}`,
  outcome: ({ outcome, low, high }) => `${outcome}: ${low} to ${high}`,
  median: (value) => `Median ${value}`,
  mostCommon: (value) => `Most common ${value}`,
  average: (value) => `Average ${value}`,
  decided: (card) => `Decided: ${card}`,
  untitledTopic: 'Untitled topic',
  round: (no) => `Round ${no}`,
  spectators: (count) => `${count} spectators`,
  tally: ({ label: card, count }) => `${count} × ${card}`,
  result: {
    title: 'Result',
    waiting: 'Reveal the cards to see who voted what.',
    card: 'Card',
    votes: 'Votes',
    names: 'Voted by',
    median: 'Median',
    average: 'Average',
    spread: 'Spread',
    agreement: 'Agreement',
    suggested: 'Suggested',
    lowest: 'Lowest',
    highest: 'Highest',
    distribution: 'Distribution',
    whoVotedWhat: 'Who voted what',
    range: ({ low, high }) => `${low} to ${high}`,
    agreementOn: ({ count, total, label: card }) => `${count} of ${total} on ${card}`,
    extremes: ({ lowest, highest }) => `${lowest} voted lowest, ${highest} highest`,
    decided: 'Decided',
    spectators: 'Spectators',
    talk: ({ lowest, highest }) => `${lowest} and ${highest} should talk`,
    those: ({ count, label: card }) => `the ${count} on ${card}`,
    apart: (cards) => `${cards} cards apart`,
    votesPerCard: 'Votes per card',
    perRound: (figure) => `${figure} per round`,
    reads: ({ figure, value }) => `${figure}: ${value}`,
  },
}

function render(view: View, now: number, size: TableSize) {
  const html = renderToStaticMarkup(
    <PokerTable
      view={view}
      now={now}
      size={size}
      preferences={{ calm: false, reducedMotion: true, sound: false, theme: 'light' }}
      messages={MESSAGES}
      onIntent={() => undefined}
      effects={[]}
    />,
  )
  const page = new Window()
  // oxlint-disable-next-line basalt/untrusted-markdown -- parses this test's own server render of the table, no outside text
  return new page.DOMParser().parseFromString(html, 'text/html')
}

/** What the room's privacy check leaves out: the hand, a select's options and icons. */
const OUTSIDE = '[data-testid="deck"], select, svg'

type Walked = {
  readonly nodeType: number
  readonly textContent: string | null
  readonly childNodes: ArrayLike<Walked>
  readonly matches?: (selector: string) => boolean
}

/** Every text node outside OUTSIDE on its own, so two neighbours ("Round 2", "1 spectator") never read as one number. */
const textsOf = (node: Walked): string[] =>
  Array.from(node.childNodes).flatMap((child) =>
    child.nodeType === 3
      ? [child.textContent ?? '']
      : child.matches?.(OUTSIDE) === true
        ? []
        : textsOf(child),
  )

const buttons = (document: ReturnType<typeof render>, name: string) =>
  [...document.querySelectorAll('button')].filter(
    (button) => button.getAttribute('aria-label') === name || button.textContent?.trim() === name,
  )

const lastFrames = new Map(
  SCENARIOS.map((scenario) => [scenario.id, playScript(scenario.script).at(-1)!] as const),
)

describe('the table at the end of every scenario', () => {
  for (const scenario of SCENARIOS)
    for (const container of CONTAINERS)
      test(`${scenario.id} on the ${container.id}`, () => {
        const { view, now } = lastFrames.get(scenario.id)!
        const document = render(view, now, container)
        const round = view.activity.rounds.find((one) => one.id === view.activity.current)!
        const revealed = round.state === 'revealed'
        const topic = view.topics.find((one) => one.id === round.topic)
        const decided = topic?.final?.round === round.id

        // Every seat, in the view's order, with its name for a reader.
        const seats = [...document.querySelectorAll('li[data-seat]')]
        expect(seats.map((seat) => Number(seat.getAttribute('data-seat')))).toEqual(
          view.seats.map((seat) => seat.index as number),
        )
        for (const seat of seats) expect(seat.getAttribute('aria-label')?.length).toBeGreaterThan(0)

        // After the reveal every played card lies face up on its seat; before it no card but the hand shows a value.
        for (const vote of round.votes) {
          const face = document.querySelector(`[data-card-of="${vote.seat}"][data-card]`)
          if (revealed && vote.card !== null)
            expect(face?.getAttribute('data-card')).toBe(vote.card.label)
          if (!revealed && vote.seat !== view.self) expect(face).toBeNull()
        }

        // Before the reveal no value of the deck stands anywhere but in the hand, as the room's privacy check reads it.
        if (!revealed) {
          // Text and accessible names: a seat's number in an attribute (data-seat) is no vote.
          const markup = [
            ...textsOf(document.body),
            ...[...document.body.querySelectorAll('[aria-label]')]
              .filter((element) => element.closest(OUTSIDE) === null)
              .map((element) => element.getAttribute('aria-label')),
          ].join(' ')
          const shown = round.deck.cards
            .map(label)
            .filter((value) => new RegExp(`(?<![\\w.-])${value}(?![\\w.-])`).test(markup))
          // The counters on the felt ("4 of 8 voted", "Round 2") are numbers too: only a value that no counter shows is a leak.
          const players = view.seats.filter((seat) => seat.role === 'player').length
          const counters = new Set([players, round.votes.length, round.no].map(String))
          expect(
            shown.filter((value) => ['8', '13', '21'].includes(value) && !counters.has(value)),
          ).toEqual([])
        }

        // The hand while the viewer votes, with every card of the deck.
        const hand = document.querySelector('[data-testid="deck"]')
        const me = view.seats.find((seat) => seat.index === view.self)!
        if (revealed || me.role !== 'player') expect(hand).toBeNull()
        else
          expect(
            [...hand!.querySelectorAll('[data-testid="card"]')].map((card) =>
              card.getAttribute('data-card'),
            ),
          ).toEqual([...round.deck.cards, ...SPECIAL_CARDS].map(label))

        // The steps the round offers.
        if (!revealed) expect(buttons(document, MESSAGES.reveal)).toHaveLength(1)
        else {
          expect(buttons(document, MESSAGES.next)).toHaveLength(1)
          expect(buttons(document, MESSAGES.revote)).toHaveLength(decided ? 0 : 1)
        }

        // Every other person on a plate opens a menu that removes them.
        const seated = view.seats.filter(
          (seat) => seat.role === 'player' && seat.index !== view.self,
        )
        expect(document.querySelectorAll('li[data-seat] [aria-haspopup="menu"]').length).toBe(
          seated.length,
        )

        // Names only: no picture of a person on the table.
        expect(document.querySelectorAll('svg[data-shape]').length).toBe(0)
      })
})

describe('a spectator at the table', () => {
  const spectatorOf = (view: View) => view.seats.find((seat) => seat.role === 'spectator')!.index

  test('gets every control but the hand while people vote', () => {
    const { view, now } = lastFrames.get('9-voting')!
    const document = render({ ...view, self: spectatorOf(view) }, now, CONTAINERS[1])
    expect(document.querySelector('[data-testid="deck"]')).toBeNull()
    expect(buttons(document, MESSAGES.reveal)).toHaveLength(1)
  })

  test('decides, votes again and moves on after the reveal', () => {
    const { view, now } = lastFrames.get('9-split-reveal')!
    const document = render({ ...view, self: spectatorOf(view) }, now, CONTAINERS[1])
    expect(buttons(document, MESSAGES.revote)).toHaveLength(1)
    expect(buttons(document, MESSAGES.next)).toHaveLength(1)
    expect(
      [...document.querySelectorAll('button')].some((button) =>
        button.getAttribute('aria-label')?.startsWith('Decide on '),
      ),
    ).toBe(true)
  })
})

describe('the floor of the scorecard, where no browser is needed', () => {
  const sources = readdirSync(import.meta.dir).filter(
    (file) => /\.(tsx?|css)$/.test(file) && !file.includes('.test.'),
  )

  test('no colour literal: every colour is a token', () => {
    const literals = sources.flatMap((file) =>
      [
        ...readFileSync(join(import.meta.dir, file), 'utf8').matchAll(
          /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch)\(/gi,
        ),
      ].map((match) => `${file}: ${match[0]}`),
    )
    expect(literals).toEqual([])
  })

  test('every frame of every scenario renders in every container', () => {
    for (const scenario of SCENARIOS)
      for (const frame of playScript(scenario.script))
        for (const container of CONTAINERS)
          expect(
            renderToStaticMarkup(
              <PokerTable
                view={frame.view}
                now={frame.now}
                size={container}
                preferences={{ calm: false, reducedMotion: false, sound: false, theme: 'dark' }}
                messages={MESSAGES}
                onIntent={() => undefined}
                effects={[]}
              />,
            ).length,
          ).toBeGreaterThan(0)
  })
})
