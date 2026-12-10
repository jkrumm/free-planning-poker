import { Collapsible, CollapsibleContent, CollapsibleTrigger } from 'basalt-ui/ui/collapsible'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { type ReactElement, type ReactNode, useState } from 'react'

/**
 * The one step to what a panel does not show as it opens (docs/v9/UX.md, Settings and Insights): a button that names
 * what stands behind it, and under it that part once it is open. Closed again with the panel.
 */
export function Fold(props: {
  readonly label: string
  /**
   * The row, a `Pressable` with its test id; the chevron and the label are put in it. A row rather than a button: the
   * label says what stands behind it, which in some languages is longer than a button's one line.
   */
  readonly trigger: ReactElement
  readonly children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const Chevron = open ? ChevronUp : ChevronDown
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger render={props.trigger}>
        <span className="flex w-full items-center justify-center gap-2 rounded-ctrl bg-secondary px-3 py-2 text-sm font-medium">
          <Chevron aria-hidden className="size-icon shrink-0" />
          <span className="min-w-0">{props.label}</span>
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col gap-4 pt-4">{props.children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}
