/**
 * The panels a rail icon opens, top to bottom (use-rail.tsx hands them to basalt-ui's PanelRail). Any other panel of
 * `RAIL_PANEL_IDS` (feedback) opens from the bar's help button and marks no icon. A module of its own, so the phone's
 * Room sheet reads the order without the rail.
 */
export const RAIL_ICON_IDS = ['people', 'topics', 'insights', 'settings'] as const

export type RailIconId = (typeof RAIL_ICON_IDS)[number]

/** Every panel the rail opens and a `?panel=` link may name. Summary is none: its content lives in the Topics panel. */
export const RAIL_PANEL_IDS: readonly string[] = [...RAIL_ICON_IDS, 'feedback']
