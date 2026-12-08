import { useControl } from 'basalt-ui'
import { useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { prefField } from '../../features/settings/prefs-fields.ts'
import {
  closePanel,
  openPanel,
  panelFromSearch,
  type PanelState,
  RAIL_PANEL_IDS,
  railShown,
  resizePanel,
  resolveRailDocking,
  togglePanel,
} from './panel-store.ts'

/**
 * The side panel for this visit and this device: the model of panel-store.ts, the two preferences `panel` and
 * `panelWidth`, and the route's `?panel=` link. A link opens its panel for this visit and stores nothing. A panel or
 * a width the person picks is stored, and the person's first pick in a visit takes over from the link.
 */
export function usePanelState(input: {
  readonly container: number
  readonly deepLink: string | null
}) {
  const { container, deepLink } = input
  const { store } = useAppEnv()
  const [storedPanel, setStoredPanel] = useControl(prefField(store, 'panel'))
  const [storedWidth, setStoredWidth] = useControl(prefField(store, 'panelWidth'))
  const [picked, setPicked] = useState(false)
  const fromLink = picked ? null : panelFromSearch({ panel: deepLink }, RAIL_PANEL_IDS)
  const state: PanelState = {
    open: fromLink ?? panelFromSearch({ panel: storedPanel }, RAIL_PANEL_IDS),
    width: storedWidth,
  }
  const pick = (next: PanelState) => {
    setPicked(true)
    setStoredPanel(next.open)
  }
  return {
    open: state.open,
    shown: railShown(container),
    docking: resolveRailDocking({ container, panelWidth: storedWidth }),
    openPanel: (id: string) => pick(openPanel(state, id, RAIL_PANEL_IDS)),
    togglePanel: (id: string) => pick(togglePanel(state, id, RAIL_PANEL_IDS)),
    closePanel: () => pick(closePanel(state)),
    resize: (width: number) => setStoredWidth(resizePanel(state, width, container).width),
  }
}
