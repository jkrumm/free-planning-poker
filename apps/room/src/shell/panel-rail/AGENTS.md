# apps/room/src/shell/panel-rail

The room's side panel as data: which panel is open, its width, where the container docks it, and the `?panel=` link.
`panel-store.ts` is pure (`boundaries.toml`) and mirrors basalt-ui's `page/core/panel-store.ts` and `docking.ts`, so row
`v9-rail-upstream` can lift it. `use-panel-state.ts` joins it to the device's preferences (`panel`, `panelWidth` in
`prefs-fields.ts`) and to the route's search. The view (rail icons, the panels, the push at 1280 px) is row
`v9-room-rail`'s: it draws this model and decides nothing.

## Rules

- The model takes every input as an argument: no clock, no storage, no React in `panel-store.ts`.
- The table keeps 720 px beside an open panel: a width goes through `clampWidth`, never through the view.
- An id is a registered panel (`RAIL_PANEL_IDS`); `?panel=summary` is dropped, because Summary lives in the Topics panel.
- A `?panel=` opens for the visit and is not stored; a person's open, close or width is stored.
- The bar sticks to the top of the window and the panel is the window's height less the bar's (`--rail-top`, `--rail-h`, set from the measured bar in `room-shell.tsx`): the panel's scroll region ends at the window's edge and never lies under the bar. The Insights panel is the case that proves it (`test/ui/rail-feel.ui.ts`).
- An opening lays the panel out at its place with its content in it, then `PanelSlide` moves it in from the rail on the table's spring; the table is laid out once. Reduced motion, from the system or from calm mode, fades the panel and moves nothing. A switch between panels resets the body's scroll.
- A rail icon's tip is the bar's `BarTip` (name, a line, the key), never a native `title`.
- The rules are proven in `panel-store.test.ts` first: a change to a rule starts with a red test there.
