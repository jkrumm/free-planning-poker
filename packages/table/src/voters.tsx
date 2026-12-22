/**
 * What every result panel says the same way: the formats of its figures, the marks of a card, the sentence on who
 * should talk, the table of who voted what (one row per played card: a bar at its start, the card as a small card
 * with its count, the names wrapped beside it, and before the reveal a second one of the players still missing), and
 * the card of the people who watch.
 */
import { memo, useMemo, useState } from 'react'
import { Bell, Coffee } from 'lucide-react'
import { createFormat, type BoxSlot } from 'basalt-ui'
import { cn, vars } from 'basalt-ui/core/cn'
import { Button } from 'basalt-ui/ui/button'
import { Card, CardBand, Inset } from 'basalt-ui/ui/card'
import { DataTable, col, useDataTable, type DataTableInstance } from 'basalt-ui/table'
import { BREAK } from '@fpp/room-core/types'
import type { ResultMessages, TableMessages } from './contract.ts'
import {
  joinLabels,
  everyoneLines,
  joinNames,
  nameLines,
  type Group,
  type Pokes,
  type Result,
  type Waiting,
} from './result.ts'
import styles from './panel.module.css'

/** A list of names or cards, joined the way the person's language joins them. */
type Joiner = { readonly format: (items: Iterable<string>) => string }

/** The formats a panel writes its figures and its lists with, in the person's language. */
export function useFormats(locale: string) {
  return useMemo(() => {
    const format = createFormat({ locale })
    const list: Joiner = { format: (items) => joinNames(locale, items) }
    const either: Joiner = { format: (items) => format.list(items, { type: 'disjunction' }) }
    return {
      list,
      /** "5 or 8". */
      either,
      percent: { format: (share: number) => format.percent(share, { maximumFractionDigits: 0 }) },
      number: { format: (value: number) => format.number(value, { maximumFractionDigits: 1 }) },
    }
  }, [locale])
}

/** A played card's mark in words: decided, suggested (while the room has not decided), lowest or highest. */
export const markOf = (group: Group, decided: string | null, words: ResultMessages) =>
  decided !== null && group.label === decided
    ? words.decided
    : decided === null && group.suggested
      ? words.suggested
      : group.lowest
        ? words.lowest
        : group.highest
          ? words.highest
          : undefined

/** Who voted lowest and highest, as the sentence under a panel's title; what the room decided once it chose. */
export function leadOf({
  result,
  messages,
  decided,
  list,
}: {
  readonly result: Result
  readonly messages: TableMessages
  readonly decided: string | null
  readonly list: Joiner
}) {
  if (decided !== null && result.groups.length > 1) return messages.decided(decided)
  const { low, high } = result
  return low === null || high === null
    ? undefined
    : messages.result?.extremes({
        lowest: list.format(low.names),
        highest: list.format(high.names),
      })
}

/** What a played card is to the room: an end of a split whose people should talk, a card on offer or decided on, or neither. */
export type Tone = 'talk' | 'offer' | 'none'

/** Once the room has decided, only its card keeps a tone: nobody is asked to talk any more. */
export const toneOf = (group: Group, decided: string | null): Tone => {
  if (decided !== null) return group.label === decided ? 'offer' : 'none'
  return group.suggested ? 'offer' : group.talk ? 'talk' : 'none'
}

/** The colour of a tone, for the bar at a row's start and the chart's bar of the same card. */
export const BAR = { talk: 'warn', offer: 'accent', none: 'neutral' } as const

