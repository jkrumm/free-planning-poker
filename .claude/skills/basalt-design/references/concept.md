# Concept

What to settle before the first component. Write it as `docs/design/<screen>.md`, one page per screen, with the [six data lines](encoding.md#name-the-data-first); hand its path to the reviewer, which reads it as the contract the shots try to fail.

## The three lines

- Who opens this page, the one question it answers, and the decision they take after reading it, in one verb ("reassign", "escalate", "leave").
- The figures that answer the question. The hero figure is the answer itself ("3 past SLA"), where a count of the things on the page answers nothing.
- What this screen reads from `DESIGN.md`: its Identity and its narrowing deviations. The Direction is the user's to write; leave it as it stands.

## Plan the surface

Before any form is picked, write the surface as a few lines: the parts it needs, where each sits, what they share. Good marks on a surface nobody planned still read as a stack of cards.

- Name the parts the question needs: the mark, the figure, and the detail (a list, a table or a timeline of the same items). A part that does nothing for the question is cut.
- Say where each sits. A chart with a detail list sits side by side at a wide container, the list in its own [ScrollArea](node_modules/basalt-ui/docs/scroll-area.md) at the chart's height; at a narrow container the two stack, the chart first. Key it on the container. [lint:viewport-keyed]
- Say what they share. Parts that show the same items share one focus: pointing at or stepping to an item in one focuses it in the other, both ways ([linked-parts](../../basalt-charts/references/linked-parts.md)). A shared filter or scale is stated once, on the part that owns it.
- Size the footprint to the question: a comparison of two numbers is one small card that hugs its content, the page leaves the rest empty.
- The parts read as one working surface: a shared edge and a shared gap.
- Pick the page's layout. The shell is two planes (one on a phone): the rail on the frame, the page on one work surface in the card color. A list, a split page and a canvas are `Page fill`: the main part meets the surface's edges. A padded page whose last part reaches the bottom (a chart under tabs) is `Page fill="last"`, its chart card `height="fill"`. A dashboard, a form and a settings page stay padded and set their cards on the surface, where a card is darker, its top lit. A card inside a card is the defect; the [Inset](node_modules/basalt-ui/docs/card.md) is the shipped second level and holds a frame's regions.

## Fixed content

When the page rebuilds content another source owns, add a `## Fixed content` section naming what is fixed: section names, their order, and each fact the source repeats. The reviewer holds those (rubric Input).

## Which surface

Pick where a detail, a decision or an edit opens by what happens to the page behind it. A page's own inspector, docked beside its content, is a [PageAside](node_modules/basalt-ui/docs/page-aside.md).

| Surface                                           | The page behind                           | Use it for                                                           | Never for                                                                                                                            |
| ------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [Peek](node_modules/basalt-ui/docs/peek.md)       | Stays live, nothing inert                 | A record opened from a link or a row, beside its list                | A yes or no; an edit that must block the page                                                                                        |
| [Dock](node_modules/basalt-ui/docs/dock.md)       | Pushed aside, stays through route changes | A record kept open while the reader works elsewhere                  | A quick look; a page's own inspector                                                                                                 |
| [Sheet](node_modules/basalt-ui/docs/sheet.md)     | Blocked unless `modeless`                 | An edit or inspection beside the page                                | A yes or no                                                                                                                          |
| [Dialog](node_modules/basalt-ui/docs/dialog.md)   | Blocked                                   | A decision or a short form; `AlertDialog` for a destructive confirm  | A long edit                                                                                                                          |
| [Popover](node_modules/basalt-ui/docs/popover.md) | Stays live                                | A panel off one trigger that decides nothing: a filter, a small form | A list of actions ([Menu](node_modules/basalt-ui/docs/menu.md)), a one-line hint ([Tooltip](node_modules/basalt-ui/docs/tooltip.md)) |

A form in any of the first four panels asks before it drops an unsaved change ([useUnsavedGuard](node_modules/basalt-ui/docs/use-unsaved-guard.md)); its actions go in the panel's footer.

## Datasets

- One row per dataset: source, shape, the form that answers it, the export, and the reason. The form comes from the [form table](encoding.md#the-form-table).
- A shape without a shipped form climbs [the ladder](ladder.md): a shipped part, a typed seam, a frame built from the card parts, then a report that names what you built in its place.
- Pick each part from [parts](parts.md), and open the doc of every export in the table before its props are written: [StatCard](node_modules/basalt-ui/docs/stat-card.md), [ChartCard](node_modules/basalt-ui/docs/chart-card.md), [DataTable](node_modules/basalt-ui/docs/data-table.md), [BarList](node_modules/basalt-ui/docs/bar-list.md), [Section](node_modules/basalt-ui/docs/section.md).

## Layout

- At desktop width, row by row: what pairs, what spans, what sits above the fold. The answer is in the first row. Judge it at 1800x1200: a working screen is full width and answers its questions there without a scroll, and running prose alone caps its measure.
- At 390: the single-column order, what collapses and what moves behind a disclosure. Keep the column that carries the answer and put the answer above the fold. [type:SizeClass]
- Chrome follows [useSizeClass](node_modules/basalt-ui/docs/use-size-class.md); the page follows its container. [type:SizeClass]

## Fixtures

- Fixture data shows each extreme at rest: a zero delta, an empty bucket, a value over its limit, a long name, a waiting item. A fixture that sits mid-range hides the states the page must survive.
- A fixture gives every state in [states](states.md) a place on the page. Every section's skeleton holds the loaded height, and an empty state names the next step once.

## Copy and pass criteria

- Write the page title, the summary sentence with its live number, the card titles and the empty and error lines now, using [copy](copy.md) and [states](states.md).
- Pass criteria are numbered sentences a reviewer can fail on a crop: "the summary carries a count", "every delta names its period", "the limit is drawn". "Looks clean" fails nothing.
- When restyling, record what the current page gets wrong, then append each round's verdict to the doc.

not guarded:

- Spend no full-page card on two numbers, and nest no card in a card that holds nothing else.
- "Monitor" and "stay informed" are not decisions, and "default" is not a reason for a form.
- Write no component code before the three lines exist.
- A page that cannot name its question is a list of boxes; stop and ask the user.
