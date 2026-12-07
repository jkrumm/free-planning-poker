---
source: basalt-ui
description: Charts on the shipped host — a chart kind or CartesianChart, inside a ChartCard.
paths:
  - 'apps/room/src/**'
  - 'arena/entries/table-fable/**'
  - 'arena/entries/table-fable-chart/**'
  - 'arena/entries/table-fable-dash/**'
  - 'packages/table/src/**'
---

# Basalt Charts

Every chart is a shipped kind or `CartesianChart`; props live in the shipped types.

## Composition

- Use a shipped kind when one fits; otherwise compose `CartesianChart` with custom marks. [type:CartesianChartProps] [type:CustomMarks]
- `label` is required on every chart; a chart in a tile or a table cell drops its axes with `axes: 'x'` or `'none'`, and a lone y axis on the right is `y.side: 'right'`. [type:CartesianChartProps]
- Custom marks return engine marks (a `text` mark included, placed by `chartLabels`) from a `ChartPlot` and nothing else; margins, scales, axes, grid, cursor, legend and tooltip are the host's. [type:ChartPlot]
- Supply `series` once; a legend entry with no series is a `LegendEntry`, never a fake series; a range between two values is a `band` series, a mark the page draws beside the data (a trend, stems, a forecast) a `custom` series with its own `draw`, a status per dot or bar its `paint`. [type:LegendEntry] [type:Series]
- Wrap a chart in `ChartCard`; its headline figure and period are the `figure`, not a filler `subtitle`; its `value` and `delta` are the answer and never follow focus, a reading that does goes in `period`, `status` or the tooltip. [type:ChartCardProps] [lint:primitive-bypass]
- A pending, failed or empty query is `FrameState`, never `data ?? []`; a Suspense fallback is the same card with `phase: 'loading'`. [type:FrameState]
- A chart's focus is built over the array the chart draws; a list maps its rows to it by id (`focus={{ focus, id }}`), never by position, and a list of its series takes `focus={{ focus, series }}`. [type:ChartFocus] [type:DataTableProps]
- The threshold that defines the answer is drawn as a zone or reference line, never only stated in a footer. [type:ChartZone] [type:ChartRefLine]
- Extra tooltip rows are data, never markup. [type:ChartTooltipConfig]
- A card footer holds two facts or one status line, and may carry the legend (`legendAt: 'foot'`). [type:FrameFooter]
- An optional figure, card or footer field takes a maybe-value straight; `undefined` is an absent key, so never a conditional spread or a placeholder. [type:ChartFigure] [type:StatCellProps]
- A time or an id in a figure `period` (at rest, on focus and in a hover stamp), a stat card's `sub`, an entity column's name or `sub`, a `BarList`'s labels, a stat row's value, a page summary fact's value or a footer fact's value sets `periodMono`, `subMono` or `mono`; never a class, never a whole sentence, and one face for a slot at rest and on focus. A `c.date` or `c.relativeTime` column keeps the table's tabular figures; `mono` is for a time that is an id. [type:ChartFigure] [type:StatCellProps] [type:FootFacts]

## Boundaries

- Draw chart marks through a chart kind or the `useChartFocus` seam from `basalt-ui/charts`; never hand-built marks outside it or a chart body outside a card; a `StatCard` or `StatCell` `chart` slot is a card. [lint:primitive-bypass]
- Import chart code from `basalt-ui/charts`; the engine package, visx and the engine's react entry are banned. [lint:import-boundary]
- A series color is a `{ light, dark }` pair from the app's series file; write no color literal in a chart file. [type:SeriesColor] [lint:color-literal]
- A chart card never receives `data ?? []` as a fallback. [lint:data-primitive]

not guarded:

- Draw `plot.rows(key)` and `plot.visible`, never the `series` prop, so a legend toggle hides the mark; a size in a mark reads `plot.plotHeight`.
- Every list of the page's items (`DataTable`, `BarList`) and every stacked pane takes `focus` from the one `useChartFocus`, chart or none, drawn at the list's grain so a row and a mark are one item, and the tooltip is off where the figure's period follows focus; long names ranked by a total stacked by kind are a `BarList` with `series` and per-row `parts`, since a band axis drops names. Beside a long table the page holds `useFocusScope` and the card reads `useChartFocus(scope)`, so a hover never renders the page or the table; an own cell or mark spreads `scope.item(i)`.
- The hero, the marks and the baseline measure one quantity; the focused datum's reading goes in the figure's `period` and `status` through `focus.readout`, which takes any value and carries the focused item's own number beside its name; a held run reads `focus.span`, its best or its sum, never its first item; `announce` names only the series a datum draws, and every readout value carries its unit.
- Charts share one cursor by default; a chart that must not share isolates itself with a cursor group.
