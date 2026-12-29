import { useLingui } from '@lingui/react/macro'
import { Heading } from 'basalt-ui/page'
import { Pressable } from 'basalt-ui/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from 'basalt-ui/ui/popover'
import { RichTooltip } from 'basalt-ui/ui/tooltip'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { deferred } from '../../shell/deferred.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'

// The list is inside the popover, which the first seat does not draw.
const SwitcherList = deferred(() => import('./switcher-list.tsx'), 'SwitcherList')

/** The room's name in its bar, which opens the rooms of `/room`: press the other room. */
export function Switcher() {
  const { t } = useLingui()
  const { slug, view, title } = useRoomContext()
  const [open, setOpen] = useState(false)
  return (
    <RichTooltip title={t`Switch room`}>
      <Popover open={open} onOpenChange={setOpen}>
        {/* The list stands outside the heading: a popover is drawn where it is written, and would take the title's type. */}
        <Heading level={1} size="headline" className="flex min-w-12 flex-1">
          <PopoverTrigger
            render={
              <Pressable
                aria-label={t`${title}, switch room`}
                data-testid="switcher"
                className="group rounded-ctrl"
              />
            }
          >
            <span className="flex items-center gap-1 text-start">
              <span className="min-w-0">{title}</span>
              <ChevronDown
                aria-hidden
                className="size-icon shrink-0 text-muted-foreground transition-transform duration-fast ease-standard group-hover:text-foreground group-data-open:rotate-180"
              />
            </span>
          </PopoverTrigger>
        </Heading>
        <PopoverContent aria-label={t`Your rooms`} align="start" className="w-80">
          <div data-testid="switcher-panel">
            <SwitcherList current={view?.room.slug ?? slug} onOpen={() => setOpen(false)} />
          </div>
        </PopoverContent>
      </Popover>
    </RichTooltip>
  )
}
