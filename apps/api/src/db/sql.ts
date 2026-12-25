import { sql } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'

/** A point in time as a statement parameter: the application's clock, never Postgres's `now()`, so tests need no sleep. */
export const at = (when: Date): SQL => sql`${when.toISOString()}::timestamptz`

/** A fixed interval literal from holds.ts (a constant of this module, never user input). */
export const interval = (literal: string): SQL => sql.raw(`interval '${literal}'`)

/** A value as a `jsonb` parameter: the driver cannot infer the type of an object, so it travels as text. */
export const jsonb = (value: unknown): SQL => sql`${JSON.stringify(value)}::jsonb`

/** Values as the parameters of a list, comma separated: `IN (${list(ids)})`. */
export const list = (values: readonly (string | number)[]): SQL =>
  sql.join(
    values.map((value) => sql`${value}`),
    sql`, `,
  )

/**
 * The rows of a raw statement (`db.execute`). A bigint column arrives as a string and a jsonb column parsed: convert
 * with `Number()` where a number is meant, and select `::text` where a column has no Drizzle type.
 */
export const rowsOf = <Row>(result: { readonly rows: ReadonlyArray<unknown> }): Row[] =>
  result.rows as Row[]
