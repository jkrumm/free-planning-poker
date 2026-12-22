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
import { SPECIAL_CARDS, type View } from '@fpp/room-core/types'
import { roundStatus } from '@fpp/room-core/view'
import { label, MESSAGES } from '../test/messages.ts'
import type { TablePart, TableSize } from './contract.ts'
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
  part?: TablePart,
  keyHints?: ReadonlyMap<string, string>,
  hostCounts = false,
  emphasizeReveal = false,
  quiet = false,
  unsent?: string,
) {
  const html = renderToStaticMarkup(
    <PokerTable
      view={view}
      now={now}
      size={size}
      preferences={{
        calm: false,
        reducedMotion: true,
        sound: false,
        theme: 'light',
        ...(quiet ? { quiet } : {}),
      }}
      messages={messages}
      onIntent={() => undefined}
      effects={[]}
      docked={docked}
      center={center}
      part={part}
      {...(keyHints === undefined ? {} : { keyHints })}
      {...(hostCounts ? { hostCounts } : {})}
      {...(emphasizeReveal ? { emphasizeReveal } : {})}
      {...(unsent === undefined ? {} : { unsent })}
    />,
  )
  const page = new Window()
  // oxlint-disable-next-line basalt/untrusted-markdown -- parses this test's own server render of the table, no outside text; no basalt-ui gap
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
          const missing = roundStatus(view, now).voters.filter((voter) => !voter.voted).length
          const counters = new Set([players, round.votes.length, missing, round.no].map(String))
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

  test('a host that emphasises the reveal gets the primary button before everyone voted', () => {
    const open = lastFrames.get('9-voting')!
    const everyone = lastFrames.get('9-countdown')!
    const classOf = (frame: typeof open, emphasized: boolean) =>
      buttons(
        render(
          frame.view,
          frame.now,
          CONTAINERS[1],
          true,
          MESSAGES,
          undefined,
          undefined,
          undefined,
          false,
          emphasized,
        ),
        MESSAGES.reveal,
      )[0]!.className
    const primary = classOf(everyone, false)
    expect(classOf(open, true)).toBe(primary)
    expect(classOf(open, false)).not.toBe(primary)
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

describe('a table says a thing once', () => {
  const frame = (scenario: string, part?: 'felt' | 'dock') => {
    const { view, now } = lastFrames.get(scenario)!
    return render(view, now, CONTAINERS[1], true, MESSAGES, undefined, part)
  }

  test('on a consensus the felt shows the one stack and the outcome, and no Decided line for the same card', () => {
    const document = frame('9-unanimous-reveal', 'felt')
    expect(document.body.textContent).toContain('consensus: 8 to 8')
    expect(document.body.textContent).not.toContain('Decided: ')
    expect(frame('9-unanimous-reveal', 'dock').body.textContent).not.toContain('Decided: ')
    expect(frame('9-settled', 'felt').body.textContent).toContain('Decided: 8')
  })

  test('during the countdown the reveal button carries it; the felt counts votes and says it to a reader only', () => {
    const document = frame('9-countdown')
    const line = document.querySelector('[aria-live="polite"]')!
    const [counted, spoken] = Array.from(line.childNodes)
    expect(counted?.textContent).toBe(MESSAGES.progress({ voted: 7, players: 8 }))
    // An element of its own, hidden by the stylesheet, which this tier does not load.
    expect(spoken?.nodeName).toBe('SPAN')
    expect(spoken?.textContent).toStartWith('Revealing in ')
    expect(buttons(document, MESSAGES.reveal)).toHaveLength(1)
    expect(buttons(document, MESSAGES.cancel)).toHaveLength(1)
  })

  test('quiet takes the live lines away: a count and a reveal are read to no one', () => {
    const { view, now } = lastFrames.get('9-countdown')!
    expect(render(view, now, CONTAINERS[1]).querySelectorAll('[aria-live]').length).toBeGreaterThan(
      0,
    )
    expect(
      render(
        view,
        now,
        CONTAINERS[1],
        false,
        MESSAGES,
        undefined,
        undefined,
        undefined,
        false,
        false,
        true,
      ).querySelectorAll('[aria-live]'),
    ).toHaveLength(0)
    const revealed = lastFrames.get('9-unanimous-reveal')!
    expect(
      render(revealed.view, revealed.now, CONTAINERS[1]).querySelectorAll('[aria-live]').length,
    ).toBeGreaterThan(0)
    expect(
      render(
        revealed.view,
        revealed.now,
        CONTAINERS[1],
        false,
        MESSAGES,
        undefined,
        undefined,
        undefined,
        false,
        false,
        true,
      ).querySelectorAll('[aria-live]'),
    ).toHaveLength(0)
  })

  test('where the host counts the votes (a phone) the felt says the count to a reader only', () => {
    const { view, now } = lastFrames.get('9-countdown')!
    const counted = (hostCounts: boolean) =>
      render(
        view,
        now,
        CONTAINERS[1],
        true,
        MESSAGES,
        undefined,
        'felt',
        undefined,
        hostCounts,
      ).querySelector('[aria-live="polite"]')!.childNodes[0]!
    expect(counted(true).textContent).toBe(MESSAGES.progress({ voted: 7, players: 8 }))
    // An element of its own, hidden by the stylesheet, which this tier does not load; a tablet's felt shows the words.
    expect(counted(true).nodeName).toBe('SPAN')
    expect(counted(false).nodeName).toBe('#text')
  })

  test('the felt counts who the round bar counts: a gone player without a card is out', () => {
    const { view, now } = lastFrames.get('9-voting')!
    const round = view.activity.rounds.find((one) => one.id === view.activity.current)!
    const voted = new Set(round.votes.map((vote) => vote.seat))
    const players = view.seats.filter((seat) => seat.role === 'player')
    const left = players.find((seat) => !voted.has(seat.index) && seat.index !== view.self)!
    const without = {
      ...view,
      seats: view.seats.map((seat) =>
        seat === left ? { ...seat, presence: 'gone' as const } : seat,
      ),
    }
    const line = render(without, now, CONTAINERS[1]).querySelector('[aria-live="polite"]')!
    expect(line.childNodes[0]!.textContent).toBe(
      MESSAGES.progress({ voted: voted.size, players: players.length - 1 }),
    )
    expect(roundStatus(without, now).voters).toHaveLength(players.length - 1)
  })

  test('the break card is a drawn glyph, not the emoji', () => {
    const card = frame('9-voting').querySelector('[data-testid="deck"] [data-card="☕"]')!
    expect(card.querySelector('svg')).not.toBeNull()
    expect(card.querySelector('[data-label]')).toBeNull()
  })
})

describe('a table split into parts', () => {
  const part = (scenario: string, name: TablePart | undefined) => {
    const { view, now } = lastFrames.get(scenario)!
    return render(view, now, CONTAINERS[0], true, MESSAGES, undefined, name)
  }
  const reactions = (document: ReturnType<typeof render>) =>
    buttons(document, MESSAGES.react({ emoji: MESSAGES.reactions[0]!, name: null }))
  const decides = (document: ReturnType<typeof render>) =>
    document.querySelectorAll('button[aria-label^="Decide on "]')

  test('the felt draws the seats, the pot, the centre and its cards, and nothing of the hand', () => {
    const voting = part('9-voting', 'felt')
    expect(voting.querySelectorAll('li[data-seat]').length).toBeGreaterThan(8)
    expect(voting.querySelector('[aria-label="Face-down card"]')).not.toBeNull()
    expect(buttons(voting, MESSAGES.reveal)).toHaveLength(1)
    expect(voting.querySelector('[data-testid="deck"]')).toBeNull()
    expect(reactions(voting)).toHaveLength(0)

    const revealed = part('9-split-reveal', 'felt')
    expect(revealed.querySelector('[data-card-of][data-card]')).not.toBeNull()
    expect(decides(revealed)).toHaveLength(0)
    expect(buttons(revealed, MESSAGES.next)).toHaveLength(0)
  })

  test('the dock draws the reactions and the hand, then Decide, and no seat and no outcome', () => {
    const voting = part('9-voting', 'dock')
    expect(voting.querySelector('[data-testid="deck"]')).not.toBeNull()
    expect(reactions(voting)).toHaveLength(1)
    expect(voting.querySelector('li[data-seat]')).toBeNull()
    expect(buttons(voting, MESSAGES.reveal)).toHaveLength(0)

    const split = part('9-split-reveal', 'dock')
    expect(decides(split).length).toBeGreaterThan(1)
    // The values to decide on are one joined group (basalt-ui's ButtonGroup: shared borders, inner radii gone).
    const group = split.querySelector('[data-testid="decide"]')
    expect(group?.tagName, 'table.module.css joins the group by its fieldset').toBe('FIELDSET')
    expect(group?.getAttribute('data-slot')).toBe('button-group')
    for (const decide of decides(split)) expect(decide.parentElement).toBe(group)
    expect(reactions(split)).toHaveLength(1)
    expect(split.querySelector('li[data-seat]')).toBeNull()
    expect(split.querySelector('[data-testid="deck"]')).toBeNull()
    expect(buttons(split, MESSAGES.next)).toHaveLength(0)

    // How the round came out is the felt's to say, which stands over the dock wherever the parts are mounted.
    const settled = part('9-settled', 'dock')
    expect(decides(settled)).toHaveLength(0)
    expect(settled.body.textContent).not.toContain('Decided: ')
  })

  test('the card draws the result and who watches, and no seat, no hand and no step', () => {
    for (const scenario of ['9-voting', '9-split-reveal']) {
      const card = part(scenario, 'card')
      expect(card.querySelector('section')).not.toBeNull()
      expect(card.querySelector('li[data-seat]')).toBeNull()
      expect(card.querySelector('[data-testid="deck"]')).toBeNull()
      expect(decides(card)).toHaveLength(0)
      expect(buttons(card, MESSAGES.next)).toHaveLength(0)
      expect(buttons(card, MESSAGES.reveal)).toHaveLength(0)
    }
  })

  test('no part and all are the whole table', () => {
    expect(part('9-split-reveal', 'all').body.innerHTML).toBe(
      part('9-split-reveal', undefined).body.innerHTML,
    )
    expect(part('9-voting', 'all').querySelector('[data-testid="deck"]')).not.toBeNull()
  })
})

test('keyHints draws one hidden badge per hand card that has a key, in no accessible name, and none without', () => {
  const { view, now } = lastFrames.get('9-voting')!
  const hints = new Map([
    ['5', '5'],
    ['?', 'Q'],
  ])
  const draw = (keyHints?: ReadonlyMap<string, string>) =>
    render(view, now, CONTAINERS[1], true, MESSAGES, undefined, 'all', keyHints)
  const badges = (document: ReturnType<typeof render>) => [
    ...document.querySelectorAll('[data-testid="key-hint"]'),
  ]
  const names = (document: ReturnType<typeof render>) =>
    [...document.querySelectorAll('[data-testid="card"]')].map((card) =>
      card.getAttribute('aria-label'),
    )
  const hinted = draw(hints)
  expect(badges(hinted).map((badge) => badge.textContent)).toEqual(['5', 'Q'])
  for (const badge of badges(hinted)) {
    expect(badge.getAttribute('aria-hidden')).toBe('true')
    expect(badge.closest('[data-testid="deck"]')).not.toBeNull()
  }
  expect(names(hinted)).toEqual(names(draw()))
  expect(badges(draw())).toEqual([])
})

test('a card that has not left lies as an outline with its word, its choice shown in the hand alone', () => {
  const { view, now } = lastFrames.get('9-voting')!
  const draw = (unsent?: string) =>
    render(
      view,
      now,
      CONTAINERS[1],
      true,
      MESSAGES,
      undefined,
      'all',
      undefined,
      false,
      false,
      false,
      unsent,
    )
  const chosen = (document: ReturnType<typeof render>) =>
    [...document.querySelectorAll('[data-testid="card"][aria-pressed="true"]')].map((card) =>
      card.getAttribute('data-card'),
    )
  const own = (document: ReturnType<typeof render>) =>
    document.querySelector(`[data-seat="${view.self}"]`)!
  const waiting = draw('13')
  expect(own(waiting).querySelector('[data-testid="unsent-card"]')?.textContent).toBe(
    'Not sent yet',
  )
  // The card the room holds of an earlier vote gives way to the outline: it is not the one that was chosen.
  expect(own(waiting).querySelector('figure')).toBeNull()
  expect(chosen(waiting)).toEqual(['13'])
  expect(own(waiting).textContent).not.toContain('13')
  expect(own(draw()).querySelector('figure')).not.toBeNull()
  expect(draw().querySelector('[data-testid="unsent-card"]')).toBeNull()

  // After the reveal nothing waits: the outline and its word are for people voting.
  const revealed = lastFrames.get('9-split-reveal')!
  const after = render(
    revealed.view,
    revealed.now,
    CONTAINERS[1],
    true,
    MESSAGES,
    undefined,
    'all',
    undefined,
    false,
    false,
    false,
    '13',
  )
  expect(after.querySelector('[data-testid="unsent-card"]')).toBeNull()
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

// basalt's higher-contrast dark scheme turns on-brand dark, and the felt stays green.
test('the chalk on the felt is the table’s own, never the ink of a brand fill', () => {
  const sheet = readFileSync(join(import.meta.dir, 'table.module.css'), 'utf8')
  expect(sheet).not.toContain('var(--basalt-on-brand)')
  expect(sheet).toContain('--chalk: var(--basalt-table-chalk)')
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
