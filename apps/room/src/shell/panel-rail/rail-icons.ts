/**
 * The panels a rail icon opens, top to bottom (panel-rail/rail.tsx draws them). Any other panel of `RAIL_PANEL_IDS`
 * (feedback) opens from the bar's help button and marks no icon. A module of its own, so the shell reads it without loading
 * the rail.
 */
export const RAIL_ICON_IDS = ['people', 'topics', 'insights', 'settings'] as const

export type RailIconId = (typeof RAIL_ICON_IDS)[number]
