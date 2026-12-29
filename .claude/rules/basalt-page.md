---
source: basalt-ui
description: Shell, pages, controls, cards, tables, forms and content — compose the shipped frame.
paths:
  - 'apps/room/src/**'
  - 'arena/entries/table-fable/**'
  - 'arena/entries/table-fable-chart/**'
  - 'arena/entries/table-fable-dash/**'
  - 'packages/table/src/**'
---

# Basalt Page

A page is composed from the shipped frame; each bullet names what holds it.

## Before you write a page or a row

not guarded:

- A row is read first: at rest a name, a value and quiet facts as text. Editing opens on click (`c.select`, the row's detail, `BulkBar` for many). No select box, tag button or unnamed icon at rest.
- A figure appears once per page. The headline is one sentence; a strip, chart or table that repeats it goes.
- A title is words the reader knows; a file name, raw source text or the reader's own address belongs in the Peek.
- A mark on most rows says nothing: mark the exception.
- Every item in a waiting list has an action that clears it.
- Money, numbers and dates come from the app's one format module.
- Open the rest frame at 390 and 1280 with real data and name what the eye lands on first. A detector score does not judge the look.

## Shell and nav

- Declare navigation once with `defineNav` and pass it to `AppShell`. [type:NavConfig] [type:NavBadges]
- Shell extensions are typed data, never a node; a second nav column is an item's `sections`, a top nav is `layout="top"`. [type:GlobalAction] [type:RailBlock] [type:ColumnFooter]
- A route's page returns `Page` as its root, or `SplitPage` with `list` and `detail` as render functions; `Page` owns the gutter and the top inset, so a page sets no padding or gap of its own. [lint:page-root] [type:SplitPageProps]
- A page is named once: by its nav label, or by `PageBar` `title` where there is no shell. A record page with a subtitle or tags gives `PageBar` an `identity`, else only `title`, and no `EntityTitle` below; properties edited in place are `PropertyList`, else `Facts`. [lint:primitive-bypass] [type:PageBarProps]
- A nav or link `search` keeps the keys its route owns; the literals that pass are the sign-in return target `search: { redirect }` and spreads with `...keepShotState(location.search)`. [lint:router-search]

## Controls

- A control lives in one home, the `controls` slot of the frame it changes: `PageBar` for the page, a card's head for that card. [lint:control-home] [type:ControlsSlot]
- A filter or tab binds a `ControlHandle`; filters sit in one `FilterSet`, page and section switches are `ViewTabs`. [type:ControlHandle] [type:FilterSetProps] [type:ViewTabsProps]
- `PageBar` `actions` holds at most five entries and one `primary`. [type:PageBarProps]
- `PageAside` takes a `title`; a detail host shows its entry in a sheet or the aside. [type:PageAsideProps] [type:DetailHost]

## Frames and cards

- A frame takes its phase from the query: pass `QueryStateLike` or `Phase`, never `data ?? []`; a figure derived from rows is computed in the ready phase only. [type:QueryStateLike] [type:Phase]
- Page code keys on its container and scrolls through the scroll primitive. [lint:viewport-keyed] [lint:raw-scroll]
- `InnerNav` keeps its section in a push field (`history: 'push'`) or, without `state`, in child routes whose items are `navTarget`s. [type:PushField] [type:InnerNavProps]
- A card is a link, a button or inert; its head, strip and footer are data. [type:CardTarget] [type:HeadActions] [type:HeadControls] [type:FrameFooter]

## Tables, forms and content

- A table is `DataTable` over `useDataTable`; columns come from the kind constructors, a row action is typed data. [lint:primitive-bypass] [lint:import-boundary] [type:KindColumn] [type:Action]
- A client table has no `rowCount`, a server table a `rowCount` or a `cursor`; a virtual one passes `virtual` with a fixed scrollport height. [type:Mode] [type:DataTableProps]
- A field binds a TanStack field or a store control; form actions are typed data with the `primary` as the submit; a save error reaches the form through `toSubmitErrors(save)`. [type:FormFieldProps] [type:FormAction] [type:ToSubmitErrors]
- Render model or agent output with `contentTrust="untrusted"`: no sanitize override, no rehype plugins. [lint:untrusted-markdown] [type:UntrustedMarkdownProps]
- Switch over `MessagePart` exhaustively with `satisfies never`; declare a model block with `defineBlock`. [type:MessagePart] [type:Block]

not guarded:

- A section, card or table title is its frame's `title`, never an in-body heading. A page of rows leads with a card whose figure names its base as a signed delta; a text slot with no new fact stays empty.
- Date range navigation sits in the `controls` slot; count and reset active filters with the store.
- `CardGrid` takes a `min` tier (`narrow`, `regular`, `wide`; `list` for list cards, `tile` for image cards), never a column count or width; a lead card beside a side one is `split` (`2:1` or `3:2`). Sections with their own sequence and width, above all from data, take `SectionGrid`, never a `grid-cols-12` of your own.
- One `PageBar` per `Page`, one lit attention badge. A shortcut that runs an action is a `defineCommands` entry, one chord per command in an area (`listed: false` hides it from the palette); any other key is `useHotkey` from `basalt-ui/shell` (`target` a ref, plus `capture: true` in a menu or a popup inside a toolbar or tab list; without the shell add `@tanstack/react-hotkeys`), never a `window` `keydown`.
- App CSS never targets `data-slot` or a shell class. Build the router from `routerDefaults` and the template's `_app` layout, never your own router factory.
