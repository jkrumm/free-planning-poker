import type { Topic } from '@fpp/room-core/types'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { Status } from 'basalt-ui/ui/status'
import { Pencil, Play } from 'lucide-react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { TopicEditor } from './topic-editor.tsx'

const STATE = {
  queued: { word: msg`queued`, tone: 'neutral' },
  active: { word: msg`being estimated`, tone: 'accent' },
  done: { word: msg`done`, tone: 'good' },
  skipped: { word: msg`skipped`, tone: 'warn' },
} as const

/** One topic of the queue: its title, state, reference and final value, and its editor once opened. */
export function TopicRow(props: {
  readonly topic: Topic
  readonly index: number
  readonly open: boolean
  readonly onToggle: () => void
}) {
  const { t, i18n } = useLingui()
  const { view, run } = useRoomContext()
  const { topic } = props
  const name = topic.title ?? t`Untitled topic`
  const final = topic.final
  const finalLabel = final?.label
  const state = STATE[topic.state]
  return (
    <div
      data-testid="topic"
      data-state={topic.state}
      data-topic={topic.id}
      className="flex flex-col gap-1 py-1"
    >
      <div className="flex items-start gap-1">
        <span data-testid="topic-name" className="min-w-0 flex-1 text-sm font-medium break-words">
          {name}
        </span>
        {topic.state === 'queued' ? (
          <Button
            variant="ghost"
            size="sm"
            shape="icon"
            data-testid="topic-activate"
            aria-label={t`Estimate next: ${name}`}
            onClick={() => {
              if (view === null) return
              void run({
                type: 'topic.next',
                payload: { round: view.activity.current, to: topic.id },
              })
            }}
          >
            <Play aria-hidden className="size-icon" />
          </Button>
        ) : null}
        <Button
          variant={props.open ? 'secondary' : 'ghost'}
          size="sm"
          shape="icon"
          data-testid="topic-edit"
          aria-label={t`Edit: ${name}`}
          aria-expanded={props.open}
          onClick={props.onToggle}
        >
          <Pencil aria-hidden className="size-icon" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <Status tone={state.tone} data-testid="topic-state">
          {i18n._(state.word)}
        </Status>
        <Reference topic={topic} />
        {final === null ? (
          <span data-testid="topic-no-final" className="text-muted-foreground">
            {t`No final value`}
          </span>
        ) : (
          <span data-testid="topic-final" data-card={final.label} className="font-semibold">
            {t`Final value ${finalLabel}`}
          </span>
        )}
      </div>
      {props.open ? (
        <TopicEditor topic={topic} index={props.index} onDone={props.onToggle} />
      ) : null}
    </div>
  )
}

/** The ticket reference: a link where the topic has one, labelled with its key; the key alone where it has none. */
function Reference(props: { readonly topic: Topic }) {
  const { t } = useLingui()
  const { url, ref } = props.topic
  const key = ref?.key ?? ref?.id ?? null
  if (url !== null)
    return (
      <a
        data-testid="topic-ref"
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-chip font-mono break-all underline focus-ring"
      >
        {key ?? t`Link`}
      </a>
    )
  return key === null ? null : (
    <span data-testid="topic-ref" className="font-mono break-all text-muted-foreground">
      {key}
    </span>
  )
}