type Row = {
  readonly id: string
  /** The card's face as it prints it ("?" stays "?"); `null` for the cards that still lie face down, or none. */
  readonly face: string | null
  /** Nobody's card yet: the row of the players still missing, drawn as an empty place. */
  readonly open?: true
  /** How many played it, as the small count beside the card. */
  readonly count: string
  /**
   * The cell for a reader: the tally and the card's mark in words (lowest, highest, suggested, decided), which a
   * person who sees the table reads off the bar's colour.
   */
  readonly reads: string
  readonly names: string
  /** The lines of names the row keeps room for, so the list under it stays where its buttons are. */
  readonly keeps?: number
  /** The players still missing, each with their poke; without it the row is their names. */
  readonly poked?: {
    readonly players: readonly Waiting[]
    readonly voted: ReadonlySet<number>
    readonly self: number
    readonly pokes: Pokes
  }
  /** The bar at the row's start; none before the reveal, when no row has a role yet. */
  readonly tone: Tone | null
}

const c = col<Row>()

/** A table with a row handler opens no sheet of its own: beside the table a click on a row does nothing. */
const noRowSheet = () => undefined

/**
 * The two columns in letters: the card is a small card and a count (57 px with "×4"), the names take the rest. The
 * list scrolls sideways once its box is narrower than the columns' sum (`phone: 'scroll'`, 88 + 216 = 304 px), and
 * the narrowest box it stands in is the landing page's card at 336 px, the room's at 326: keep the sum under it.
 */
const CARD = 8
const NAMES = 24
/** As many letters of a name as a line of the names' column holds on average. */
const LINE = { first: 27, more: 27 }

/** A name with its bell takes the room of so many more letters, and stands on lines of 28 px. */
const POKED = { letters: '······', line: 28 }

/**
 * The players the poke buttons stand for: everybody the round has waited for since it offered them. One whose card
 * comes in keeps their place unseen, so no button moves under a pointer that is on its way to it.
 */
export function usePoked(result: Result, pokes: Pokes | null): readonly Waiting[] {
  const [kept, setKept] = useState<readonly Waiting[]>([])
  if (pokes === null) {
    if (kept.length > 0) setKept([])
    return []
  }
  const now = new Map(result.waiting.map((player) => [player.seat, player]))
  const fresh = result.waiting.filter((player) => !kept.some(({ seat }) => seat === player.seat))
  if (fresh.length > 0) setKept([...kept, ...fresh])
  return [...kept.map((player) => now.get(player.seat) ?? player), ...fresh]
}

