import type { Command, Topic, View } from '@fpp/room-core/types'
import { parseTopicLines } from '@fpp/room-core/view'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useState } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'

const STATE = {
  queued: msg`queued`,
  active: msg`being estimated`,
  done: msg`done`,
  skipped: msg`skipped`,
} as const

/** The plain room's topic queue, a panel until v9-room-topics replaces it: paste, rename, move, remove, pick next. */
export function PlainTopics() {
  const { view, run } = useRoomContext()
  return view === null ? null : <Topics view={view} run={run} />
}

function Topics(props: { readonly view: View; readonly run: (command: Command) => Promise<void> }) {
  const { t } = useLingui()
  const { view, run } = props
  const [paste, setPaste] = useState('')
  const round = view.activity.current
  const last = view.topics.length - 1

  return (
    <div data-testid="topic-queue" className="flex flex-col gap-3">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const topics = parseTopicLines(paste)
          if (topics.length === 0) return
          void run({ type: 'topic.add', payload: { topics } })
          setPaste('')
        }}
      >
        <label>
          {t`Paste topics, one per line`}
          {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-topics replaces it; the end-to-end suite selects it by test id */}
          <textarea
            data-testid="topic-paste"
            value={paste}
            rows={3}
            onChange={(event) => setPaste(event.currentTarget.value)}
          />
        </label>
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-topics replaces it; the end-to-end suite selects it by test id */}
        <button type="submit" data-testid="topic-add">
          {t`Add topics`}
        </button>
      </form>
      <ol>
        {view.topics.map((topic, index) => (
          <TopicRow
            key={topic.id}
            topic={topic}
            first={index === 0}
            last={index === last}
            index={index}
            round={round}
            run={run}
          />
        ))}
      </ol>
    </div>
  )
}

function TopicRow(props: {
  readonly topic: Topic
  readonly index: number
  readonly first: boolean
  readonly last: boolean
  readonly round: string
  readonly run: (command: Command) => Promise<void>
}) {
  const { t, i18n } = useLingui()
  const { topic, run } = props
  const [title, setTitle] = useState(topic.title ?? '')
  return (
    <li data-testid="topic" data-state={topic.state} data-topic={topic.id}>
      <span data-testid="topic-name">{topic.title ?? t`Untitled topic`}</span>{' '}
      <span data-testid="topic-state">{i18n._(STATE[topic.state])}</span>
      {topic.final === null ? null : (
        <>
          {' '}
          <span data-testid="topic-final" data-card={topic.final.label}>
            {topic.final.label}
          </span>
        </>
      )}
      <div>
        <label>
          {t`Title`}
          {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-topics replaces it; the end-to-end suite selects it by test id */}
          <input
            data-testid="topic-title"
            value={title}
            maxLength={200}
            onChange={(event) => setTitle(event.currentTarget.value)}
          />
        </label>
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-topics replaces it; the end-to-end suite selects it by test id */}
        <button
          type="button"
          data-testid="topic-rename"
          onClick={() =>
            void run({
              type: 'topic.update',
              payload: {
                topic: topic.id,
                title: title.trim() === '' ? null : title.trim(),
                url: topic.url,
                ref: topic.ref,
              },
            })
          }
        >
          {t`Rename`}
        </button>
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-topics replaces it; the end-to-end suite selects it by test id */}
        <button
          type="button"
          data-testid="topic-up"
          disabled={props.first}
          onClick={() =>
            void run({ type: 'topic.move', payload: { topic: topic.id, index: props.index - 1 } })
          }
        >
          {t`Move up`}
        </button>
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-topics replaces it; the end-to-end suite selects it by test id */}
        <button
          type="button"
          data-testid="topic-down"
          disabled={props.last}
          onClick={() =>
            void run({ type: 'topic.move', payload: { topic: topic.id, index: props.index + 1 } })
          }
        >
          {t`Move down`}
        </button>
        {topic.state === 'queued' ? (
          // oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-topics replaces it; the end-to-end suite selects it by test id
          <button
            type="button"
            data-testid="topic-activate"
            onClick={() =>
              void run({ type: 'topic.next', payload: { round: props.round, to: topic.id } })
            }
          >
            {t`Estimate this next`}
          </button>
        ) : null}
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-topics replaces it; the end-to-end suite selects it by test id */}
        <button
          type="button"
          data-testid="topic-remove"
          onClick={() => void run({ type: 'topic.remove', payload: { topic: topic.id } })}
        >
          {t`Remove topic`}
        </button>
      </div>
    </li>
  )
}
