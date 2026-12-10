---
name: basalt-design
description: Design and build a page in a basalt-ui app: a dashboard, list, detail, settings or analysis page, or any card, table or chart on one. Gives the order of work, which reference to read before each kind of part, and the checks that decide when the page is done.
when_to_use: Any edit to a .tsx, .astro or .css file under this app's basalt root, fixes and migrations too, or a generic UI. Charts take basalt-charts. Not for other apps or reports (/dataviz).
---

The law is the `basalt-*` rules and `./DESIGN.md`; props live in `node_modules/basalt-ui/docs/<name>.md` and the shipped `.d.ts`. Each reference below holds the rules of one kind of part: read it before you write that part, as the reviewer scores against it. A whole page starts from the block of its archetype, built from shipped parts with no waiver and no `c.cell`: `basalt-ui add list-page`, `notes-list` (documents that open as a panel, a window or a page), `record-page`, `settings-page`, `create-flow` (a wizard dialog), `assistant` (a model thread) or `mailbox` (`basalt-ui add --list` names every block). The block lands in `src/blocks/<name>/` as your code: wire the ports `add` prints, edit freely; `sync` merges upstream changes. Every other shipped part (a record panel, a dock, a schedule, a workflow canvas, a wizard) is one line in [parts](references/parts.md), grouped by the question it answers. A page an earlier change built grows by hand: `add` refuses any file that exists.

## Order of work

1. **Question.** Before code, write three lines in the page plan `docs/design/<screen>.md`: who opens this page, the one question it answers, the figures that answer it. The answer at rest is one hero figure that is the answer, not a count of things ([concept](references/concept.md)).
2. **Surface.** List the parts the answer needs, where each sits and what they share. Parts that show the same items share one focus, and parts that answer one question sit beside each other ([concept](references/concept.md) § Plan the surface).
3. **Form.** First write the six data lines ([encoding](references/encoding.md) § Name the data first: row, measures and whether they add, dimensions, time step, reference, relationship), then take the form from [the form table](references/encoding.md#the-form-table) and any other part from [parts](references/parts.md). Where no part fits, climb [the ladder](references/ladder.md). A gap the package already knows has its fallback in [gaps](references/gaps.md). Run `basalt-ui docs <Name>` for every part before you write its props.
4. **Parts.** Write each part from its reference in the next section.
5. **States and copy.** Every part takes its phase from the query and keeps every slot in every phase ([states](references/states.md)). Then cut the words until each fact sits in one slot ([copy](references/copy.md)).
6. **Look.** Build, run `basalt-ui shot <route>` (needs Playwright). An app with a sign-in declares its shot command (`--api`, `--local-storage`, `--header` of `basalt-ui shot --help`) in its agent instructions or its page plans: run that one, a bare shot draws the sign-in page. Open every frame, fix at the source and shoot again, within the rounds Done allows. A grid crops six plain cards; `data-shot="<name>"` on a wrapper crops a block as one.

## Read before you write

- **A chart, a sparkline, a heat grid or any drawn mark:** load the `basalt-charts` skill for the code, and read the branch of [charts](references/charts.md) the chart needs: form, color, labels, view or honest marks.
- **A detail, a decision or an edit that opens over or beside the page:** [which surface](references/concept.md#which-surface).
- **A list, a table or a second chart of the same items:** [linked-parts](../basalt-charts/references/linked-parts.md).
- **A card, a figure or a strip of figures:** [cards](references/cards.md): the console anatomy, a base for every figure, what a footer holds.
- **A table or a list of records:** [table](references/table.md): the mode, column kinds and priority, the phone layout.
- **Loading, empty, error and stale:** [states](references/states.md).
- **Any string a viewer reads:** [copy](references/copy.md).
- **A filter, a tab or a range:** [controls](references/controls.md); where its value lives is [state](references/state.md).
- **A button that runs work, or the result of one:** a command's result is `notify` ([parts](references/parts.md) `ToastHost`, `Toast`) unless it must stay, then inline; and an action button takes an icon ([parts](references/parts.md) `Tooltip` names an icon-only one).
- **A form, a wizard or a settings page:** [forms](references/forms.md).
- **Anything that enters, leaves or moves:** [motion](references/motion.md), never a number; **model output** (chat parts, generated text): [ai](references/ai.md).

## The rules pages break most

1. Every figure stands against a base the data holds, and its delta names that base ("-8 pts vs 33 %"), tinted by its polarity or `polarity: 'neutral'` ([cards](references/cards.md) § Every figure has a baseline).
2. One fact, one slot: what the figure says is not said again by a subtitle, a pill, an axis title, a legend or a footer ([copy](references/copy.md) § Say each thing once).
3. One focus per page: every chart, table and list of the same items takes the one `useChartFocus`, and the focused item's numbers go to the figure's period or status ([linked-parts](../basalt-charts/references/linked-parts.md)).
4. The answer is on the mark: label the line, bar or zone that answers; a threshold is a drawn zone or reference line, never only a footer ([chart-labels](references/chart-labels.md)).
5. One accent with one meaning, and one status hue per fact, spent on the state that needs action ([chart-color](references/chart-color.md)).
6. A part is sized to what it holds: no empty lower half, no card large for six bars, no table that repeats its chart ([chart-view](references/chart-view.md)).
7. At 390 the answering column stays in view and no text is cut; touch: [phone](references/phone.md) ([table](references/table.md) § Phone and the 390 px check, [chart-view](references/chart-view.md) § At 390).
8. An empty page has one reading: the first part states the cause and the next step, the others hold their height with a dash or a short caption ([states](references/states.md) § One reading for an empty page).
9. `mono` is for an id or a timestamp, never a sentence. An age or a duration is a meter, and progress against a target is a [Meter](node_modules/basalt-ui/docs/meter.md) with zones ([table](references/table.md) § Measures in a column).

## Done

A page is done when each of these holds, run and not recalled. A small change runs the gates and the frames it touches; a new or restyled page runs all.

- **Gates.** The typecheck, `basalt-ui lint` and `bun run check` pass, every figure the ask names is on the page, and every control has a name.
- **Words.** `basalt-ui shot detect --facts <page dir>` reports no `communication-5` finding, and reading the 1800 rest shot aloud finds no fact in two slots ([copy](references/copy.md) § The fact count).
- **Every frame opened.** Rest, loading, empty and error, in light and dark, at 1800 and 390, plus one keyboard frame (`basalt-ui shot <route> --states keys`). Run the self-check and device checklist of [anti-defaults](references/anti-defaults.md) on them, and `basalt-ui shot detect` on the out dir.
- **Review.** The `basalt-design-reviewer` subagent, given the out dir and the plan's path, scores them; fix every P1 it reports and shoot again, at most three shot-and-review rounds. After the third, ship the best round and name what is left. Without it, hand `node_modules/basalt-ui/agent/reviewer/basalt-design-reviewer.md` to a general agent that did not write the page, or say "reviewer not run". Then `basalt-ui shot detect --out <dir> --verdict <page plan>` writes the round's one line into the plan, to be committed with the page.
