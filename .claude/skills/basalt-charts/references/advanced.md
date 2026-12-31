# Advanced chart options

Read this before a chart needs a second scale, a color that carries a value, events on its time axis, a rich tooltip, or a window over a long history. Every prop is in `node_modules/basalt-ui/docs/cartesian-chart.md`, `waterfall.md` and `range-navigator.md`.

## Axes and color

- `y2` configures the right axis the `axis: 'right'` series read: its own `domain`, `format`, `title` and `scale: 'log'`. A price over years sits on a log right axis beside a 0 to 100 score on the left. A bar or an area on a log axis throws in a dev build. A third scale is not a third axis: stack one pane per scale on one cursor ([stacked-scales](node_modules/basalt-ui/docs/recipes/stacked-scales.md)).
- `colorBy: { value, domain, label }` on a line colors its stroke point by point through the status ramp: the low end good, the middle warn, the high end bad (`ramp: 'bad-good'` reverses it). A reading that is no verdict takes `ramp: [pair, pair, ...]`, two or more `{ light, dark }` pairs from the series file, low end first (two sequential, three diverging, five or more a spectrum). The legend draws the ramp with its two ends and the tooltip names the reading, with no row where another series already reads the same value. Use it when the second value is a verdict on, or a reading of, the first (a cycle score on a price), never for a third series.
- A line, area or band chart draws the data's extent on its y axis; bars, dots or custom marks on the axis stand on zero, and `y={{ domain: { floor: 0 } }}` keeps a line chart there. A chart under 56 px of plot names no line; `naming` is a prop of `CartesianChart` as of `Lines`.
- `extremes: true` names the highest and the lowest drawn point of a line with their values. Use it on the line that answers, once per chart.

## Events

`events: [{ at, label, note? }]` draws a dashed rule with its caption, a dot on the x axis line, and a tooltip row while the cursor is on the datum nearest it. Use it for dated causes (a release, a halving, a policy change), never for a threshold (a `refLines` entry) or a span (a zone with `axis: 'x'`).

## Rich tooltip

The rows stay data. `tooltip.change: 'start' | 'previous'` gives every series row its signed change since the first drawn value or the datum before. A series' `compare: { label, y }` adds a muted reference reading under its row, its `status: (v, d) => Verdict` a tone and a word. `tooltip.follow: true` on two charts that share a cursor paints the readout in both while either is hovered: use it for charts read together (load and heart rate on the same days), in separate cards or one card's `panes`.

## A time axis of slots

`x.end` makes each datum a slot from `value` to `end`: a bar fills it, so a part hour is as wide as it is long, a `range` takes whole slots and `selection` the one pressed. `tooltip={{ at: 'marks' }}` writes each value on its mark, not in the box. Slot bars write no `values` labels or `unit` blocks; a band is steps and a line names its `curve`: `'linear'` for a mean (needed by `colorBy`, `extremes`, zone areas), `'stepAfter'` for a count. A series takes `now` (an end dot; unit in `x.title`), a line `behind` (the usual value, under the bars), a bar `foot` (6 px; a presence lane is a bar series on `[0, 1]`).

## Waterfall

`<Waterfall data step value start total />` floats each signed step on the running total, rises in the good tone and falls in the bad one (`polarity: 'up-bad'` for a cost), labels every bar and reads the running total in its tooltip. `ticks="all"` names every step on the axis: keep the names short.

## A window over a long history

The window is a `field.range({ presets, custom: true })` handle; each preset is a span in days back from the last datum.

```tsx
const SPANS = { '6m': 182, '1y': 365, all: 'all' } as const
const [range] = useControl(store.field.window)
const view = RangeNavigator.window(rows, (d) => d.t, range, SPANS)
<ChartCard panes={[
  { chart: () => <CartesianChart data={view.data} x={{ value: (d) => d.t, domain: view.domain }} height="fill" … /> },
  { chart: () => <RangeNavigator label="History" data={rows} x={(d) => d.t} y={(d) => d.price}
      color={series.price} window={store.field.window} spans={SPANS} height="fill" /> },
]} … />
```

A navigator pane is a slim strip: pass no `weight`. It draws presets (`.labels()`) and the brush; a brush commit writes `custom` with two ISO days, so the URL, the presets and the brush are one state. Pass `presets={false}` when the presets already sit in a control home.

## Dense data

Decide the representation before the renderer: the question names how many marks a reader can tell apart. A line past 4 points per pixel draws its envelope by itself (each pixel's high and low, the tooltip says so). Dots, bars and custom-series marks paint on a canvas past 2,000 without a prop; leave `renderer` unset. Past about 20,000 dots bin them (a `Heatmap` of counts), past 5,000 bars aggregate the categories, and a long history takes a `RangeNavigator` window: the canvas removes the DOM, not the scene, so 50,000 dots still take seconds to draw. The measured numbers are the Dense data section of [cartesian-chart-guide](node_modules/basalt-ui/docs/cartesian-chart-guide.md). A renderer of the page's own (a canvas, WebGL, a map) takes its colors from `useResolvedTokens()`, never a literal.
