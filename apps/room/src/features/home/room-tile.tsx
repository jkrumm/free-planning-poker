import type { RecentRoom } from '@fpp/room-client'
import { SmallTable } from '@fpp/table/small'
import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { Button } from 'basalt-ui/ui/button'
import { Menu, MenuContent, MenuItem, MenuTrigger } from 'basalt-ui/ui/menu'
import { EllipsisVertical, Lock, Pin, PinOff, X } from 'lucide-react'
import type { Live } from './lookup.ts'
import { addressBeside, RoomLine, roomNameOf } from './room-line.tsx'

/**
 * One remembered room on `/room`: its table in small with a card for each person inside, its name and one line. The whole
 * tile opens the room; pin and remove are in its menu.
 */
export function RoomTile(props: {
  readonly room: RecentRoom
  readonly live: Live | undefined
  readonly onPin: () => void
  readonly onRemove: () => void
}) {
  const { t } = useLingui()
  const { room, live } = props
  const name = roomNameOf(room, live)
  const address = addressBeside(room, name)
  return (
    <li
      data-testid="recent-room"
      data-slug={room.slug}
      data-pinned={room.pinned}
      className="relative flex min-w-0 items-center gap-4 @regular:flex-col @regular:items-stretch"
    >
      <div className="w-28 shrink-0 @regular:w-full">
        <SmallTable
          people={live?.kind === 'open' ? (live.people ?? 0) : 0}
          dimmed={live?.kind === 'free' || live?.kind === 'changed'}
        >
          {live?.kind === 'locked' ? (
            <Lock aria-hidden className="size-icon @regular:size-6" />
          ) : null}
        </SmallTable>
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2 @regular:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="min-w-0 break-words">
            {/* The link's box is the whole tile; the menu beside it lies over it. The pin follows the last word. */}
            <Link
              to="/room/$slug"
              params={{ slug: room.slug }}
              data-testid="recent-open"
              className="rounded-ctrl font-semibold focus-ring after:absolute after:inset-0"
            >
              {name}
            </Link>
            {room.pinned ? (
              <>
                {' '}
                <Pin
                  aria-label={t`Pinned`}
                  className="inline size-icon align-text-bottom text-muted-foreground"
                />
              </>
            ) : null}
          </span>
          <span className="flex min-h-5 min-w-0 flex-wrap gap-x-3 text-sm text-muted-foreground">
            <RoomLine room={room} live={live} drawn />
            {address === null ? null : (
              <span className="hidden break-all @regular:inline">{address}</span>
            )}
          </span>
        </div>
        <div className="relative z-1">
          <Menu>
            <MenuTrigger
              render={
                <Button
                  shape="icon"
                  variant="ghost"
                  data-testid="recent-menu"
                  aria-label={t`More for ${name}`}
                />
              }
            >
              <EllipsisVertical aria-hidden />
            </MenuTrigger>
            <MenuContent align="end">
              <MenuItem data-testid="recent-pin" className="justify-start" onClick={props.onPin}>
                {room.pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}
                {room.pinned ? t`Unpin` : t`Pin to the top`}
              </MenuItem>
              <MenuItem
                data-testid="recent-remove"
                className="justify-start"
                onClick={props.onRemove}
              >
                <X aria-hidden />
                {t`Remove from your rooms`}
              </MenuItem>
            </MenuContent>
          </Menu>
        </div>
      </div>
    </li>
  )
}