/** Who has not voted, each with a poke: basalt-ui's small buttons where the names were. */
function PokeList({ poked, messages }: { poked: Row['poked'] & {}; messages: TableMessages }) {
  const { players, voted, self, pokes } = poked
  return (
    <ul className={styles.pokes} data-testid="missing">
      {players.map(({ seat, name, absent }) => (
        <li
          key={seat}
          className={cn(styles.poke, voted.has(seat) && styles.pokeKept)}
          data-testid="missing-seat"
          data-seat={seat}
        >
          {seat === self ? (
            <span>{name}</span>
          ) : (
            <Button
              size="sm"
              data-testid="poke"
              aria-label={messages.poke?.(name)}
              disabled={pokes.resting || absent === 'reconnecting'}
              focusableWhenDisabled
              onClick={() => pokes.send(seat)}
            >
              <Bell aria-hidden className="size-icon" />
              {name}
            </Button>
          )}
          {absent === null ? null : (
            <span className={styles.absent}>{messages.status(absent)}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

/**
 * Who voted what: one row per played card, low to high. The row starts with a bar (the people who should talk, or a
 * card the room is offered or has decided on; none for the others), then the card as a small card with its count; the
 * names stand beside it and wrap where a group is large. While the reveal plays each row arrives with its first
 * card. Before the reveal there are two lists of one row each, an empty one not drawn: a card's back, how many lie on
 * the table and who played them; then an empty place, how many are missing and who they are, under a head of its own.
 * On a narrow box a row is one line high.
 */
export function useVoters({
  result,
  messages,
  decided,
  compact,
  delayOf,
  poked,
}: {
  readonly result: Result
  readonly messages: TableMessages
  /** The label the room decided on, once it has: that row is marked, and no card is on offer any more. */
  readonly decided: string | null
  readonly compact: boolean
  readonly delayOf: ((label: string) => number | undefined) | null
  /** Beside a felt whose host offers pokes: the players the buttons stand for (`usePoked`). */
  readonly poked: Omit<Row['poked'] & {}, 'voted'> | null
}): readonly Voters[] {
  const words = messages.result
  const { list, number } = useFormats(messages.locale)
  // A host with no word for it lists only who has voted.
  const heading = words?.missing
  const waited: Row[] = useMemo(() => {
    if (heading === undefined || result.missing.length === 0) return []
    const count = result.missing.length
    return [
      {
        id: 'missing',
        face: null,
        open: true,
        count: number.format(count),
        reads: messages.tally({ label: heading, count }),
        names: list.format(result.missing),
        tone: null,
        ...(poked === null
          ? {}
          : {
              poked: {
                ...poked,
                voted: new Set(
                  poked.players
                    .filter(({ seat }) => !result.waiting.some((player) => player.seat === seat))
                    .map(({ seat }) => seat as number),
                ),
              },
            }),
      },
    ]
  }, [result, heading, messages, list, number, poked])
  const rows: Row[] = useMemo(() => {
    if (words === undefined) return []
    if (!result.revealed)
      return result.cast === 0
        ? []
        : [
            {
              id: 'cast',
              face: null,
              count: number.format(result.cast),
              reads: messages.tally({ label: messages.cardBack, count: result.cast }),
              names: list.format(result.voted),
              tone: null,
              ...(poked === null
                ? {}
                : { keeps: everyoneLines(result.voted, result.missing, LINE) }),
            },
          ]
    return result.groups.map((group) => {
      const tally = messages.tally({ label: group.label, count: group.count })
      const mark = markOf(group, decided, words)
      return {
        id: group.label,
        face: group.label,
        count: number.format(group.count),
        reads: mark === undefined ? tally : joinLabels([tally, mark]),
        names: list.format(group.names),
        tone: toneOf(group, decided),
      }
    })
  }, [result, decided, words, messages, list, number, poked])
  const columns = useColumns(messages, words?.names, compact)
  const waitedColumns = useColumns(messages, heading, compact)
  const shared = {
    getRowId: (row: Row) => row.id,
    // Under the table (a phone) the row keeps the sheet the table derives from its columns.
    ...(compact ? {} : { onRowActivate: noRowSheet }),
    mode: { kind: 'client' },
    phone: 'scroll',
    rowHeight: compact ? 'dense' : 'normal',
    contextMenu: false,
    // A handle is a tab stop of its own, and nobody widens a column of two.
    resizable: false,
    bodyRows: 1,
  } as const
  const played = useDataTable({
    ...shared,
    id: 'result',
    label: words?.whoVotedWhat ?? messages.table,
    columns,
    data: rows,
    // A row without a role has no bar: the card's own colour for "neutral" is louder than the chosen row's.
    rowTone: (row) => (row.tone === null || row.tone === 'none' ? undefined : BAR[row.tone]),
    enterDelay: delayOf === null ? undefined : (row) => delayOf(row.id),
    empty:
      rows.length > 0 || words === undefined ? null : { cause: words.waiting, when: () => true },
  })
  const open = useDataTable({
    ...shared,
    id: 'result-missing',
    label: heading ?? messages.table,
    columns: waitedColumns,
    data: waited,
  })
  if (waited.length === 0) return [played]
  return rows.length === 0 ? [open] : [played, open]
}

/** The two columns of a list: the card with its count, and the names under the list's heading. */
function useColumns(messages: TableMessages, heading: string | undefined, compact: boolean) {
  const words = messages.result
  return useMemo(
    () =>
      words === undefined
        ? []
        : [
            c.cell('card', {
              header: words.card,
              priority: 1,
              sort: false,
              width: CARD,
              // Words, not the row: basalt-ui titles a phone's derived row sheet with this value.
              value: (row) => row.reads,
              text: (reads) => reads,
              render: (_, row) => (
                <span className={compact ? styles.cardLine : styles.cardCell}>
                  {row.open === true ? (
                    <span className={styles.chipNone} aria-hidden="true" />
                  ) : row.face === null ? (
                    <span className={styles.chipBack} aria-hidden="true" />
                  ) : row.face === BREAK.label ? (
                    <span className={styles.chipGlyph} aria-hidden="true">
                      <Coffee />
                    </span>
                  ) : (
                    <span className={styles.chip} data-face={row.face} aria-hidden="true" />
                  )}
                  <span className={styles.count} data-count={row.count} aria-hidden="true" />
                  <span className={styles.reads}>{row.reads}</span>
                </span>
              ),
            }),
            c.cell('names', {
              header: heading ?? words.names,
              priority: 1,
              sort: false,
              width: NAMES,
              value: (row) => row.names,
              text: (names) => names,
              render: (names, row) =>
                row.poked === undefined ? (
                  <span
                    className={compact ? styles.wrapTight : styles.wrap}
                    style={vars({ '--keeps': row.keeps ?? 0 })}
                  >
                    {names}
                  </span>
                ) : (
                  <PokeList poked={row.poked} messages={messages} />
                ),
            }),
          ],
    [messages, words, heading, compact],
  )
}

type Voters = DataTableInstance<Row>

/** The lists one under another: the table of who voted what, or the two before the reveal. */
export function VotersTable({ tables }: { readonly tables: readonly Voters[] }) {
  return tables.map((table, at) => <DataTable key={at} table={table} />)
}

/** The lists as a card's body slot, made outside the panels so no component is declared while one renders. */
export const votersIn =
  (tables: readonly Voters[]): BoxSlot =>
  () => <VotersTable tables={tables} />

/** The height the lists will take, so a card does not grow while their rows arrive. */
export const votersHeight = (
  result: Result,
  namesMissing: boolean,
  poked: readonly Waiting[] = [],
) => {
  const head = 32
  // A line of names is 20 px high; a row of several keeps 8 px over and under them, and its rule.
  const row = (names: readonly string[]) => Math.max(40, nameLines(names, LINE).length * 20 + 17)
  // Before the reveal each list that holds somebody is a head and one row. With nobody in either it is the table's
  // empty state (basalt-ui's, 96 px high) with the sentence that says what will stand here.
  if (!result.revealed && namesMissing && poked.length > 0 && result.missing.length > 0) {
    const wide = poked.map(({ name, absent }) => name + (absent ?? '') + POKED.letters)
    const cast =
      result.cast === 0
        ? 0
        : head + Math.max(40, everyoneLines(result.voted, result.missing, LINE) * 20 + 17)
    return cast + head + Math.max(40, nameLines(wide, LINE).length * POKED.line + 17)
  }
  if (!result.revealed) {
    const lists = [result.voted, namesMissing ? result.missing : []].filter((l) => l.length > 0)
    return lists.length === 0 ? head + 96 : lists.reduce((sum, names) => sum + head + row(names), 0)
  }
  return (
    head +
    Math.max(
      40,
      result.groups.reduce((sum, group) => sum + row(group.names), 0),
    )
  )
}

/**
 * The people who watch, in a card of their own beside the result: how many they are, and their names. Built from the
 * card parts, as basalt-ui's DataPanel docs say for a body of one line of names (its body is never under 96 px).
 */
export const Spectators = memo(function Spectators({
  title,
  count,
  names,
}: {
  readonly title: string
  /** How many they are, as the chip beside the title. */
  readonly count: string
  /** Their names, joined the way the person's language joins a list. */
  readonly names: string
}) {
  return (
    <Card flush fill={false} data-testid="spectators">
      <CardBand title={title} headingLevel={2} badge={{ label: count }} />
      <Inset>
        <p className={styles.watching}>{names}</p>
      </Inset>
    </Card>
  )
})
