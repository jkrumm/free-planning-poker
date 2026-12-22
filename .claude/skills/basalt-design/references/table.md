# Table

A table is one `useDataTable` and one `<DataTable>`; the kinds, the tiers and the phone cards are decided for you. Props are in the generated docs: [DataTable](node_modules/basalt-ui/docs/data-table.md), [useDataTable](node_modules/basalt-ui/docs/use-data-table.md). A whole list page starts from `basalt-ui add list-page`: server mode with chips, facets and bulk actions.

Anything under `t.table` follows TanStack Table's own `table-state` skill: this file does not restate it.

## Pick the mode first

- Fewer than about 200 rows and all in hand: `mode: { kind: 'client' }`. Above 500 client rows add `virtual` and a fixed `height`; above that the rows belong on a server.
- The server pages and filters: `mode: { kind: 'server', rowCount }`. Pass `rowCount` as `undefined` until it is known; the table never prints "of 0". A cursor API passes `cursor` instead, never both.
- A table that mounts loading draws six skeleton rows unless the page says how many it expects: `bodyRows: 18` on `useDataTable` draws eighteen, so the frame does not jump when they arrive (a `min-h-*` wrapper misses by the row height). A paged table caps it at the page; once rows have shown, loading keeps their height.
- Rows that never sort, filter or select are `ui/table`, not this.
- Rows under a parent row (who waits on whom, the jobs of a run) are a client table with `nested: { parentOf }`: the table draws the indent and the chevron, sorts within a level and keeps a match's path while filtering, so never indent a `c.cell` by hand. Rows that share a value (a floor, a state) are `group: { by }` instead. When the question is what blocks what across branches, put a [ChainView](node_modules/basalt-ui/docs/chain-view.md) over the same rows on one `useChartFocus` beside it.

```tsx
// @check
import { col, DataTable, useDataTable } from 'basalt-ui/table'

type Booking = { id: string; payee: string; amount: number; state: string }
const c = col<Booking>()

export function Bookings({ rows }: { rows: readonly Booking[] }) {
  const t = useDataTable({
    id: 'bookings',
    label: 'Bookings',
    columns: [
      c.entity('payee', { filter: 'text' }),
      c.money('amount', { currency: 'EUR', footer: 'sum' }),
      c.status('state', { options: ['Open', 'Settled'], filter: 'multi' }),
    ],
    data: rows,
    getRowId: (row) => row.id,
    mode: { kind: 'client' },
    detail: (row) => <p>{row.payee}</p>,
  })
  return <DataTable table={t} />
}
```

## Tree, grouped table or rail

- A [Tree](node_modules/basalt-ui/docs/tree.md) (`basalt-ui/ui/tree`) when the nesting is the thing the user works on: folders and files, regions and accounts, a hierarchy they open, rename, drag and pick one node of to show beside it. Each row is one name with an icon and at most one badge; it windows 10,000 nodes and keeps its parents sticky.
- A grouped or nested table when the rows are compared by their columns: two or more figures a row, sorted or summed, with the hierarchy only as a context. `group: { by }` for a shared value, `nested: { parentOf }` for a parent row.
- The rail when the entries are the app's places: a handful of pages the user moves between, never data. A tree inside the rail is the defect; a tree in a page beside its record is a split page.

