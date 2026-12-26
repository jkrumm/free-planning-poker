/**
 * The result card's clicks on a DOM: beside the table a row opens nothing and a button widens the card, under it the
 * row keeps its sheet. A file of its own: a registered DOM slows every server render of table.test.tsx.
 */
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { playScript } from '@fpp/room-core/sim'
import { SPECIAL_CARDS } from '@fpp/room-core/types'
import { MESSAGES } from '../test/messages.ts'
import type { Intent, TableSize, TableProps } from './contract.ts'
import { CONTAINERS, SCENARIOS } from './scenarios.ts'
import { PokerTable } from './table.tsx'

beforeAll(registerDom)
afterAll(unregisterDom)

const { view, now } = playScript(SCENARIOS.find((one) => one.id === '9-split-reveal')!.script).at(
  -1,
)!
const settled = playScript(SCENARIOS.find((one) => one.id === '9-settled')!.script).at(-1)!
const [phone, laptop] = CONTAINERS

async function mount(
  size: TableSize,
  {
    part,
    round = { view, now },
    pokes,
    before = null,
    onIntent = () => undefined,
    locale = MESSAGES.locale,
    words,
  }: {
    locale?: string
    /** The host's messages, where a test watches them. */
    words?: TableProps['messages']
    part?: 'result' | 'card'
    round?: { view: typeof view; now: number }
    pokes?: 'ready' | 'resting'
    before?: TableProps['before']
    onIntent?: (intent: Intent) => void
  } = {},
) {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  // One object for every draw, as a host keeps it: the panel compares it by identity.
  const messages = words ?? { ...MESSAGES, locale }
  const draw = (at: { view: typeof view; now: number }, poking = pokes, intent = onIntent) =>
    act(async () => {
      root.render(
        <PokerTable
          view={at.view}
          now={at.now}
          before={before}
          {...(poking === undefined ? {} : { pokes: poking })}
          size={size}
          {...(part === undefined ? {} : { part })}
          preferences={{ calm: false, reducedMotion: true, sound: false, theme: 'light' }}
          messages={messages}
          onIntent={intent}
          effects={[]}
        />,
      )
    })
  await draw(round)
  // The result card is lazy: wait for its parts, then for the render they allow.
  await act(async () => {
    await Promise.all([import('./panel.tsx'), import('./voters.tsx')])
  })
  const unmount = async () => {
    await act(async () => root.unmount())
    host.remove()
  }
  return { host, unmount, draw }
}

const click = (element: Element) => act(async () => (element as HTMLElement).click())
const dialogs = () => document.querySelectorAll('[role="dialog"]').length
const named = (host: Element, name: string) => host.querySelector(`button[aria-label="${name}"]`)
const { expand, collapse } = MESSAGES.result!

describe('before the reveal', () => {
  const PLAYERS = ['Mara', 'Jonas', 'Aiko', 'Luis', 'Ngozi']
  /** Five players and one who watches; the first `voted` of the players have a card on the table. */
  const open = (voted: number) =>
    playScript({
      seed: 1,
      room: 'Team',
      steps: [
        {
          after: 0,
          actions: [
            ...PLAYERS.map((name) => ({ do: 'join' as const, name, role: 'player' as const })),
            { do: 'join' as const, name: 'Zoë', role: 'spectator' as const },
            ...PLAYERS.slice(0, voted).map((_, seat) => ({
              do: 'vote' as const,
              seat,
              card: '5',
            })),
          ],
        },
      ],
    }).at(-1)!
  /** Each list of the card as its heading and its names. */
  const lists = (host: Element) =>
    [...host.querySelectorAll('table')].map((table) => [
      [...table.querySelectorAll('th')].at(-1)?.textContent,
      table.querySelector('tbody tr td:last-child')?.textContent,
    ])
  const { names, missing } = MESSAGES.result!

  for (const [where, size, part] of [
    ['beside the table', laptop, undefined],
    ['in a sheet of its own', phone, 'result'],
  ] as const)
    test(`${where} the card names who has voted and who has not, and no spectator`, async () => {
      const options = { round: open(2), ...(part === undefined ? {} : { part }) }
      const { host, unmount } = await mount(size, options)
      expect(lists(host)).toEqual([
        [names, 'Mara, Jonas'],
        [missing, 'Aiko, Luis, Ngozi'],
      ])
      await unmount()
    })

  test('a host that offers pokes gets one on every name still missing but one’s own, resting when it says so', async () => {
    const sent: Intent[] = []
    const { host, unmount, draw } = await mount(laptop, {
      part: 'card',
      round: open(2),
      pokes: 'ready',
      onIntent: (intent) => sent.push(intent),
    })
    const buttons = () => [...host.querySelectorAll<HTMLElement>('[data-testid="poke"]')]
    const seats = () => [...host.querySelectorAll('[data-testid="missing-seat"]')]
    expect(buttons().map((button) => button.getAttribute('aria-label'))).toEqual([
      'Poke Aiko',
      'Poke Luis',
      'Poke Ngozi',
    ])
    await click(buttons()[1]!)
    expect(sent).toEqual([{ type: 'poke', seat: 3 as never }])
    await draw(open(2), 'resting')
    expect(buttons().map((button) => button.getAttribute('aria-disabled'))).toEqual(
      buttons().map(() => 'true'),
    )
    // Aiko votes: her place stays, unseen, so nobody's button moves.
    await draw(open(3), 'ready')
    expect(seats().map((seat) => /pokeKept/.test(seat.className))).toEqual([true, false, false])
    await unmount()

    const own = await mount(laptop, { part: 'card', round: open(0), pokes: 'ready' })
    expect(own.host.querySelectorAll('[data-testid="missing-seat"]')).toHaveLength(5)
    expect(own.host.querySelectorAll('[data-testid="poke"]')).toHaveLength(4)
    await own.unmount()
  })

  test('an empty list is not drawn', async () => {
    const none = await mount(laptop, { round: open(0) })
    expect(lists(none.host).map(([heading]) => heading)).toEqual([missing])
    await none.unmount()
    const all = await mount(laptop, { round: open(PLAYERS.length) })
    expect(lists(all.host).map(([heading]) => heading)).toEqual([names])
    await all.unmount()
  })
})

