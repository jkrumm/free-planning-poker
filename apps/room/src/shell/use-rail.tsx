import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import type { PanelRailState, RailPanel } from 'basalt-ui/page'
import { useRailLink } from 'basalt-ui/page'
import { Card } from 'basalt-ui/ui/card'
import { ChartColumn, ListTodo, Settings, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { prefField } from '../features/settings/prefs-fields.ts'
import { deferred } from './deferred.tsx'
import { RAIL_ICON_IDS, RAIL_PANEL_IDS, type RailIconId } from './rail-icons.ts'
import { useFeatures } from './registry.ts'
import { useShortcuts } from './use-shortcuts.ts'
import type { RoomContextValue } from './room-context.tsx'

// The bodies of the two panels no feature owns follow the table, as the sheets do.
const PeopleList = deferred(() => import('./people-rail.tsx'), 'PeopleList')
const SettingsSections = deferred(() => import('./sheets.tsx'), 'SettingsSections')

/** Each icon of the rail with the key that opens its panel (palette.tsx binds them) and its button's test id. */
// One entry per id of RAIL_ICON_IDS, which the compiler holds. Settings keeps the id the bar's button has.
const OPENS_PANEL = { 'data-testid': 'open-panel' } as const
const ICON_OF = {
  people: { shortcut: 'P', icon: Users, buttonAttributes: OPENS_PANEL },
  topics: { shortcut: 'T', icon: ListTodo, buttonAttributes: OPENS_PANEL },
  insights: { shortcut: 'I', icon: ChartColumn, buttonAttributes: OPENS_PANEL },
  settings: {
    shortcut: 'S',
    icon: Settings,
    buttonAttributes: { 'data-testid': 'open-settings' },
  },
} as const satisfies Record<RailIconId, unknown>

/**
 * What the room hands basalt-ui's PanelRail (docs/v9/UX.md, Layout by size): the panels with their icons, keys, tips
 * and counts, and the open one. The device remembers it (`prefs.panel`); a `?panel=` link opens its panel for the
 * visit and stores nothing.
 */
export function useRail(input: {
  readonly view: RoomContextValue['view']
  readonly deepLink: string | null
}): {
  readonly panels: readonly RailPanel[]
  readonly state: PanelRailState
  /** The open panel's id, whether or not the rail stands now; `null` is none. */
  readonly open: string | null
  /** Opens a panel of the rail; any other id changes nothing. */
  readonly show: (id: string) => void
  readonly close: () => void
} {
  const { t, i18n } = useLingui()
  const features = useFeatures()
  const { store } = useAppEnv()
  const [stored, setStored] = useControl(prefField(store, 'panel'))
  const shortcuts = useShortcuts()
  const { view } = input
  const spectatorCount = view?.seats.filter((seat) => seat.role === 'spectator').length ?? 0
  const openTopics = view?.topics.filter((topic) => topic.final === null).length ?? 0
  const label = {
    people: t`People`,
    topics: t`Topics`,
    insights: t`Insights`,
    settings: t`Settings`,
  }
  const line = {
    people: t`Who is at the table`,
    topics: t`The queue and the session summary`,
    insights: t`The room's history in figures`,
    settings: t`The room and this device`,
  }
  const badge: Partial<Record<RailIconId, RailPanel['badge']>> = {
    people: {
      count: spectatorCount,
      label: plural(spectatorCount, { one: '# spectator', other: '# spectators' }),
    },
    topics: {
      count: openTopics,
      label: plural(openTopics, { one: '# open topic', other: '# open topics' }),
    },
  }
  const featurePanel = (id: string) => features.find((feature) => feature.id === id)?.panel
  const body = (id: string): ReactNode => {
    if (id === 'people')
      // On a card, as every panel's content is: the dimmed rows of absent seats keep their contrast there.
      return (
        <Card>
          <div className="px-2 py-3">
            <PeopleList facts />
          </div>
        </Card>
      )
    if (id === 'settings')
      return (
        <div data-testid="settings-sheet" className="flex flex-col gap-4">
          <SettingsSections />
        </div>
      )
    const Panel = featurePanel(id)?.Panel
    return Panel === undefined ? null : (
      <div className="flex flex-col gap-4">
        <Panel />
      </div>
    )
  }
  const icons: readonly RailPanel[] = RAIL_ICON_IDS.map((id) => {
    const count = badge[id]
    return {
      id,
      label: label[id],
      description: line[id],
      icon: ICON_OF[id].icon,
      buttonAttributes: ICON_OF[id].buttonAttributes,
      ...(shortcuts ? { shortcut: ICON_OF[id].shortcut } : {}),
      ...(count === undefined ? {} : { badge: count }),
      render: () => body(id),
    }
  })
  // A panel with no icon is opened by the app: the feedback form, from the bar's help button.
  const rest = RAIL_PANEL_IDS.flatMap((id): readonly RailPanel[] => {
    const panel = RAIL_ICON_IDS.some((icon) => icon === id) ? undefined : featurePanel(id)
    return panel === undefined ? [] : [{ id, label: i18n._(panel.title), render: () => body(id) }]
  })
  const panels = [...icons, ...rest]
  const state = useRailLink(
    { useValue: () => [stored ?? '', (next) => setStored(next === '' ? null : next)] },
    input.deepLink,
    panels,
  )
  const [open, setOpen] = useControl(state)
  return {
    panels,
    state,
    open: panels.some((panel) => panel.id === open) ? open : null,
    show: (id) => {
      if (panels.some((panel) => panel.id === id)) setOpen(id)
    },
    close: () => setOpen(''),
  }
}
