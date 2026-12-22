import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { BarTitle } from 'basalt-ui/page'
import { Button } from 'basalt-ui/ui/button'
import { Menu, MenuContent, MenuItem, MenuTrigger } from 'basalt-ui/ui/menu'
import { RichTooltip } from 'basalt-ui/ui/tooltip'
import {
  BookOpen,
  CircleQuestionMark,
  Command,
  Ellipsis,
  LayoutGrid,
  PanelRight,
  Settings,
} from 'lucide-react'
import type { MouseEvent } from 'react'
import type { HeaderSlot } from './feature.ts'
import { contributions, useFeatures } from './registry.ts'
import { useRoomContext } from './room-context.tsx'
import { StatusChip } from './status.tsx'
import { useShortcuts } from './use-shortcuts.ts'

/** Whether a press on a link moves this page: a new tab, a new window or a download is no leave from it. */
export const movesThisPage = (event: MouseEvent): boolean =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

/** The way back to your rooms. */
export function HomeButton() {
  const { t } = useLingui()
  const { leaveFor } = useRoomContext()
  return (
    <RichTooltip title={t`Your rooms`} description={t`Saved on this device only`}>
      <Button
        shape="icon"
        variant="ghost"
        aria-label={t`Your rooms`}
        nativeButton={false}
        render={
          <Link
            to="/room"
            data-testid="home"
            onClick={(event) => {
              if (leaveFor === null || !movesThisPage(event)) return
              event.preventDefault()
              void leaveFor(null)
            }}
          />
        }
      >
        <LayoutGrid aria-hidden />
      </Button>
    </RichTooltip>
  )
}

/** What a feature puts in one slot of the bar. */
export function Slot(props: { readonly slot: HeaderSlot }) {
  const features = useFeatures()
  const items = contributions(features, (feature) =>
    feature.header?.filter((item) => item.slot === props.slot),
  )
  return items.map(({ feature, Item }) => <Item key={feature} />)
}

/** The documentation of the site, in a new tab, so this one keeps its seat. */
function DocsItem() {
  const { t } = useLingui()
  return (
    <MenuItem
      data-testid="help-docs"
      className="justify-start"
      render={<a href="/docs" target="_blank" rel="noopener" />}
    >
      <BookOpen aria-hidden />
      {t`Documentation`}
    </MenuItem>
  )
}

export type PanelLink = { readonly feature: string; readonly title: string }

/** The help button, from 700 px and in the phone frame: the keys (the command palette lists every chord) and the feedback form, which no rail icon opens. */
export function Help(props: {
  /** The feedback panel, while the room can open it. */
  readonly feedback: PanelLink | null
  readonly onOpenPanel: (feature: string) => void
  readonly onOpenPalette: () => void
}) {
  const { t } = useLingui()
  const shortcuts = useShortcuts()
  const { feedback } = props
  return (
    <RichTooltip
      title={t`Help`}
      description={t`Shortcuts and feedback`}
      {...(shortcuts ? { shortcut: '?' } : {})}
    >
      <Menu>
        <MenuTrigger
          render={<Button shape="icon" variant="ghost" aria-label={t`Help`} data-testid="help" />}
        >
          <CircleQuestionMark aria-hidden />
        </MenuTrigger>
        <MenuContent>
          <MenuItem
            data-testid="help-shortcuts"
            className="justify-start"
            onClick={props.onOpenPalette}
          >
            <Command aria-hidden />
            {t`Shortcuts`}
          </MenuItem>
          <DocsItem />
          {feedback === null ? null : (
            <MenuItem
              data-testid="help-feedback"
              className="justify-start"
              onClick={() => props.onOpenPanel(feedback.feature)}
            >
              <PanelRight aria-hidden />
              {feedback.title}
            </MenuItem>
          )}
        </MenuContent>
      </Menu>
    </RichTooltip>
  )
}

/**
 * The one bar over the table (docs/v9/UX.md, The frame and its look): the way home, the room's name, which a feature may
 * make a way to the other rooms (slot `title`), Invite, the connection, then settings and the menu, or help.
 */
export function RoomBar(props: {
  /**
   * Below 700 px of room width, where the rail does not stand: the bar's menu in place of the help button. An open room
   * is the phone frame there (phone-frame.tsx), so this bar then stands over a status screen, with no panel to open.
   */
  readonly narrow: boolean
  /** The settings button: wherever the rail's Settings icon does not stand. */
  readonly settings: boolean
  readonly feedback: PanelLink | null
  readonly onOpenPanel: (feature: string) => void
  readonly onOpenPalette: () => void
}) {
  const { t } = useLingui()
  const shortcuts = useShortcuts()
  const { openSettings, title } = useRoomContext()
  const features = useFeatures()
  const named = features.some((feature) => feature.header?.some((item) => item.slot === 'title'))
  return (
    // Under a finger the bar is tighter: Invite takes 8 px more to itself (below), and a room's number stays on one line
    // at 360 px beside the longest word for the connection.
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-background px-4 py-2 pointer-coarse:gap-x-2 pointer-coarse:px-3">
      <HomeButton />
      {named ? <Slot slot="title" /> : <BarTitle title={title} className="min-w-12 flex-1" />}
      <div className="flex flex-wrap items-center gap-2">
        {/* A finger needs 44 px of its own: the neighbour's hit area would reach into Invite's across the usual gap. */}
        <div className="flex empty:hidden pointer-coarse:pe-2">
          <Slot slot="invite" />
        </div>
        {/* Below 700 px an open room is the phone frame, so this bar stands over status screens only. */}
        <StatusChip steady={!props.narrow} />
        {props.settings ? (
          <RichTooltip
            title={t`Settings`}
            description={t`The room and this device`}
            {...(shortcuts ? { shortcut: 'S' } : {})}
          >
            <Button
              shape="icon"
              variant="ghost"
              aria-label={t`Settings`}
              data-testid="open-settings"
              onClick={openSettings}
            >
              <Settings aria-hidden />
            </Button>
          </RichTooltip>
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
              <MenuItem
                data-testid="open-palette"
                className="justify-start"
                onClick={props.onOpenPalette}
              >
                <Command aria-hidden />
                {t`All commands`}
              </MenuItem>
              <DocsItem />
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
    </header>
  )
}
