/**
 * The plain result of a host that sends no words for a panel: each value's tally and the names. It stands apart from
 * the result card, which brings basalt-ui's table and charts (table.tsx loads that one lazily).
 */
import { joinNames, type Result } from './result.ts'
import type { TableMessages } from './contract.ts'
import styles from './panel.module.css'

export function Plain({
  result,
  messages,
}: {
  readonly result: Result
  readonly messages: TableMessages
}) {
  return (
    <ul className={styles.plain}>
      {result.groups.map((group) => (
        <li key={group.label} className={styles.plainRow}>
          <span className={styles.plainTally}>
            {messages.tally({ label: group.label, count: group.count })}
          </span>
          <span className={styles.plainNames}>{joinNames(messages.locale, group.names)}</span>
        </li>
      ))}
    </ul>
  )
}
