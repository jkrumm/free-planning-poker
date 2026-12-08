import { describe, expect, test } from 'bun:test'
import {
  clampWidth,
  closePanel,
  DEFAULT_WIDTH,
  NO_PANEL,
  openPanel,
  panelFromSearch,
  RAIL_PANEL_IDS,
  railShown,
  resizePanel,
  resolveRailDocking,
  togglePanel,
  visitPanel,
} from './panel-store.ts'

describe('one panel at a time', () => {
  test('a device starts with no panel open', () => {
    expect(NO_PANEL).toEqual({ open: null, width: null })
  })

  test('opening one panel closes the other: never two open', () => {
    const first = openPanel(NO_PANEL, 'people', RAIL_PANEL_IDS)
    expect(first.open).toBe('people')
    expect(openPanel(first, 'topics', RAIL_PANEL_IDS).open).toBe('topics')
  })

  test('an id that is not a registered panel opens nothing', () => {
    expect(openPanel(NO_PANEL, 'summary', RAIL_PANEL_IDS)).toEqual(NO_PANEL)
  })

  test('closing keeps the width the person chose', () => {
    const open = resizePanel(openPanel(NO_PANEL, 'insights', RAIL_PANEL_IDS), 480)
    expect(closePanel(open)).toEqual({ open: null, width: 480 })
  })

  test('toggling the open panel closes it, toggling another switches to it', () => {
    const people = togglePanel(NO_PANEL, 'people', RAIL_PANEL_IDS)
    expect(people.open).toBe('people')
    expect(togglePanel(people, 'people', RAIL_PANEL_IDS).open).toBeNull()
    expect(togglePanel(people, 'settings', RAIL_PANEL_IDS).open).toBe('settings')
  })
})

describe('width', () => {
  test('a panel is 400 px wide by default', () => {
    expect(DEFAULT_WIDTH).toBe(400)
    expect(clampWidth(null, 1600)).toBe(400)
  })

  test('the width stays between 320 and 560 px', () => {
    expect(clampWidth(200, 1600)).toBe(320)
    expect(clampWidth(900, 1600)).toBe(560)
  })

  test('the table keeps 720 px: 504 px is the widest panel at a container of 1280 px', () => {
    expect(clampWidth(560, 1280)).toBe(504)
    expect(clampWidth(900, 1280)).toBe(504)
  })

  test('a dragged width is stored within 320 to 560, and fitted to the container where it is drawn', () => {
    expect(resizePanel(NO_PANEL, 900).width).toBe(560)
    expect(resizePanel(NO_PANEL, 360).width).toBe(360)
    const stored = resizePanel(NO_PANEL, 560).width
    expect(resolveRailDocking({ container: 1920, panelWidth: stored }).width).toBe(560)
    expect(resolveRailDocking({ container: 1280, panelWidth: stored }).width).toBe(504)
  })
})

describe('docking by the container width', () => {
  test('the rail stands from a container of 700 px, not below', () => {
    expect(railShown(699)).toBe(false)
    expect(railShown(700)).toBe(true)
  })

  test('a panel docks at a container of 1280 px and wider', () => {
    expect(resolveRailDocking({ container: 1280, panelWidth: 400 })).toEqual({
      docks: true,
      overlay: false,
      width: 400,
    })
  })

  test('a panel floats over the table at 1279 px, and is clamped to what that leaves', () => {
    expect(resolveRailDocking({ container: 1279, panelWidth: 600 })).toEqual({
      docks: false,
      overlay: true,
      width: 503,
    })
  })
})

describe('the deep link', () => {
  test('?panel=<id> names a registered panel', () => {
    expect(panelFromSearch({ panel: 'topics' }, RAIL_PANEL_IDS)).toBe('topics')
  })

  test('an id that is not registered is dropped, Summary included', () => {
    expect(panelFromSearch({ panel: 'summary' }, RAIL_PANEL_IDS)).toBeNull()
  })

  test('no panel, or a panel that is not text, is no link', () => {
    expect(panelFromSearch({}, RAIL_PANEL_IDS)).toBeNull()
    expect(panelFromSearch({ panel: 3 }, RAIL_PANEL_IDS)).toBeNull()
  })
})

describe('the panel a visit shows', () => {
  test('a link opens its panel for the visit', () => {
    expect(visitPanel({ link: 'topics', picked: false, stored: null }, RAIL_PANEL_IDS)).toBe(
      'topics',
    )
  })

  test('a link that is not registered falls back to the stored panel', () => {
    expect(visitPanel({ link: 'summary', picked: false, stored: 'people' }, RAIL_PANEL_IDS)).toBe(
      'people',
    )
  })

  test('once the person picks a panel in the visit, the link no longer holds', () => {
    expect(visitPanel({ link: 'topics', picked: true, stored: 'people' }, RAIL_PANEL_IDS)).toBe(
      'people',
    )
  })

  test('with no link, the stored panel shows; an unregistered one shows nothing', () => {
    expect(visitPanel({ link: null, picked: false, stored: 'settings' }, RAIL_PANEL_IDS)).toBe(
      'settings',
    )
    expect(visitPanel({ link: null, picked: false, stored: 'summary' }, RAIL_PANEL_IDS)).toBeNull()
  })
})
