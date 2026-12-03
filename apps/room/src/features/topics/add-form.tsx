import { parseTopicLine } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Button } from 'basalt-ui/ui/button'
import { Textarea } from 'basalt-ui/ui/textarea'
import type { AddTopics } from './use-add-topics.ts'

/** One field: Enter adds what is in it, one topic per line, so a pasted list is added as it is. */
export function AddForm(props: { readonly add: AddTopics }) {
  const { t } = useLingui()
  const { add, sending } = props.add
  const control = useLocalControl('')
  const [text, setText] = useControl(control)

  const submit = async () => {
    const lines = text
      .split(/\r?\n/)
      .map((line) => ({ line, topic: parseTopicLine(line) }))
      .flatMap(({ line, topic }) => (topic === undefined ? [] : [{ line, topic }]))
    if (lines.length === 0 || sending) return
    const { added, failed } = await add(lines.map(({ topic }) => topic))
    // What the room did not take stays in the field after a failed send.
    setText(
      failed
        ? lines
            .slice(added)
            .map(({ line }) => line)
            .join('\n')
        : '',
    )
  }

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <FormField
        layout="stack"
        label={t`New topics`}
        description={t`One per line. Enter adds them, Shift and Enter start a new line.`}
        control={control}
      >
        {(bind) => (
          <Textarea
            {...bind}
            data-testid="topic-paste"
            rows={2}
            readOnly={sending}
            autoComplete="off"
            placeholder={t`SHOP-123 Checkout redesign`}
            onKeyDown={(event) => {
              // Safari ends a composition before the Enter that confirms it: only the key code still says so.
              if (event.key !== 'Enter' || event.shiftKey) return
              if (event.nativeEvent.isComposing || event.keyCode === 229) return
              event.preventDefault()
              void submit()
            }}
          />
        )}
      </FormField>
      <Button type="submit" data-testid="topic-add" loading={sending}>
        {t`Add topics`}
      </Button>
    </form>
  )
}
