/**
 * What every result panel says the same way: the formats of its figures, the marks of a card, the sentence on who
 * voted lowest and highest, and the table of who voted what, one row per played card with the names wrapped beside it.
 */
import { useMemo } from 'react'
import type { BoxSlot } from 'basalt-ui'
import { DataTable, col, useDataTable, type DataTableInstance } from 'basalt-ui/table'
import type { ResultMessages, TableMessages } from '@fpp/table/contract'
import { nameLines, type Group, type Result } from './result.ts'
import styles from './panel.module.css'

/** The formats a panel writes its figures and its lists of names with, in the person's language. */
export function useFormats(locale: string) {
  return useMemo(
    () => ({
      list: new Intl.ListFormat(locale, { style: 'short', type: 'unit' }),
      percent: new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }),
      number: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }),
    }),
    [locale],
  )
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

const markOf = (group: Group, words: ResultMessages) =>
  group.suggested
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
  readonly list: Intl.ListFormat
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

type Row = {
  readonly id: string
  readonly card: string
  /** The share, and the card's mark after it. */
  readonly note: string
  readonly names: string
}

const c = col<Row>()

/** The width of the names' column in letters, and as many letters of a name as such a line holds on average. */
const NAMES = 21
const LINE = { first: 25, more: 25 }

/**
 * Who voted what: one row per played card the wave has reached, low to high. The card stands with its count, under
 * it its share and its mark (lowest, highest, suggested); the names stand beside it and wrap where a group is large.
 */
export function useVoters({
  result,
  messages,
  shown,
}: {
  readonly result: Result
  readonly messages: TableMessages
  readonly shown: ReadonlySet<string> | null
}) {
  const words = messages.result
  const { list, percent } = useFormats(messages.locale)
  const rows: Row[] = useMemo(
    () =>
      words === undefined
        ? []
        : result.groups
            .filter((group) => shown === null || shown.has(group.label))
            .map((group) => {
              const mark = markOf(group, words)
              const share = percent.format(group.share)
              return {
                id: group.label,
                card: messages.tally({
                  label: group.card === undefined ? group.label : messages.card(group.card),
                  count: group.count,
                }),
                note: mark === undefined ? share : list.format([share, mark]),
                names: list.format(group.names),
              }
            }),
    [result, shown, words, messages, list, percent],
  )
  const columns = useMemo(
    () =>
      words === undefined
        ? []
        : [
            c.entity('card', {
              header: words.card,
              sortable: false,
              priority: 1,
              stacked: true,
              sub: (row) => row.note,
            }),
            c.cell('names', {
              header: words.names,
              priority: 1,
              sort: false,
              width: NAMES,
              value: (row) => row.names,
              text: (names) => names,
              render: (names) => <span className={styles.wrap}>{names}</span>,
            }),
          ],
    [words],
  )
  return useDataTable({
    id: 'result',
    label: words?.whoVotedWhat ?? messages.table,
    columns,
    data: rows,
    getRowId: (row) => row.id,
    mode: { kind: 'client' },
    phone: 'scroll',
    rowHeight: 'normal',
    contextMenu: false,
    empty:
      rows.length > 0 || words === undefined ? null : { cause: words.waiting, when: () => true },
    bodyRows: 4,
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
export const votersHeight = (result: Result) =>
  40 +
  Math.max(
    // Before the reveal the body holds the sentence that says what will stand here.
    result.groups.length === 0 ? 3 * 40 : 40,
    result.groups.reduce(
      (sum, group) => sum + Math.max(40, 2 + nameLines(group.names, LINE).length * 20),
      0,
    ),
  )