describe('beside the table', () => {
  test('a new onIntent does not render the panel again', async () => {
    let rendered = 0
    // Beside a felt only the panel writes the round's number.
    const words = {
      ...MESSAGES,
      round: (no: number) => {
        rendered += 1
        return MESSAGES.round(no)
      },
    }
    const { unmount, draw } = await mount(laptop, { part: 'card', words })
    const before = rendered
    expect(before).toBeGreaterThan(0)
    await draw({ view, now }, undefined, () => undefined)
    expect(rendered).toBe(before)
    await unmount()
  })

  test('the lists offer no column resizing', async () => {
    const { host, unmount } = await mount(laptop)
    expect(host.querySelector('thead')).not.toBeNull()
    expect(host.querySelector('[data-slot="table-resize"]')).toBeNull()
    await unmount()
  })

  test('a click on a row opens no dialog', async () => {
    const { host, unmount } = await mount(laptop)
    await click(host.querySelector('tbody tr td')!)
    expect(dialogs()).toBe(0)
    await unmount()
  })

  test('the card has a button that expands it and collapses it again', async () => {
    const { host, unmount } = await mount(laptop)
    expect(named(host, expand!)!.getAttribute('aria-pressed')).toBe('false')
    await click(named(host, expand!)!)
    expect(named(host, collapse!)!.getAttribute('aria-pressed')).toBe('true')
    await click(named(host, collapse!)!)
    expect(named(host, expand!)!.getAttribute('aria-pressed')).toBe('false')
    await unmount()
  })
})

describe('read out in a translated page', () => {
  test('the chart adds no sentence of its own: the list under it says the votes', async () => {
    const { host, unmount } = await mount(laptop)
    expect(host.querySelector('[data-basalt-chart]')).not.toBeNull()
    expect(host.querySelector('[data-basalt-chart-summary]')).toBeNull()
    await unmount()
  })

  test.each(['es', 'fr', 'pt-BR'])(
    'a card’s tally and mark join with a comma in %s',
    async (locale) => {
      const { host, unmount } = await mount(laptop, { locale })
      const reads = [...host.querySelectorAll('tbody tr td:first-child')].map(
        (cell) => cell.textContent!,
      )
      expect(reads.some((read) => read.endsWith(', Lowest'))).toBe(true)
      await unmount()
    },
  )
})

describe('the result list beside the table', () => {
  test('adds no tab stop and no column menu', async () => {
    const { host, unmount } = await mount(laptop, { part: 'card' })
    expect(host.querySelector('tbody tr')).not.toBeNull()
    expect(host.querySelectorAll('tbody tr[tabindex], thead button').length).toBe(0)
    await unmount()
  })
})

