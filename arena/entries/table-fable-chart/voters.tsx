/**
 * What every result panel says the same way: the formats of its figures, the marks of a card, the sentence on who
 * should talk, the table of who voted what (one row per played card: a bar at its start, the card as a small card
 * with its count, the names wrapped beside it), and the card of the people who watch.
 */
import { memo, useMemo } from 'react'
import { createFormat, type BoxSlot } from 'basalt-ui'
import { Card, CardBand, Inset } from 'basalt-ui/ui/card'
import { DataTable, col, useDataTable, type DataTableInstance } from 'basalt-ui/table'
import type { ResultMessages, TableMessages } from '@fpp/table/contract'
import { nameLines, type Group, type Result } from './result.ts'
import styles from './panel.module.css'

/** A list of names or cards, joined the way the person's language joins them. */
type Joiner = { readonly format: (items: Iterable<string>) => string }

/** The formats a panel writes its figures and its lists with, in the person's language. */
export function useFormats(locale: string) {
  return useMemo(() => {
    const format = createFormat({ locale })
    const list: Joiner = { format: (items) => format.list(items, { style: 'short', type: 'unit' }) }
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

/** The plain result of a host that sends no words for a panel: each value's tally and the names. */
export function Plain({
  result,
  messages,
}: {
  readonly result: Result
  readonly messages: TableMessages
}) {
  const { list } = useFormats(messages.locale)
  return (
    <ul className={styles.plain}>
      {result.groups.map((group) => (
        <li key={group.label} className={styles.plainRow}>
          <span className={styles.plainTally}>
            {messages.tally({ label: group.label, count: group.count })}
          </span>
          <span className={styles.plainNames}>{list.format(group.names)}</span>
        </li>
      ))}
    </ul>
  )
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

/**
 * Who should talk: the people at the two ends of a split, by name while a side is one or two people, by their number
 * and card where it is more. Nothing where the ends are among the cards the room is offered.
 */
export function talkOf({
  result,
  words,
  list,
}: {
  readonly result: Result
  readonly words: ResultMessages
  readonly list: Joiner
}) {
  // Both words are optional in the contract: a host without them gets no line.
  const { talk, those } = words
  if (talk === undefined || those === undefined) return undefined
  const side = (group: Group) =>
    group.names.length <= 2
      ? list.format(group.names)
      : those({ count: group.count, label: group.label })
  const lowest = result.groups.find((group) => group.talk && group.lowest)
  const highest = result.groups.find((group) => group.talk && group.highest)
  return lowest === undefined || highest === undefined
    ? undefined
    : talk({ lowest: side(lowest), highest: side(highest) })
}

/** What a played card is to the room: an end of a split whose people should talk, a card on offer or decided on, or neither. */
export type Tone = 'talk' | 'offer' | 'none'

/** Once the room has decided, only its card keeps a tone: nobody is asked to talk any more. */
export const toneOf = (group: Group, decided: string | null): Tone => {
  if (decided !== null) return group.label === decided ? 'offer' : 'none'
  return group.suggested ? 'offer' : group.talk ? 'talk' : 'none'
}

type Row = {
  readonly id: string
  /** The card's face as it prints it ("?" stays "?"); `null` for the cards that still lie face down. */
  readonly face: string | null
  /** How many played it, as the small count beside the card. */
  readonly count: string
  /**
   * The cell for a reader: the tally and the card's mark in words (lowest, highest, suggested, decided), which a
   * person who sees the table reads off the bar's colour.
   */
  readonly reads: string
  readonly names: string
  /** The bar at the row's start; none before the reveal, when no row has a role yet. */
  readonly tone: Tone | 'blank'
}

const c = col<Row>()

/** The two columns in letters: the card is a small card and a count, the names take the rest. */
const CARD = 7
const NAMES = 30
/** As many letters of a name as a line of the names' column holds on average. */
const LINE = { first: 42, more: 42 }

/**
 * Who voted what: one row per played card, low to high. The row starts with a bar (the people who should talk, a
 * card the room is offered or has decided on, or a quiet one), then the card as a small card with its count; the
 * names stand beside it and wrap where a group is large. While the reveal plays each row arrives with its first
 * card. Before the reveal the table is one row: a card's back, how many lie on the table, and who played them. On a
 * narrow box a row is one line high.
 */
export function useVoters({
  result,
  messages,
  decided,
  compact,
  delayOf,
}: {
  readonly result: Result
  readonly messages: TableMessages
  /** The label the room decided on, once it has: that row is marked, and no card is on offer any more. */
  readonly decided: string | null
  readonly compact: boolean
  readonly delayOf: ((label: string) => number | undefined) | null
}) {
  const words = messages.result
  const { list, number } = useFormats(messages.locale)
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
              tone: 'blank',
            },
          ]
    return result.groups.map((group) => {
      const tally = messages.tally({ label: group.label, count: group.count })
      const mark = markOf(group, decided, words)
      return {
        id: group.label,
        face: group.label,
        count: number.format(group.count),
        reads: mark === undefined ? tally : list.format([tally, mark]),
        names: list.format(group.names),
        tone: toneOf(group, decided),
      }
    })
  }, [result, decided, words, messages, list, number])
  const columns = useMemo(
    () =>
      words === undefined
        ? []
        : [
            c.cell('card', {
              header: words.card,
              priority: 1,
              sort: false,
              width: CARD,
              value: (row) => row,
              text: (row) => row.reads,
              render: (row) => (
                <span className={compact ? styles.cardLine : styles.cardCell}>
                  <span className={styles.mark} data-tone={row.tone} />
                  {row.face === null ? (
                    <span className={styles.chipBack} aria-hidden="true" />
                  ) : (
                    <span className={styles.chip} data-face={row.face} aria-hidden="true" />
                  )}
                  <span className={styles.count} data-count={row.count} aria-hidden="true" />
                  <span className={styles.reads}>{row.reads}</span>
                </span>
              ),
            }),
            c.cell('names', {
              header: words.names,
              priority: 1,
              sort: false,
              width: NAMES,
              value: (row) => row,
              text: (row) => row.names,
              render: (row) => (
                <span className={compact ? styles.wrapTight : styles.wrap}>{row.names}</span>
              ),
            }),
          ],
    [words, compact],
  )
  return useDataTable({
    id: 'result',
    label: words?.whoVotedWhat ?? messages.table,
    columns,
    data: rows,
    getRowId: (row) => row.id,
    mode: { kind: 'client' },
    phone: 'scroll',
    rowHeight: compact ? 'dense' : 'normal',
    contextMenu: false,
    enterDelay: delayOf === null ? undefined : (row) => delayOf(row.id),
    empty:
      rows.length > 0 || words === undefined ? null : { cause: words.waiting, when: () => true },
    bodyRows: 1,
  })
}

type Voters = DataTableInstance<Row>

export function VotersTable({ table }: { readonly table: Voters }) {
  return <DataTable table={table} />
}

/** The table as a card's body slot, made outside the panels so no component is declared while one renders. */
export const votersIn =
  (table: Voters): BoxSlot =>
  () => <DataTable table={table} />

/** The height the whole table will take, so a card does not grow while its rows arrive. */
export const votersHeight = (result: Result) => {
  const head = 32
  // A line of names is 20 px high; a row of several keeps 8 px over and under them, and its rule.
  const row = (names: readonly string[]) => Math.max(40, nameLines(names, LINE).length * 20 + 17)
  // Before the reveal the body is one row: who has a card on the table, or the sentence that says what will stand here.
  if (!result.revealed) return head + row(result.voted)
  return (
    head +
    Math.max(
      40,
      result.groups.reduce((sum, group) => sum + row(group.names), 0),
    )
  )
}

/** The people who watch, in a card of their own beside the result: how many they are, and their names. */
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
    <Card flush fill={false}>
      <CardBand title={title} badge={{ label: count }} />
      <Inset>
        <p className={styles.watching}>{names}</p>
      </Inset>
    </Card>
  )
})
