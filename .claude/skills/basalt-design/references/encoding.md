# Encoding

Which form carries which shape of data, and what the marks may say. This is the one form table: every other file points here, and `basalt-ui docs <Name>` prints the doc of a part it names. Chart bodies are in [charts](charts.md), the other parts in [parts](parts.md).

## Name the data first

Write six lines in the page plan before you pick a form:

1. **Row**: what one row is ("one deploy", "one service on one day").
2. **Measures**: each number with its unit, and whether it adds (a count adds across rows and time; a rate, a percentile and a balance do not).
3. **Dimensions**: what rows group or filter by, and how many values each has.
4. **Time step**: the grain of the time column and the window shown, or "no time".
5. **Reference**: what each figure is read against (the period before, a target, a limit, the usual value), or "none in the data".
6. **Relationship**: the row of the table below that the question asks for.

## The form table

| Relationship     | The question                       | Shipped form                                                                                                                                                                                                                                                                                                                                                                                                | It must show                                                                   |
| ---------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Magnitude        | How much; which is bigger          | One figure: [StatCard](node_modules/basalt-ui/docs/stat-card.md). Three or more of equal weight: [StatGroup](node_modules/basalt-ui/docs/stat-group.md). Categories: [Bars](node_modules/basalt-ui/docs/bars.md)                                                                                                                                                                                            | A zero baseline on bars, the base of each figure                               |
| Change over time | How does it move                   | [Lines](node_modules/basalt-ui/docs/lines.md); counts per bucket [Bars](node_modules/basalt-ui/docs/bars.md); in a cell or tile [Sparkline](node_modules/basalt-ui/docs/sparkline.md); states over time [BandStrip](node_modules/basalt-ui/docs/band-strip.md); one mark per run [MiniBars](node_modules/basalt-ui/docs/mini-bars.md); spans [IntervalTrack](node_modules/basalt-ui/docs/interval-track.md) | The bucket and the window; a boundary the question names as a ref line or zone |
| Ranking          | Which first                        | [BarList](node_modules/basalt-ui/docs/bar-list.md); with several attributes a sorted [DataTable](node_modules/basalt-ui/docs/data-table.md)                                                                                                                                                                                                                                                                 | One order, which is also the mark order                                        |
| Part-to-whole    | What makes it up                   | A one-row stacked [BarList](node_modules/basalt-ui/docs/bar-list.md); in a tile or cell a [Meter](node_modules/basalt-ui/docs/meter.md) with `parts`                                                                                                                                                                                                                                                        | The whole beside the share. No donut                                           |
| Deviation        | How far from the reference         | One value against a limit or goal: [Meter](node_modules/basalt-ui/docs/meter.md) with zones or `target`. Against a past figure: the card's delta. Over time: a ref line, zone or `band` series on [Lines](node_modules/basalt-ui/docs/lines.md). Signed steps to a total: [Waterfall](node_modules/basalt-ui/docs/waterfall.md)                                                                             | The reference drawn and named                                                  |
| Distribution     | How are the values spread          | [Bars](node_modules/basalt-ui/docs/bars.md) over bins; two categories crossed [Heatmap](node_modules/basalt-ui/docs/heatmap.md); every point, [CartesianChart](node_modules/basalt-ui/docs/cartesian-chart.md) dots with `spread`                                                                                                                                                                           | The bins or both scales, and the outlier                                       |
| Correlation      | Do two measures move together      | [CartesianChart](node_modules/basalt-ui/docs/cartesian-chart.md) dots, one per item; two series over time as two panes on one x                                                                                                                                                                                                                                                                             | Both measures with units; a right axis only when one frame must hold both      |
| Spatial          | Where                              | No map ships ([gaps](gaps.md))                                                                                                                                                                                                                                                                                                                                                                              | A table by region                                                              |
| Flow             | What blocks what; what moves where | Records that wait: [ChainView](node_modules/basalt-ui/docs/chain-view.md). Stages of configured steps: [FlowCanvas](node_modules/basalt-ui/docs/flow-canvas.md). Steps with durations: [StepRail](node_modules/basalt-ui/docs/step-rail.md). Quantities: [Waterfall](node_modules/basalt-ui/docs/waterfall.md) or a table ([gaps](gaps.md))                                                                 | The direction, and the stuck or largest step                                   |

A chart answers only when the reader compares or follows a shape: one value or fewer than four points is a figure. More than about seven classes to tell apart is a table.