describe('under the table', () => {
  test('a click on a row still opens the row’s sheet', async () => {
    const { host, unmount } = await mount(phone)
    await click(host.querySelector('tbody tr td')!)
    expect(dialogs()).toBe(1)
    await unmount()
  })

  test('the row’s sheet is titled with the card and its tally, and holds words only', async () => {
    const { host, unmount } = await mount(phone)
    const cell = host.querySelector('tbody tr td')!
    // The card's cell reads as the card and its tally, "1 × 2, lowest".
    const reads = cell.textContent!
    expect(reads).toContain('×')
    await click(cell)
    const dialog = document.querySelector('[role="dialog"]')!
    const title = document.getElementById(dialog.getAttribute('aria-labelledby')!)!
    expect(title.textContent).toBe(reads)
    expect(dialog.textContent).not.toContain('[object Object]')
    await unmount()
  })

  test('the card has no expand button', async () => {
    const { host, unmount } = await mount(phone)
    expect(named(host, expand!)).toBeNull()
    await unmount()
  })
})

describe('a second vote on the topic', () => {
  const again = playScript(SCENARIOS.find((one) => one.id === '9-second-vote')!.script).at(-1)!
  const current = again.view.activity.current
  /** The second round with its cards up: everybody on `labels`, in turn. */
  const shown = (labels: readonly string[]) => ({
    ...again,
    view: {
      ...again.view,
      activity: {
        ...again.view.activity,
        rounds: again.view.activity.rounds.map((round) =>
          round.id !== current
            ? round
            : {
                ...round,
                state: 'revealed' as const,
                votes: round.votes.map((vote, nth) => ({
                  ...vote,
                  card: round.deck.cards.find(
                    (card) => card.label === labels[nth % labels.length],
                  )!,
                })),
              },
        ),
      },
    },
  })
  const before = { low: '3', high: '13' }
  const line = 'Round before: 3 to 13'

  test('names the ends of the round before in the foot, only once its own cards are up', async () => {
    const { host, unmount, draw } = await mount(laptop, { part: 'card', round: again, before })
    expect(host.textContent).not.toContain('Round before')
    await draw(shown(['5', '8']))
    expect(host.textContent).toContain(line)
    expect(host.textContent).toContain('Average')
    // A room that found together reads it too: that is the moment it matters.
    await draw(shown(['5']))
    expect(host.textContent).toContain(line)
    await unmount()
  })

  test('names it in the phone’s summary line, and a first round names none', async () => {
    const { host, unmount } = await mount(phone, {
      part: 'result',
      round: shown(['5', '8']),
      before,
    })
    expect(host.querySelector('[data-testid="result-summary"]')!.textContent).toContain(line)
    await unmount()
    const first = await mount(laptop, { part: 'card' })
    expect(first.host.textContent).not.toContain('Round before')
    await first.unmount()
  })
})

describe('in a sheet of its own', () => {
  const summary = (host: Element) => host.querySelector('[data-testid="result-summary"]')

  test('the card leads with the average, so a short rest of the sheet still shows the answer', async () => {
    const { host, unmount } = await mount(phone, { part: 'result' })
    const lead = summary(host)!
    expect(lead.textContent).toContain('Average 6.7')
    // Before the rows, not after them.
    const rows = host.querySelector('tbody')!
    expect(lead.compareDocumentPosition(rows) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await unmount()
  })

  test('a decided round names its card in the lead', async () => {
    const { host, unmount } = await mount(phone, { part: 'result', round: settled })
    expect(summary(host)!.textContent).toContain('Decided: 8')
    // The chosen row alone keeps its bar: the others' would be the loudest thing in the card.
    const tones = [...host.querySelectorAll<HTMLElement>('[data-row-tone]')]
    expect(tones.map((row) => row.dataset['rowTone'])).toEqual(['accent'])
    await unmount()
  })

  test('a round of ? and breaks has no average, and its decision leads alone', async () => {
    const [unsure, pause] = SPECIAL_CARDS
    const votes = (nth: number) => (nth % 2 === 0 ? unsure! : pause!)
    const { activity } = settled.view
    const numberless = {
      ...settled,
      view: {
        ...settled.view,
        activity: {
          ...activity,
          rounds: activity.rounds.map((round) => ({
            ...round,
            votes: round.votes.map((vote, nth) => ({ ...vote, card: votes(nth) })),
          })),
        },
      },
    }
    const { host, unmount } = await mount(phone, { part: 'result', round: numberless })
    expect(summary(host)?.textContent).toBe('Decided: 8')
    await unmount()
  })

  test('the card under a table of its own has no lead: the felt says the average', async () => {
    const { host, unmount } = await mount(phone)
    expect(summary(host)).toBeNull()
    await unmount()
  })
})
