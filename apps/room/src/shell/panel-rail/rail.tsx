import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { CountBadge } from 'basalt-ui/ui/badge'
import { Toolbar, ToolbarButton } from 'basalt-ui/ui/toolbar'
import { MOTION_SPRING } from 'basalt-ui/tokens'
import { ChartColumn, ListTodo, Settings, Users } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { type ComponentType, useId, useSyncExternalStore } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { BarTip } from '../bar-tip.tsx'
import { RAIL_ICON_IDS, type RailIconId } from './rail-icons.ts'
import { useRoomContext } from '../room-context.tsx'

/** Whether the system or calm mode asks for reduced motion: the rail and its panel then fade and never move. */
export function useReducedMotion(): boolean {
  const env = useAppEnv()
  const { calm } = useRoomContext().prefs
  return useSyncExternalStore(env.watchSystem, env.prefersReducedMotion) || calm
}

/** The icons of the rail, top to bottom, with the key that opens each (palette.tsx binds them). */
// One entry per id of RAIL_ICON_IDS, which the compiler holds; drawn in that order.
const ICON_OF = {
  people: { key: 'P', Icon: Users, testid: 'open-panel' },
  topics: { key: 'T', Icon: ListTodo, testid: 'open-panel' },
  insights: { key: 'I', Icon: ChartColumn, testid: 'open-panel' },
  settings: { key: 'S', Icon: Settings, testid: 'open-settings' },
} as const satisfies Record<
  RailIconId,
  {
    readonly key: string
    readonly Icon: ComponentType<{ readonly 'aria-hidden': boolean; readonly className: string }>
    readonly testid: string
  }
>
const ICONS = RAIL_ICON_IDS.map((id) => ({ id, ...ICON_OF[id] }))

/**
 * The room's icon rail (docs/v9/UX.md, Layout by size): one button per panel with its tip and key, a badge where the
 * panel has something to count, and a marker that slides to the open panel. Roving focus runs top to bottom. It decides
 * nothing: the shell's panel state (use-panel-state.ts) says which panel is open, and `onToggle` hands a click back.
 */
export function PanelRail(props: {
  readonly open: string | null
  readonly onToggle: (id: string) => void
}) {
  const { t } = useLingui()
  const { view } = useRoomContext()
  const reduced = useReducedMotion()
  if (view === null) return null
  const spectatorCount = view.seats.filter((seat) => seat.role === 'spectator').length
  const openTopics = view.topics.filter((topic) => topic.final === null).length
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
  const counts: Readonly<Record<string, { readonly count: number; readonly label: string }>> = {
    people: {
      count: spectatorCount,
      label: plural(spectatorCount, { one: '# spectator', other: '# spectators' }),
    },
    topics: {
      count: openTopics,
      label: plural(openTopics, { one: '# open topic', other: '# open topics' }),
    },
  }
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      {/* basalt's Toolbar is a row that wraps: one button wide, it stands as a column. */}
      <div className="w-10">
        <Toolbar aria-label={t`Panels`} orientation="vertical" data-testid="rail">
          {ICONS.map(({ id, key, Icon, testid }) => (
            <RailButton
              key={id}
              id={id}
              name={label[id]}
              line={line[id]}
              shortcut={key}
              Icon={Icon}
              testid={testid}
              pressed={props.open === id}
              count={counts[id] ?? { count: 0, label: '' }}
              onToggle={props.onToggle}
            />
          ))}
        </Toolbar>
      </div>
    </MotionConfig>
  )
}

/** One icon: its tip with the key, the marker while its panel is open, and its count beside it. */
function RailButton(props: {
  readonly id: string
  readonly name: string
  readonly line: string
  readonly shortcut: string
  readonly Icon: ComponentType<{ readonly 'aria-hidden': boolean; readonly className: string }>
  readonly testid: string
  readonly pressed: boolean
  readonly count: { readonly count: number; readonly label: string }
  readonly onToggle: (id: string) => void
}) {
  const described = useId()
  const { id, name, line, shortcut, Icon, pressed } = props
  const counted = props.count.count > 0
  return (
    // The count stands beside the button, not in it: the button's name is the panel's, the count its description.
    <span className="relative flex w-10 justify-center">
      <BarTip name={name} line={line} shortcut={shortcut} side="left">
        <ToolbarButton
          shape="icon"
          variant="ghost"
          aria-label={name}
          aria-pressed={pressed}
          aria-keyshortcuts={shortcut}
          {...(counted ? { 'aria-describedby': described } : {})}
          data-testid={props.testid}
          data-panel={id}
          className="relative"
          onClick={() => props.onToggle(id)}
        >
          {pressed ? (
            <motion.span
              layoutId="rail-marker"
              transition={MOTION_SPRING.standard}
              aria-hidden
              className="absolute inset-0 rounded-ctrl bg-selected"
            />
          ) : null}
          <Icon aria-hidden className="relative" />
        </ToolbarButton>
      </BarTip>
      {counted ? <Count id={described} {...props.count} /> : null}
    </span>
  )
}

/** A panel's count beside its icon: the number rolls when it changes, and reduced motion swaps it. */
function Count(props: { readonly id: string; readonly count: number; readonly label: string }) {
  return (
    <span
      data-testid="rail-badge"
      data-count={props.count}
      className="pointer-events-none absolute end-0 top-0 overflow-hidden"
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={props.count}
          aria-hidden
          className="flex"
          initial={{ y: '-100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={MOTION_SPRING.standard}
        >
          <CountBadge count={props.count} max={99} />
        </motion.span>
      </AnimatePresence>
      <span id={props.id} className="sr-only">
        {props.label}
      </span>
    </span>
  )
}