When the answer is records and not a relationship (a table's columns are kinds, and the card around them is a frame with typed regions):

| The records                                              | Form                                                                                                                                                                          |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Many with several columns                                | [DataTable](node_modules/basalt-ui/docs/data-table.md); which items passed or changed state is one mark per item with the table holding the detail                            |
| One kind, a name, a verdict and a figure, beside a chart | [RowList](node_modules/basalt-ui/docs/row-list.md) with the chart's `focus`; never a mapped `div` with `divide-y` [lint:primitive-bypass]                                     |
| Events in order                                          | [EventList](node_modules/basalt-ui/docs/event-list.md)                                                                                                                        |
| Dated events on a grid                                   | [Schedule](node_modules/basalt-ui/docs/schedule.md)                                                                                                                           |
| Work moving between states                               | [Board](node_modules/basalt-ui/docs/board.md)                                                                                                                                 |
| One record's detail                                      | [PageAside](node_modules/basalt-ui/docs/page-aside.md), [SplitPage](node_modules/basalt-ui/docs/split-page.md); from a link or row, [which surface](concept.md#which-surface) |
| Mail beside a reader                                     | [MailList](node_modules/basalt-ui/docs/mail-list.md), [MailThread](node_modules/basalt-ui/docs/mail-thread.md)                                                                |
| A record created in steps                                | [WizardDialog](node_modules/basalt-ui/docs/wizard-dialog.md)                                                                                                                  |

A column kind (`c.entity`, `c.money`, `c.number`, `c.meter`, `c.spark`, `c.status`) fits only when it draws every fact of its column, each with its tone and unit. A toned change under a figure is `delta` on `c.number` or `c.money`; `c.number`'s `trend` tones an arrow beside it. A column whose cell holds a fact its kind cannot draw (an icon inside the second line) is the cell seam, `c.cell`: [CellStack](node_modules/basalt-ui/docs/cell-stack.md) and [CellMeta](node_modules/basalt-ui/docs/cell-meta.md) draw muted second lines, and a toned change there is a `DeltaBadge` (`basalt-ui/ui/badge`). Never drop the fact to keep the kind.

Inside a card that has a head and a table, the figures above the table are the frame's `strip`; a [StatGroup](node_modules/basalt-ui/docs/stat-group.md) stands outside a card.

A shape no row draws climbs [the ladder](ladder.md).

## A series that dims

- A series that must dim on focus is [CartesianChart](node_modules/basalt-ui/docs/cartesian-chart.md) marks: [Lines](node_modules/basalt-ui/docs/lines.md) ignores marks and so cannot dim, while [Bars](node_modules/basalt-ui/docs/bars.md) dims through its own `opacity`.

## Color follows the entity

- An entity that earns a hue keeps it on every chart and card where it appears, whatever its rank; most entities earn none and stay neutral.
- Color is a budget: neutral by default, one accent on one series or mark class per view, one status hue. Two series in the accent is a failed budget, and so are seven family hues on one chart; fold the tail into "Other" and keep the rest neutral. One measure drawn at two grains counts as two classes ([chart-color](chart-color.md)).
- A status is a word or a dot with its tone, so a reader without color still has the verdict. [lint:status-fill-as-text]
- Text takes a text token; a series color is a fill. [lint:color-literal]

## Tooltips enhance

- Every value is reachable without hover: a direct label, a caption under the segments, or a table beside the chart.
- A tooltip shows the same content on keyboard focus as on pointer hover, one tooltip for all series at a point. [type:ChartTooltipConfig]
- Values lead and labels follow: "12.4 K sessions".

## A refetch keeps the frame

- A refetch holds the previous render and says it is old; a skeleton is for the first load, at the final footprint. [type:FrameState]
- A refetch that fails over saved data keeps the data and flags the failure; only an empty cache with a failure shows the error. See [states](states.md).

## Filters

- One left-aligned filter row above what it scopes, the date range first ([FilterSet](node_modules/basalt-ui/docs/filter-set.md)); a filter scopes everything below it. [type:ControlHandle]
- A filter that empties the view offers its own reset in the empty state ([EmptyState](node_modules/basalt-ui/docs/empty-state.md)).

## Numbers

- Compact from 1,000 (`12.9K`, `$4.2M`); ticks compact the same way. Every number carries its unit inline, and a rate or a total carries its period.
- Format through [useFormat](node_modules/basalt-ui/docs/use-format.md) or pass the number to the part, which formats it.

not guarded:

- Prefer one value axis per chart. A series with `axis: 'right'` reads a second scale (`y2`): use it only when the two must share a frame, otherwise draw a second pane or chart.
- Never encode a category in the rank of its color, and never cycle a palette.
- A marker restating the headline value adds nothing; mark the target or the limit.
