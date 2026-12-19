# Known gaps

What basalt-ui does not ship, and what to build in its place. Take the fallback and do not search for an export. A gap listed here is at step 4 of [the ladder](ladder.md): name the fallback in your report.

## Charts

| Missing                     | Build instead                                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Pie, donut                  | A one-row stacked [BarList](node_modules/basalt-ui/docs/bar-list.md), or a [Meter](node_modules/basalt-ui/docs/meter.md) with `parts` |
| Radial gauge                | A [Meter](node_modules/basalt-ui/docs/meter.md) with zones                                                                            |
| Ridgeline                   | Small multiples: one [Heatmap](node_modules/basalt-ui/docs/heatmap.md) row or one pane per group on a shared x                        |
| Slope chart                 | A [DataTable](node_modules/basalt-ui/docs/data-table.md) with the two figures and a `c.delta` column                                  |
| A map                       | A table by region; a drawn surface of your own lives in a `bespoke` directory as SVG                                                  |
| PNG export                  | The CSV export of the [ChartCard](node_modules/basalt-ui/docs/chart-card.md)                                                          |
| Zoom or brush inside a plot | A [RangeNavigator](node_modules/basalt-ui/docs/range-navigator.md) under the plot; a trading chart: its package in `bespoke`          |

## Tables and planning

| Missing                                                   | Build instead                                                                                                                                                                           |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spreadsheet editing (range selection, fill handle, paste) | Row edit in the table's `detail`; one inline `c.select`                                                                                                                                 |
| A filter rule builder with and/or groups                  | One control per field in a [FilterSet](node_modules/basalt-ui/docs/filter-set.md), named views for the common combinations                                                              |
| Row drag in the table layout                              | The board layout, or [SortableList](node_modules/basalt-ui/docs/sortable-list.md)                                                                                                       |
| Tile counts that follow the table's header filters        | Filter by the page's own controls and count with `facetCounts` over the rows they keep; leave that column's header filter off                                                           |
| Gantt, resource timeline                                  | An [IntervalTrack](node_modules/basalt-ui/docs/interval-track.md) of spans, or a [Schedule](node_modules/basalt-ui/docs/schedule.md)                                                    |
| A dated axis under your own cards                         | [dated-axis](node_modules/basalt-ui/docs/recipes/dated-axis.md); points and labels alone are an IntervalTrack                                                                           |
| Whiteboard, free nodes                                    | The sibling package basalt-ui-draw: [the guide](node_modules/basalt-ui/docs/third-party-editor.md). A [FlowCanvas](node_modules/basalt-ui/docs/flow-canvas.md) places stages in columns |

## Controls

| Missing                                           | Build instead                                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Cascader                                          | Two dependent [Select](node_modules/basalt-ui/docs/select.md)s                                               |
| Time picker                                       | `Input type="time"`; a [NumberField](node_modules/basalt-ui/docs/number-field.md) for a duration             |
| Rating                                            | A [RadioGroup](node_modules/basalt-ui/docs/radio-group.md)                                                   |
| Free color picker                                 | A [SwatchPicker](node_modules/basalt-ui/docs/swatch-picker.md); a free color is a non-goal                   |
| A head popover that groups controls               | The fields in the [DataPanel](node_modules/basalt-ui/docs/data-panel.md) `toolbar`; a number `as: 'slider'`  |
| Phone input                                       | `Input type="tel"` with `autoComplete="tel"`                                                                 |
| Emoji picker                                      | A [Combobox](node_modules/basalt-ui/docs/combobox.md) over the emoji the app allows                          |
| Signature pad                                     | A typed name and a checkbox, or a drawn surface in a `bespoke` directory                                     |
| Carousel                                          | A [CardGrid](node_modules/basalt-ui/docs/card-grid.md), or a list with previous and next buttons             |
| Media card, a sideways rail of them               | [media-rail](node_modules/basalt-ui/docs/recipes/media-rail.md) and its card recipe                          |
| Menubar, navigation menu                          | The shell's top layout (`layout="top"`) and [Menu](node_modules/basalt-ui/docs/menu.md)                      |
| Icon stack, file-type icons, aspect ratio, marker | A composition of shipped parts and `lucide-react` icons; an app-local part through `basalt-ui eject --adopt` |

## Other

| Missing                                                            | Build instead                                                                                                                                                                               |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A dashboard block for `basalt-ui add`                              | The `list-page` and `record-page` blocks, [card-regions](node_modules/basalt-ui/docs/recipes/card-regions.md) and [dashboard-cells](node_modules/basalt-ui/docs/recipes/dashboard-cells.md) |
| A router other than TanStack Router                                | None. The shell, routed fields and Peek need it                                                                                                                                             |
| A two-way socket                                                   | The app owns it: [realtime-client](node_modules/basalt-ui/docs/recipes/realtime-client.md)                                                                                                  |
| A guided tour, a second accent                                     | None: leave it out and say so                                                                                                                                                               |
| An MCP server                                                      | `basalt-ui docs <Name>` and `basalt-ui parts --json`                                                                                                                                        |
| A speaker-timed transcript (turns with a speaker and a start time) | An [EventList](node_modules/basalt-ui/docs/event-list.md) with the speaker as the actor, the start as the time and the words as the body                                                    |
| Wikilinks and backlinks                                            | The `basalt-ui-obsidian` package (peers basalt-ui 3): its NoteView and VaultNav; plain `Markdown` prints `[[x]]` as text                                                                    |
