/**
 * The room's side panel as data: one panel open at a time, its width clamped so the table keeps 720 px, and the rule by
 * which the container docks it. Pure: every input arrives as an argument. The shape follows basalt-ui's panel-store.ts
 * and docking.ts, so the model can move into basalt-ui (rows v9-rail-upstream, v9-rail-adopt).
 */

/** The panels a rail icon opens. Summary is none: its content lives in the Topics panel. */
export const RAIL_PANEL_IDS: readonly string[] = [
  'people',
  'topics',
  'insights',
  'settings',
  'feedback',
]

export type PanelState = { readonly open: string | null; readonly width: number | null }

export const NO_PANEL: PanelState = { open: null, width: null }

/** The width a panel opens at, in px, when the person has not dragged it. */
export const DEFAULT_WIDTH = 400
const MIN_WIDTH = 320
const MAX_WIDTH = 560
/** The icon strip beside the table, reserved before any panel. */
const RAIL_STRIP = 56
/** The table keeps this much width beside an open panel (basalt-ui's MAIN_MIN_WIDTH). */
const TABLE_MIN = 720
/** From this container width the panel pushes the table; below it the panel floats over the table. */
const DOCK_MIN = 1280
/** From this container width the rail stands at all (src/shell/layout.ts, REGULAR_PX). */
const RAIL_MIN = 700

export type PanelDocking = {
  /** An open panel pushes the table. */
  readonly docks: boolean
  /** An open panel floats over the table. */
  readonly overlay: boolean
  /** The width an open panel takes, in px. */
  readonly width: number
}

const clamp = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high)

/** A width in px that the panel may take at this container: 320 to 560, and the table keeps 720 px beside it. */
export function clampWidth(width: number | null, container: number): number {
  const room = clamp(container - RAIL_STRIP - TABLE_MIN, MIN_WIDTH, MAX_WIDTH)
  return clamp(width ?? DEFAULT_WIDTH, MIN_WIDTH, room)
}

export const railShown = (container: number): boolean => container >= RAIL_MIN

export function resolveRailDocking(input: {
  readonly container: number
  readonly panelWidth: number | null
}): PanelDocking {
  const docks = input.container >= DOCK_MIN
  return { docks, overlay: !docks, width: clampWidth(input.panelWidth, input.container) }
}

export function openPanel(state: PanelState, id: string, known: readonly string[]): PanelState {
  return known.includes(id) ? { ...state, open: id } : state
}

export const closePanel = (state: PanelState): PanelState => ({ ...state, open: null })

export function togglePanel(state: PanelState, id: string, known: readonly string[]): PanelState {
  return state.open === id ? closePanel(state) : openPanel(state, id, known)
}

/** Stores a dragged width within 320 to 560; the fit to a container is applied where the panel is drawn. */
export function resizePanel(state: PanelState, width: number): PanelState {
  return { ...state, width: clamp(width, MIN_WIDTH, MAX_WIDTH) }
}

/** The panel a visit shows: the link's, until the person first picks one in this visit; else the stored one. */
export function visitPanel(
  input: { readonly link: string | null; readonly picked: boolean; readonly stored: string | null },
  known: readonly string[],
): string | null {
  const linked = input.picked ? null : panelFromSearch({ panel: input.link }, known)
  return linked ?? panelFromSearch({ panel: input.stored }, known)
}

/** The panel a `?panel=` link names, when it names a registered one; anything else is no link. */
export function panelFromSearch(search: unknown, known: readonly string[]): string | null {
  if (typeof search !== 'object' || search === null) return null
  const panel = (search as { readonly panel?: unknown }).panel
  return typeof panel === 'string' && known.includes(panel) ? panel : null
}
