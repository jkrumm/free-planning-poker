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
- The rules are proven in `panel-store.test.ts` first: a change to a rule starts with a red test there.
