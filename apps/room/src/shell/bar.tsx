import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { BarTitle } from 'basalt-ui/page'
import { Button } from 'basalt-ui/ui/button'
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from 'basalt-ui/ui/menu'
import { Command, Ellipsis, LayoutGrid, PanelRight, Settings2 } from 'lucide-react'
import type { ReactNode } from 'react'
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
      <Button
        shape="icon"
        variant="ghost"
        aria-label={t`Your rooms`}
        nativeButton={false}
        render={<Link to="/room" data-testid="home" />}
      >
        <LayoutGrid aria-hidden />
      </Button>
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

/** The bar of a room: its name, the invite and switcher slots, the connection, settings and the menu. */
export function RoomBar(props: {
  readonly title: string
  /** Panels the menu opens: every one below 700 px of room width, from there those no rail icon opens. */
  readonly panels: readonly PanelLink[]
  /** The settings button: below 700 px only, where the rail with its Settings icon does not stand. */
  readonly settings: boolean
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
          <Button
            shape="icon"
            variant="ghost"
            aria-label={t`Settings`}
            data-testid="open-settings"
            onClick={openSettings}
          >
            <Settings2 aria-hidden />
          </Button>
        ) : null}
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
      </div>
    </BarFrame>
  )
}
