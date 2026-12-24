# Anti-defaults

Taste checks for a page that reads as a default. Read before the first build and at every look. Where a rule guards a tell, its tag is named; the rest are judgement, and the reviewer scores them.

## Seven defects a default page ships with

- **Clipped at 390.** A wide table with no scroll region, a fixed height on a card, text in a clipped box. [lint:raw-scroll]
- **Nameless controls.** An icon-only button or an input with no accessible name. [lint:primitive-bypass]
- **Restated figures.** One number in the summary line, a card and a table cell: each figure appears once per page.
- **A generic title.** "Overview" or "Dashboard" alone: name the subject and its scope. [type:PageBarProps]
- **A page root of its own.** A `div` with its own `gap` or `p-4`, a fragment, or a `@container` wrapper around the page: return `Page`, which owns the gutter and the top inset. [lint:page-root]
- **Color on its own.** A status carried by hue only: a word plus its tone, and polarity is data on the delta. [lint:status-fill-as-text]
- **A side stripe.** A colored bar on one edge of a card, row, toast or node reads as generated filler: say the state with `Status`, a badge or the tone of the whole border. [lint:tw-off-law]

## Generic tells

Marks a default page wears; each has a plainer form. The reviewer scores each P2 with its crop.

- **Gradient text.** One solid ink (`ink-fall` on one wordmark aside); the accent colors a mark, not a word.
- **Glass or blur as decoration.** A surface step, the card or the inset.
- **A kicker or eyebrow above a heading.** The heading names the subject.
- **Section numbers (01, 02, 03).** The layout gives the order.
- **Emoji or unicode glyphs as icons.** A `lucide-react` icon.
- **A sparkle icon.** The icon of the action it names.
- **Monospace for "technical".** `mono` is for an id or a timestamp only. A shipped part's own label (the Toc heading) is its style.
- **A hard offset shadow.** A hairline ring or a tone step.
- **Nested cards.** The `Inset`, one step down, with no ring ([ladder](ladder.md) § Defects on the ladder).

## Self-check before review

Defects a reviewer can pass and a person still marks down. The rubric fails a component on them (Craft 4, 8, 9, 10): run each on your own frames first:

- **Count the accent.** In the 1800 rest frame, count the series and mark classes in the accent. More than one is cut to one; the rest go to ink steps, unless a word on the page names a second meaning ([chart-color](chart-color.md)).
- **No bare border.** Search the page for `border`, `border-b`, `border-t` and `divide-y` with no color class beside them: each paints in the text color. A rule between rows names `border-border` or `border-grid`; rows separated by spacing and a hover surface need none.
- **Hover sweep.** Shoot `basalt-ui shot <route> --states rest,hover,focus,tooltip`; the plot, its axes and neighbours hold their pixels against the ready crop. A readout that grows the card, a wrapping label or a reflowing legend is the defect.
- **Redraw test for marks you drew.** Rows, tracks and their labels start on one x and one rhythm; every label fits its box at 1800 and 390, none clipped or hidden under a mark; marks of one class share one size. Judge it as drawing, apart from the idea.
- **Records as a table.** A grid of five or more cards that each show one record of one shape gets a table view of the same records ([cards](cards.md)).

## Device checklist

Run it on the rendered page at 1800 and 390, light and dark, and one keyboard frame: layout, contrast and motion show only there. Each line names its reference.

- **Answer on the mark**, **baseline**, **one name** and **axes**: [chart-labels](chart-labels.md).
- **One measure**, **part to whole**, **age and target**: [chart-form](chart-form.md), [table](table.md) § Measures in a column.
- **Color budget**: one accent, one status hue on the state that needs action, one meaning per hue ([chart-color](chart-color.md)).
- **Extremes, zeros, legends and heat grids**: [chart-honest](chart-honest.md).
- **Linked parts and one readout**: point at an item in the chart, then in the list, then step with the arrow keys; the other part focuses it every time, both ways ([linked-parts](../../basalt-charts/references/linked-parts.md)).
- **One view, sizes and 390**: [chart-view](chart-view.md).
- **Phases**: every part declares the same slots in every phase, nothing derived from rows before ready ([states](states.md)).
- **Fixture honesty**: the extreme reads true, a zero shows a cue, an empty state names the next step once ([concept](concept.md), [states](states.md)).
- **Label collisions and light-mode contrast**: direct labels clear each other and the marks; every text and mark reads in both schemes.
- **At 1800x1200**: a working screen answers its questions above the fold at full width; running prose caps near 76 ch. 1280x800 keeps its layout and a phone scrolls vertically only ([concept](concept.md)).
- **Anatomy**: every card has its figure and, where the data holds one, its base; every text slot adds a fact or stays empty; cards in one row end at one height ([cards](cards.md)).
- **Table anatomy**: a `DataPanel` or a card with a title, never a flush `Section` ([table](table.md)).
- **The ladder**: no seam where a shipped part fits, no `Card` inside a `Card`, no look-alike drawn from boxes ([ladder](ladder.md) § Defects on the ladder).
- **Words**: `basalt-ui shot detect --facts <page dir>` reports no repeat, and the read-aloud finds no fact in two slots ([copy](copy.md)).
- **Numbers**: one `useFormat` at one precision, a true minus, one currency style ([copy](copy.md)).
- **Calm interaction**: the dimmed rest stays readable; the gap between two marks or rows never flashes the unfocused state.

## Dashboard tells

| Tell                               | Do instead                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------------- |
| A hue on every card                | Neutral cards; one accent, where a decision turns on it                         |
| A delta with no period or polarity | A tinted delta badge: its period ("vs last week"); `up-bad` if a rise is bad    |
| Title-case or uppercase captions   | Sentence-case sans captions                                                     |
| A primary action in the accent     | One ink-inverted primary per view [type:PageBarProps]                           |
| Equal cards in a uniform grid      | Figures first, then the table or chart that explains them                       |
| A card wrapped around a `StatCard` | The part is already the card; place it directly                                 |
| A big number, no history or target | A sparkline or a target, or a cell of a `StatGroup`                             |
| A marker that repeats the headline | Mark the target or the limit, not the reading                                   |
| Marks with no axis or scale        | Direct-label the end points, add an axis, or use a table                        |
| Hand-formatted numbers in JSX      | Pass the number; the part formats it                                            |
| Three rows of KPI cards            | The answering card, then its evidence; a stat row only for equal-weight figures |