- Keep the reading look for a list a reader scans, summarises and opens; pass `variant: 'grid'` when the reader works the data, comparing cells across columns and down rows.
- A grid draws a rule between every two cells, compact rows and tabular figures, keeps every visible column and scrolls sideways inside its scroller with the name column pinned, so `priority` hides nothing there. Give it `height: 'fill'` or `{ maxRows }` when it holds more rows than a screen: a sideways scroller cannot stick its head to the page. The reader moves through it cell by cell with the arrow keys; a click on the name opens the row.
- Widths are the kinds': the text-like columns share the free width of their container, so a table on a padded page ends at the container's edge, while figures and dates keep their fitted width; a grid caps them at their kind's width. Never widen a column by hand to fill a page.
- Widths, the row height, a grouping and the footer summaries are the reader's too: a header's end edge resizes its column, the column menu groups by a column whose kind groups and picks a summary, a footer cell steps through them. Declare the defaults (`group`, a kind's `footer`, `rowHeight`) and never rebuild these controls; a server table neither groups nor picks a summary.
- A grid of many rows a reader counts takes `rowNumbers: true`: the tick, the number and the name stay pinned while the rest scrolls under them.
- Readers move and pin columns. Order and pins live with hidden columns in the display state, on the device and in a saved view, never in the URL; declare the columns in the order most readers want and never reorder `columns` in app code to fake a reader's choice.

## Kinds and priority

- A column is a kind (`c.entity`, `c.money`, `c.status`, `c.date`, ...); the kind sets alignment, numerals, width, sort, filter and card slot. A raw column or free JSX does not exist. A value no kind fits is the cell seam, step 2 of [the ladder](ladder.md): a `c.cell` (`value`, `text`, `render`), drawn with `CellStack`, `CellMeta` or a mark part; lint counts it. `text` is what the cell says in words and what search and export read; keep the cell sortable (`sort`), and never draw a share or a state a kind draws. A kind that would drop a fact or its tone does not fit ([the ladder](ladder.md) § 1), but try options: `delta` and `compact` on `c.number`/`c.money`, `sub` on `c.status`, `absent` on `c.cell`.
- A column filters only when it opts in: `filter: 'text'` (`entity`, `text`, `link`), `filter: 'multi'` (`status`, `select`, `boolean`, `person`, `tags`; the last two list the values the rows hold), `filter: 'range'` (`number`, `money`, `delta`, `meter`; `bounds: [lo, hi]` adds a slider) and on `date`/`relativeTime`/`countdown` `filter: 'range', picker: DateRangePicker` from `basalt-ui/ui/date-picker` (passed by value, so `./table` adds no peer). A header at rest is its label (the grid look adds its kind's icon), plus one arrow while it sorts and one mark while it filters; a click, a tap or Enter opens its one menu (sort, filter, move, reset width, hide), so never add a header control of your own; a sortable `status` column also offers its category order, which the user rearranges and the URL carries as `rank.<col>`. A server table receives `range` as `[from, to]` (`''` an open end) and `request.ranks`, and maps both itself.
- Records, not numbers: `c.person('owner', { avatar, role })` is a 16 px face, the name and a muted role, and `c.people('team')` an avatar stack. `c.tags('labels', { tone })` is chips on one line with a `+N` for those that do not fit, any-of filtered. `c.countdown('due', { warn: 7 })` prints `26 days late` or `in 4 days` (red at or below `bad`, default overdue; amber at or below `warn`; the date past `horizon`, default 60). `c.link('site', { href, label, icon })` is quiet text; only http(s), mailto and tel become links. `c.entity` takes `image`, `ref` (a muted id beside the name), `tag` and `stacked`; `c.select` takes `labels`, `c.countdown` a `label`; `c.title('name', { type, icons })` picks its leading icon per row from a typed map; `c.text('preview', { quiet: true })` is the muted one-line preview. A case these cover is never a `c.cell`.
- Status color is a fill, never text, from the tone set: a pill, a cell's `tint` (`c.status`, `c.cell`: `good`, `warn`, `bad` or `info` grounds the exception) and `rowState` (`muted`, `error`, or `{ state, text }`, whose text replaces the value cells: "No sales"). The common value and row return `undefined`.
- A column that should start off (origin, an age bar) is `show: false`: it is part of the declared table, so the table draws without it, All rows reads clean (no Discard, no Save as view), the Display list holds it unchecked and Show all turns it on. Never seed a saved view to hide a column.
- A header is its label in the reading look, so a right-aligned label ends where its figures end and its info mark sits on the outer side of the label; the grid look draws each kind's header icon, and `headerIcons` on `useDataTable` sets either way. A column's `headerIcon` draws where icons are on (the grid look, or `headerIcons: true`): set it when the icon names its subject faster than the word, `false` to drop one. A `status`, `boolean`, `date` or `relativeTime` column takes a per-row `icon` as `entity` does; a status icon replaces the dot in its tone, one icon per state, so states are told apart without reading.
- A header is a string or `{ label, sub, tone }`, never a node. Generated columns are `...c.run('day', days, { key, header, group, current, column: (id, d) => c.cell(id, ...) })`: ids `day.<key>`, a group row in the grid look, `current` marks today.
- `c.select` is the one inline editor: it rests as its value and draws its control while the row is hovered, focused (F2 on the row, Enter on the control) or tapped; more than one field of a row is edited in its `detail`.
- Absent values print a dash; a zero is a zero.

### Priority

- `priority` says what survives a narrow table: 1 always, 2 at reduced width, 3 at full width only. Give an identity column 1; at most two columns are 1, the rest demote in declaration order.
- Tiers are decided against the table's container, never the viewport, from the kind widths (`ch` × 8 px + 24 px per column, 44 px for an icon column). Priority 3 shows from `data-full-at`, the smallest width step that holds every visible column (steps 40 px apart up to 800 px, then 100 to 200 px apart up to 1800 px); a sum above 1800 px stays reduced. Priority 1 and 2 show from 480 px, from 700 px once they sum above 480 px, and from 800 px once they sum above 700 px; above 800 px the trailing priority 2 columns drop to 3. `shot detect` names a hidden column (`craft-6/hidden-column`), which is silent in production.
- A table that answers the question keeps the columns the question names. List them before placing the table: either the table takes the full row, or the question's columns are priority 1 (two at most) or 2, every other column is 3, and `ch` stays at what the values need so priority 1 and 2 sum to 480 px or less. A named column missing at 1800 is a finding, however wide the gaps between the columns that remain.

## Measures in a column

- A column of ages or durations (waiting for, open for, run time) is `c.meter(key, { max })` with `max` the oldest in view, so the eye reads the long ones before it reads a number. A count or a share is a `c.meter` too, one value against the row's goal `c.meter(key, { max, target, tone })` (a bullet bar), a series over time a `c.spark`.
- A cell chart is data, never a drawing: `c.spark(id, { points, sentence })` is a line (`compare`, `threshold`), and `form: 'bars' | 'ticks' | 'capsules'` takes a tone per point for a tracker, a host strip or mini bars (`delta` beside them). Ticks and capsules are walked with the arrow keys and the figure beside reads the item. States met or missed are `c.meter(metCount, { segments: (row) => [...], caption })`.
- State the rule that makes an item late where the reader meets the column: the column `header` ("Waiting, late after 48 h") or the card's context line. The row that crosses it carries its verdict word in its own column ("Stuck", "Overdue") and takes the one status hue ([chart-color](chart-color.md)).
- Work in several states is one track: `c.meter('open', { parts: [{ label: 'Running', tone: 'accent', value }, ...], max })`, each part named in the mark's sentence. A share of a per-row whole is `c.meter('done', { max: (row) => row.total, fraction: true })`, read `455/472` and sorted by the share.
- A median time is `c.number(key, { duration: 'ms', trend: { before, better: 'lower', against: 'the 7 days before' } })`; a count of a count is `c.number('clean', { of: (row) => row.run, warnBelow: 1 })`, read `11/12`.
- A state read at a glance is `c.status(key, { lamp: true })`: the dot alone, the word on hover. `age: { at, label }` on `number` or `status` adds a quiet age in a slot of its own. A header the reader may not know takes `info`; a `status` column's `definitions` add one line per value under it. A spark with `value` draws its total beside the line and sorts by it.
- An ordinal (a difficulty, a level) is a mark in the cell, never a word.
- A small fixed set of named filters (All, Alerts, Moving) is the view row's counted tabs: `PageBar` `tabs` over an enum field.

## Where state lives

- `request` (search, filters, sort, page) is the query key and belongs in the URL; `display` (hidden, moved and pinned columns) is the device's. Bind `state` to a `field.composite(tableCodec(c.codec(columns)))` of a `defineControls` store, or omit it for a table that holds its own memory.
- Keep the column list at module scope: `c.codec(columns)` reads the URL schema off it and `useDataTable` checks `group.by`, sort, filters and `state` against its ids. A column that writes render state is a function of its writer, called once for the codec. Never pass `useDataTable<Row>`: it loosens the ids.
- Columns that follow a control (a day header per window, a column per selected period) are a function of that control, called once at module scope for the codec and again in the component, per render, for `useDataTable`: the ids are stable (`c.run('day', days, { key })` with a key that does not move with the window, such as the day's index) and only the headers and values change.
- A filter the page shares with other widgets stays a page control and reaches the table through `resetOn`; a filter that is a chip on this table stays in `request`. A second table on a page needs a `prefix` on its codec.
- One record set as table, list, board or gallery is the view's layout (`useDataTable({ layouts })`, `PageBar layout={views.layout}`), never a second table or `Board`; a read-only board is `c.status` `board: true`. A chain or nested view is its own param, not `view` (`view-switch`).
- A list page's saved views are tabs in its `PageBar` view row: `useTableViews(t)` gives `tabs`, `search`, `controls`, `layout`, `settings`, the `chips` of active filters and the manage-view `panel` (recipe `saved-views.md`), so the page draws one view row and no `TableToolbar`. A card's table keeps `TableToolbar` and the same views. Never rebuild views from page fields: a view owns its columns, filters, sort and grouping. Saved views live on the device, or in a `views: { store }` `ViewStore`. The table writes no URL; bind `view` to link the applied view.
- Put `TableToolbar` over every table in a card a reader searches, filters or returns to (in a `DataPanel` it opens the `body`, above the `DataTable`; the `toolbar` prop takes a controls slot, not a part): in client mode its search reads every column as the cell shows it. A server table gets the phrase as `q` and searches itself.
- `t.table` is the read view of what the table shows (`rows`, `matched`, `columns`) for an export or a board over the same rows.

## Phone and the 390 px check

- Below 480 px each row is a list row (`phone: 'cards'`, the default): title, up to two muted values (and one `card: 'meta'` column left out, on a second line), the answering value at the right edge, the rest behind a tap. A category that is no state: `c.status`, `dot: false`. Slots fill in this order: a slot a column names, then a meter, a delta or a status column, then text and numbers in declaration order; `card: 'value'` names the answer. `phone: 'fields'` is the label-and-value grid for a table of facts.
- `phone: 'scroll'` keeps a numeric matrix a table, and only where the first column answers the question: it pins the first column and pushes every other off screen. Otherwise `priority` keeps the answer column and drops the rest.
- A table whose phone rows run past one screen at 390, or whose rows carry two or more figures, is `phone: 'columns'` (the name, the card's `value` and the first `meta` that draws a meter, a delta or a status, else the first `meta`, as a table, the rest in the row's details). Decide from the 390 shot. Keep the answering column among the three: set its `priority` or a `card` slot.
- Every column that answers the question sets its `card` slot (`c.meter(key, { max, card })` too), since a column without one takes the kit's order and can drop at 390.
- The default row prints no header (the sheet and `fields` do). A unit travels in the cell, never only in the header.
- Every column's data must be reachable, and the row draws only some. With `detail`, a tap opens it, so it writes the columns the row leaves out; with `onRowActivate`, the row navigates and a Details door opens the sheet; with neither, a tap opens the auto sheet of every column. A column that appears nowhere at 390 is a defect.
- A phone row's primary name takes one line and may be cut with an ellipsis ([phone](phone.md) § A long name in a row); the full name stays one press away and in the accessible name.

## Selection

- `selection: { bulk }` adds the tick column and a bar that shows only while a row is ticked. A bulk action is `{ id, label, run({ rows, selection }), icon? }` ([BulkBar](node_modules/basalt-ui/docs/bulk-bar.md)). `getRowId` is required.
- A selection of every matching row (`selectAll`) is a snapshot of the request: it clears when the request changes.

```tsx
// @check
import { col, DataTable, useDataTable } from 'basalt-ui/table'

type Order = { id: string; customer: string; total: number }
const c = col<Order>()

export function Orders({ rows, total }: { rows: readonly Order[]; total: number | undefined }) {
  const t = useDataTable({
    id: 'orders',
    label: 'Orders',
    columns: [c.entity('customer'), c.money('total', { currency: 'EUR' })],
    data: rows,
    getRowId: (row) => row.id,
    mode: { kind: 'server', rowCount: total },
    selection: { bulk: [{ id: 'archive', label: 'Archive', run: ({ rows }) => void rows.length }] },
    onRowActivate: (row) => row.id,
  })
  return <DataTable table={t} />
}
```

## Anatomy of a table part

- A table that is the page's answer (a list page) is the one main part of a [Page](node_modules/basalt-ui/docs/page.md) `fill`: it runs to the work surface's edges under the band, with no card around it, and the page's title is its title.
- A table among other parts of a padded page is a [DataPanel](node_modules/basalt-ui/docs/data-panel.md) or a card with a title (and a `subtitle` only where it states a new fact: its scope or its rule), never a flush [Section](node_modules/basalt-ui/docs/section.md) with a small heading beside a card.
- A card whose state answers shows its [Status](node_modules/basalt-ui/docs/status.md) at rest, and a colored band on a chart has a key.
- Mono goes to ids and times only: `c.entity('leader', { mono: true })` for an id column (`c.text` has no such switch), `c.date` and `c.relativeTime` take `mono` for a date that reads as a time. Never a measurement phrase or an absent value; a slot keeps one face at rest and on focus.
- A stat cell beside a long table sits in a strip sized to its content.

not guarded:

- Never hand-roll a table, a CSS-grid list that reads as one, or a card twin of a table; a value no kind fits is a `c.cell`.
- Never mix `detail` with `onRowActivate`; one is the row's action.
- A table in a card or a section takes its title from that frame, not from a heading above it.
