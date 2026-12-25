import { LIMITS, type Topic, type View } from '@fpp/room-core/types'
import { latestRound } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { useRoomContext } from '../../shell/room-context.tsx'

/** What can be done to one topic: rename it, correct its final value, move it, and remove it while it is queued. */
export function TopicEditor(props: {
  readonly topic: Topic
  readonly index: number
  readonly onDone: () => void
}) {
  const { t } = useLingui()
  const { view, run } = useRoomContext()
  const { topic, index } = props
  if (view === null) return null
  const move = (to: number) =>
    void run({ type: 'topic.move', payload: { topic: topic.id, index: to } })
  return (
    <div data-testid="topic-editor" className="flex flex-col gap-3 border-t border-border pt-2">
      {/* Another seat's rename starts the field again from the new title. */}
      <Rename key={topic.title ?? ''} topic={topic} onDone={props.onDone} />
      <Correction topic={topic} view={view} />
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          data-testid="topic-up"
          disabled={index === 0}
          onClick={() => move(index - 1)}
        >
          <ArrowUp aria-hidden className="size-icon" />
          {t`Move up`}
        </Button>
        <Button
          size="sm"
          data-testid="topic-down"
          disabled={index === view.topics.length - 1}
          onClick={() => move(index + 1)}
        >
          <ArrowDown aria-hidden className="size-icon" />
          {t`Move down`}
        </Button>
        {topic.state === 'queued' ? (
          <Button
            size="sm"
            variant="danger"
            data-testid="topic-remove"
            onClick={() => void run({ type: 'topic.remove', payload: { topic: topic.id } })}
          >
            <Trash2 aria-hidden className="size-icon" />
            {t`Remove topic`}
          </Button>
        ) : null}
      </div>
    </div>
  )
}

function Rename(props: { readonly topic: Topic; readonly onDone: () => void }) {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const { topic } = props
  const control = useLocalControl(() => topic.title ?? '')
  const [text] = useControl(control)
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        const title = text.trim() === '' ? null : text.trim()
        if (title !== topic.title)
          void run({
            type: 'topic.update',
            payload: { topic: topic.id, title, url: topic.url, ref: topic.ref },
          })
        props.onDone()
      }}
    >
      <div className="min-w-0 flex-1">
        <FormField layout="stack" label={t`Title`} control={control}>
          {(bind) => (
            <Input
              {...bind}
              data-testid="topic-title"
              maxLength={LIMITS.titleLength}
              autoComplete="off"
            />
          )}
        </FormField>
      </div>
      <Button type="submit" data-testid="topic-rename">
        {t`Rename topic`}
      </Button>
    </form>
  )
}

/**
 * The final value, correctable while the topic's latest round is revealed, closed topics included. Every seat sees the
 * change at once; a topic with no revealed round has nothing to settle.
 */
function Correction(props: { readonly topic: Topic; readonly view: View }) {
  const { t } = useLingui()
  const { run } = useRoomContext()
  const { topic } = props
  const round = latestRound(props.view, topic.id)
  if (round?.state !== 'revealed') return null
  const id = round.id
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="text-sm font-medium">{t`Final value`}</legend>
      <div className="flex flex-wrap gap-1">
        {round.deck.cards
          .filter((card) => card.value !== null)
          .map((card) => (
            <Button
              key={card.label}
              size="sm"
              variant={topic.final?.label === card.label ? 'primary' : 'secondary'}
              data-testid="topic-settle"
              data-card={card.label}
              aria-pressed={topic.final?.label === card.label}
              onClick={() =>
                void run({ type: 'poker.settle', payload: { round: id, card: card.label } })
              }
            >
              {card.label}
            </Button>
          ))}
      </div>
    </fieldset>
  )
}
