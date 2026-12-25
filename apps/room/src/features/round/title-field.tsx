import { LIMITS, type Topic } from '@fpp/room-core/types'
import { useLingui } from '@lingui/react/macro'
import { Input } from 'basalt-ui/ui/input'
import { useRef, useState } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'

/** The open field of the topic's title (topic-title.tsx). */
export function TitleField(props: { readonly topic: Topic; readonly onDone: () => void }) {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const { topic } = props
  // Enter, Escape and leaving the field can all follow each other: the first one decides.
  const done = useRef(false)
  // An untouched field sends nothing: another seat may have renamed the topic while it was open.
  const [opened] = useState(() => topic.title)
  const close = (value: string | null) => {
    if (done.current) return
    done.current = true
    const title = value === null ? opened : value.trim() === '' ? null : value.trim()
    if (title !== opened)
      void run({
        type: 'topic.update',
        payload: { topic: topic.id, title, url: topic.url, ref: topic.ref },
      })
    props.onDone()
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const field = event.currentTarget.elements.namedItem('title')
        close(field instanceof HTMLInputElement ? field.value : null)
      }}
    >
      <Input
        name="title"
        data-testid="round-topic-input"
        aria-label={t`Topic title`}
        placeholder={t`Untitled topic`}
        defaultValue={topic.title ?? ''}
        maxLength={LIMITS.titleLength}
        autoComplete="off"
        enterKeyHint="done"
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- the person asked to edit this field
        autoFocus
        onBlur={(event) => close(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return
          event.stopPropagation()
          close(null)
        }}
      />
    </form>
  )
}
