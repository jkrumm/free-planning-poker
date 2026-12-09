import { MenuItem } from 'basalt-ui/ui/menu'
import { ChartColumn, Eye, ListTodo, type LucideIcon, Users } from 'lucide-react'
import { useRoomContext } from './room-context.tsx'
import { useSegments } from './sheets.tsx'

/** The icons of the Room sheet's segments, as the rail and the dock draw them. */
const ICON_OF: Readonly<Record<string, LucideIcon>> = {
  people: Users,
  result: Eye,
  topics: ListTodo,
  insights: ChartColumn,
}

/**
 * The Room sheet's segments as entries of the dock's menu, each opening the sheet at its own. A chunk of its own with the
 * sheets (deferred.tsx): the first seat draws none of this.
 */
export function PhoneSegments() {
  const { openPanel } = useRoomContext()
  return useSegments().map(({ id, title }) => {
    const Icon = ICON_OF[id]
    return (
      <MenuItem
        key={id}
        data-testid="phone-segment"
        data-segment={id}
        className="justify-start"
        onClick={() => openPanel(id)}
      >
        {Icon === undefined ? null : <Icon aria-hidden />}
        {title}
      </MenuItem>
    )
  })
}
