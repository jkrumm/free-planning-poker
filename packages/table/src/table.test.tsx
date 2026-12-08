/**
 * The picked table at the end state of every scenario of the arena, in every container: a component test that needs
 * no browser. The server renders the table with motion off, happy-dom reads the markup. The floor of the scorecard
 * that a browser alone can measure (frame times, focus by Tab) stays with `make arena-score ENTRY=table`. The
 * clicks on the result card run on a registered DOM.
 */
import { registerDom, unregisterDom } from '../test/dom.ts'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Window } from 'happy-dom'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { playScript } from '@fpp/room-core/sim'
import { SPECIAL_CARDS, type View } from '@fpp/room-core/types'
import { label, MESSAGES } from '../test/messages.ts'
import type { TableSize } from './contract.ts'
import { CONTAINERS, SCENARIOS } from './scenarios.ts'
import { joinNames } from './result.ts'
import { PokerTable } from './table.tsx'

function render(
  view: View,
  now: number,
  size: TableSize,
  docked = false,
  messages = MESSAGES,
  center?: string,
) {
  const html = renderToStaticMarkup(
    <PokerTable
      view={view}
      now={now}
      size={size}
      preferences={{ calm: false, reducedMotion: true, sound: false, theme: 'light' }}
      messages={messages}
      onIntent={() => undefined}
      effects={[]}
      docked={docked}
      center={center}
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

// The result card is lazy, and a server render shows nothing for a part that has not loaded: one render asks for its
// parts, so every render below holds them, whichever test runs first.
const watched = lastFrames.get('9-voting')!
render(watched.view, watched.now, CONTAINERS[1])
await Promise.all([import('./panel.tsx'), import('./voters.tsx')])

test('names are joined with a separator in every language of the room', () => {
  const joined = ['en', 'de', 'es', 'fr', 'zh', 'pt-BR'].map((locale) =>
    joinNames(locale, ['Jonas', 'Luis']),
  )
  expect(joined.filter((names) => names.includes('JonasLuis'))).toEqual([])
  expect(joined[4]).toBe('Jonas、Luis')
})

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

        // The result card is in the page, so the check above read it too.
        expect(document.body.textContent).toContain(MESSAGES.result!.names)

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

describe('a docked table, whose host draws the round’s top strip', () => {
  const resetsOf = (document: ReturnType<typeof render>) => buttons(document, MESSAGES.reset!)

  test('draws no bar; while people vote the centre holds Reveal cards and a quiet Reset, and the hand stays', () => {
    const { view, now } = lastFrames.get('9-voting')!
    const document = render(view, now, CONTAINERS[1], true)
    expect(document.querySelector('header')).toBeNull()
    expect(document.querySelector('[data-testid="deck"]')).not.toBeNull()
    const [reveal] = buttons(document, MESSAGES.reveal)
    expect(reveal?.getAttribute('data-testid')).toBe('centre-reveal')
    expect(reveal?.hasAttribute('disabled')).toBe(false)
    expect(resetsOf(document)).toHaveLength(1)
    expect(resetsOf(document)[0]?.getAttribute('data-testid')).toBe('centre-reset')
    expect(buttons(document, MESSAGES.revote)).toHaveLength(0)
    expect(buttons(document, MESSAGES.next)).toHaveLength(0)
  })

  test('leaves the middle to the host’s content where it has some, such as the invitation', () => {
    const { view, now } = lastFrames.get('9-voting')!
    const document = render(view, now, CONTAINERS[0], true, MESSAGES, 'Invite your team')
    expect(document.body.textContent).toContain('Invite your team')
    expect(buttons(document, MESSAGES.reveal)).toHaveLength(0)
    expect(resetsOf(document)).toHaveLength(0)
  })

  test('Reveal cards is secondary until every player voted, then primary', () => {
    const open = lastFrames.get('9-voting')!
    const before = buttons(render(open.view, open.now, CONTAINERS[1], true), MESSAGES.reveal)[0]!
    const everyone = lastFrames.get('9-countdown')!
    const after = buttons(
      render(everyone.view, everyone.now, CONTAINERS[1], true),
      MESSAGES.reveal,
    )[0]!
    expect(before.getAttribute('data-variant') ?? before.className).not.toBe(
      after.getAttribute('data-variant') ?? after.className,
    )
  })

  test('Reveal cards is disabled with no vote in', () => {
    const { view, now } = lastFrames.get('9-voting')!
    const round = view.activity.rounds.find((one) => one.id === view.activity.current)!
    const none = {
      ...view,
      activity: {
        ...view.activity,
        rounds: view.activity.rounds.map((one) =>
          one.id === round.id ? { ...one, votes: [] } : one,
        ),
      },
    }
    const [reveal] = buttons(render(none, now, CONTAINERS[1], true), MESSAGES.reveal)
    expect(reveal?.hasAttribute('disabled')).toBe(true)
  })

  test('after the reveal the next steps are Vote again and Next topic, with Decide, and no Reset', () => {
    const { view, now } = lastFrames.get('9-split-reveal')!
    const document = render(view, now, CONTAINERS[1], true)
    expect(buttons(document, MESSAGES.revote)[0]?.getAttribute('data-testid')).toBe('centre-revote')
    expect(buttons(document, MESSAGES.next)[0]?.getAttribute('data-testid')).toBe('centre-next')
    expect(resetsOf(document)).toHaveLength(0)
    expect(
      [...document.querySelectorAll('button')].some((button) =>
        button.getAttribute('aria-label')?.startsWith('Decide on '),
      ),
    ).toBe(true)
  })

  test('a decided topic offers no Vote again, only Next topic', () => {
    const { view, now } = lastFrames.get('9-settled')!
    const document = render(view, now, CONTAINERS[1], true)
    expect(buttons(document, MESSAGES.revote)).toHaveLength(0)
    expect(buttons(document, MESSAGES.next)).toHaveLength(1)
  })

  test('a table whose host gave no word for Reset draws no Reset', () => {
    const { view, now } = lastFrames.get('9-voting')!
    const document = render(view, now, CONTAINERS[1], true, { ...MESSAGES, reset: undefined })
    expect(buttons(document, 'Reset')).toHaveLength(0)
    expect(buttons(document, MESSAGES.reveal)).toHaveLength(1)
  })
})

test('a host with no words for the result and Decide gets plain tallies and each card as a sentence', () => {
  const { view, now } = lastFrames.get('5-split-reveal')!
  const light = { ...MESSAGES, result: undefined, decide: undefined }
  const document = render(view, now, CONTAINERS[0], false, light)
  expect(document.body.textContent).toContain('2 × 5')
  expect(buttons(document, MESSAGES.settle(view.activity.rounds[0]!.deck.cards[4]!))).toHaveLength(
    1,
  )
})

describe('the result card on a DOM', () => {
  beforeAll(registerDom)
  afterAll(unregisterDom)

  async function mount(size: TableSize) {
    const { view, now } = lastFrames.get('9-split-reveal')!
    const host = document.body.appendChild(document.createElement('div'))
    const root = createRoot(host)
    await act(async () => {
      root.render(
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
    })
    const unmount = async () => {
      await act(async () => root.unmount())
      host.remove()
    }
    return { host, unmount }
  }

  const click = (element: Element) => act(async () => (element as HTMLElement).click())

  test('beside the table a click on a row opens no dialog', async () => {
    const { host, unmount } = await mount(CONTAINERS[1])
    const row = host.querySelector('tbody tr')!
    await click(row.querySelector('td')!)
    expect(document.querySelector('[role="dialog"]') === null).toBe(true)
    await unmount()
  })

  test('under the table a click on a row still opens the row’s sheet', async () => {
    const { host, unmount } = await mount(CONTAINERS[0])
    const row = host.querySelector('tbody tr')!
    await click(row.querySelector('td')!)
    expect(document.querySelector('[role="dialog"]') === null).toBe(false)
    await unmount()
  })

  test('beside the table the card has a button that expands it and collapses it again', async () => {
    const { host, unmount } = await mount(CONTAINERS[1])
    const named = (name: string) => host.querySelector(`button[aria-label="${name}"]`)
    expect(named(MESSAGES.result!.expand!)!.getAttribute('aria-pressed')).toBe('false')
    await click(named(MESSAGES.result!.expand!)!)
    expect(named(MESSAGES.result!.collapse!)!.getAttribute('aria-pressed')).toBe('true')
    await click(named(MESSAGES.result!.collapse!)!)
    expect(named(MESSAGES.result!.expand!)!.getAttribute('aria-pressed')).toBe('false')
    await unmount()
  })

  test('under the table the card has no such button', async () => {
    const { host, unmount } = await mount(CONTAINERS[0])
    expect(host.querySelector(`button[aria-label="${MESSAGES.result!.expand!}"]`)).toBeNull()
    await unmount()
  })
})

test('the table’s static imports reach no basalt-ui table, chart or card panel', () => {
  const seen = new Set<string>()
  const heavy: string[] = []
  const walk = (file: string) => {
    if (seen.has(file)) return
    seen.add(file)
    const source = readFileSync(join(import.meta.dir, file), 'utf8')
    // Static imports only: a type is erased, and `import()` loads when it runs.
    for (const [, from] of source.matchAll(
      /^(?:import|export)(?! type\b)(?:[^'";]*?\bfrom)?\s*'([^']+)'/gm,
    )) {
      if (/^basalt-ui\/(table|charts|cards)\b/.test(from!)) heavy.push(`${file}: ${from}`)
      else if (/^\.\/.*\.tsx?$/.test(from!)) walk(from!)
    }
  }
  walk('./entry.tsx')
  expect(seen).toContain('./plain.tsx')
  expect(heavy).toEqual([])
})

test('table production sources have no repeated card predicate', () => {
  const sources = readdirSync(import.meta.dir).filter(
    (file) => /\.tsx?$/.test(file) && !file.includes('.test.'),
  )
  const repeated = sources.filter((file) =>
    /cards[.]every/.test(readFileSync(join(import.meta.dir, file), 'utf8')),
  )
  expect(repeated).toEqual([])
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
