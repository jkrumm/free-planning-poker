import type { Topic } from '@fpp/room-core/types'
import { useLingui } from '@lingui/react/macro'
import { cn } from 'basalt-ui/core/cn'
import { Pressable } from 'basalt-ui/ui/button'
import { Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { TitleField } from './after-the-first-seat.ts'
import { onEditTopic } from './topic-editor.ts'

/**
 * The active topic's title, edited in place: a click (or its key) opens the field, Enter or leaving it saves, Escape
 * gives up. An empty field makes the topic untitled again.
 */
export function TopicTitle(props: {
  /** `undefined` for the moment between two topics. */
  readonly topic: Topic | undefined
  /** The phone's strip: one line, cut where it is longer. The Topics panel holds it whole. */
  readonly compact?: boolean
}) {
  const { t } = useLingui()
  const { room } = useRoomContext()
  const [editing, setEditing] = useState<Topic['id'] | null>(null)
  const { topic } = props
  // The next topic's title fades in; the first one a person sees stands.
  const id = topic?.id
  const [shown, setShown] = useState({ id, changed: false })
  if (id !== undefined && shown.id !== id) setShown({ id, changed: shown.id !== undefined })
  useEffect(
    () => (id === undefined ? undefined : onEditTopic(room.send, () => setEditing(id))),
    [room.send, id],
  )
  if (topic === undefined) return null
  const title = topic.title ?? t`Untitled topic`
  if (editing === topic.id)
    return <TitleField key={topic.id} topic={topic} onDone={() => setEditing(null)} />
  return (
    <Pressable
      data-testid="round-topic"
      aria-label={t`Edit topic: ${title}`}
      className="max-w-full min-w-0"
      onClick={() => setEditing(topic.id)}
    >
      <span className="flex min-w-0 items-center gap-2 text-start">
        <span
          key={topic.id}
          data-cut={props.compact === true ? '' : undefined}
          className={cn(
            'min-w-0 font-semibold',
            props.compact === true ? 'truncate text-sm' : 'text-lg break-words',
            topic.title === null && 'text-muted-foreground',
            shown.changed && 'animate-enter-item',
          )}
        >
          {title}
        </span>
        <Pencil aria-hidden className="size-icon shrink-0 text-muted-foreground" />
      </span>
    </Pressable>
  )
}
