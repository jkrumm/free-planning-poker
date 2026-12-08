import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { BarTitle } from 'basalt-ui/page'
import { Button } from 'basalt-ui/ui/button'
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from 'basalt-ui/ui/menu'
import {
  CircleQuestionMark,
  Command,
  Ellipsis,
  LayoutGrid,
  PanelRight,
  Settings2,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { BarTip } from './bar-tip.tsx'
import type { HeaderSlot } from './feature.ts'
import { contributions, useFeatures } from './registry.ts'
import { useRoomContext } from './room-context.tsx'
import { StatusChip } from './status.tsx'

/** The one bar over the table (docs/v9/UX.md, The frame and its look): the way home, the room's name, then the rest. */
export function BarFrame(props: { readonly title: string; readonly children?: ReactNode }) {
  const { t } = useLingui()
  return (
    // Under a finger the bar is tighter: Invite takes 8 px more to itself (below), and a room's number stays on one line
    // at 360 px beside the longest word for the connection.
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-background px-4 py-2 pointer-coarse:gap-x-2 pointer-coarse:px-3">
      <BarTip name={t`Your rooms`} line={t`All the rooms on this device`}>
        <Button
          shape="icon"
          variant="ghost"
          aria-label={t`Your rooms`}
          nativeButton={false}
          render={<Link to="/room" data-testid="home" />}
        >
          <LayoutGrid aria-hidden />
        </Button>
      </BarTip>
      <BarTitle title={props.title} className="min-w-12 flex-1" />
      {props.children}
    </header>
  )
}

/** What a feature puts in one slot of the bar. */
function Slot(props: { readonly slot: HeaderSlot }) {
  const features = useFeatures()
  const items = contributions(features, (feature) =>
    feature.header?.filter((item) => item.slot === props.slot),
  )
  return items.map(({ feature, Item }) => <Item key={feature} />)
}

export type PanelLink = { readonly feature: string; readonly title: string }

/** The help button, from 700 px (on a phone the menu holds both, and one more button wraps the bar): the keys (the command palette lists every chord) and the feedback form, which no rail icon opens. */
function Help(props: {
  /** The feedback panel, while the room can open it. */
  readonly feedback: PanelLink | null
  readonly onOpenPanel: (feature: string) => void
  readonly onOpenPalette: () => void
}) {
  const { t } = useLingui()
  const { feedback } = props
  return (
    <BarTip name={t`Help`} line={t`Shortcuts and feedback`} shortcut="?">
      <Menu>
        <MenuTrigger
          render={<Button shape="icon" variant="ghost" aria-label={t`Help`} data-testid="help" />}
        >
          <CircleQuestionMark aria-hidden />
        </MenuTrigger>
        <MenuContent>
          <MenuItem data-testid="help-shortcuts" onClick={props.onOpenPalette}>
            <Command aria-hidden />
            {t`Shortcuts`}
          </MenuItem>
          {feedback === null ? null : (
            <MenuItem
              data-testid="help-feedback"
              onClick={() => props.onOpenPanel(feedback.feature)}
            >
              <PanelRight aria-hidden />
              {feedback.title}
            </MenuItem>
          )}
        </MenuContent>
      </Menu>
    </BarTip>
  )
}

/** The bar of a room: its name, the invite and switcher slots, the connection, then settings and the menu, or help. */
export function RoomBar(props: {
  readonly title: string
  /** Below 700 px of room width, where the rail does not stand: the bar's menu in place of the help button. */
  readonly narrow: boolean
  /** The panels that menu opens, each as a sheet. */
  readonly panels: readonly PanelLink[]
  /** The settings button: wherever the rail's Settings icon does not stand. */
  readonly settings: boolean
  readonly feedback: PanelLink | null
  readonly onOpenPanel: (feature: string) => void
  readonly onOpenPalette: () => void
}) {
  const { t } = useLingui()
  const { openSettings } = useRoomContext()
  return (
    <BarFrame title={props.title}>
      <div className="flex flex-wrap items-center gap-2">
        {/* A finger needs 44 px of its own: the neighbour's hit area would reach into Invite's across the usual gap. */}
        <div className="flex empty:hidden pointer-coarse:pe-2">
          <Slot slot="invite" />
        </div>
        <Slot slot="switcher" />
        <StatusChip />
        {props.settings ? (
          <BarTip name={t`Settings`} line={t`The room and this device`} shortcut="S">
            <Button
              shape="icon"
              variant="ghost"
              aria-label={t`Settings`}
              data-testid="open-settings"
              onClick={openSettings}
            >
              <Settings2 aria-hidden />
            </Button>
          </BarTip>
        ) : null}
        {props.narrow ? (
          <Menu>
            <MenuTrigger
              render={
                <Button
                  shape="icon"
                  variant="ghost"
                  aria-label={t`Room menu`}
                  data-testid="room-menu"
                />
              }
            >
              <Ellipsis aria-hidden />
            </MenuTrigger>
            <MenuContent>
              {props.panels.map((panel) => (
                <MenuItem
                  key={panel.feature}
                  data-testid="open-panel"
                  data-panel={panel.feature}
                  onClick={() => props.onOpenPanel(panel.feature)}
                >
                  <PanelRight aria-hidden />
                  {panel.title}
                </MenuItem>
              ))}
              {props.panels.length === 0 ? null : <MenuSeparator />}
              <Slot slot="menu" />
              <MenuItem data-testid="open-palette" onClick={props.onOpenPalette}>
                <Command aria-hidden />
                {t`All commands`}
              </MenuItem>
            </MenuContent>
          </Menu>
        ) : (
          <Help
            feedback={props.feedback}
            onOpenPanel={props.onOpenPanel}
            onOpenPalette={props.onOpenPalette}
          />
        )}
      </div>
    </BarFrame>
  )
}
