import { LIMITS, type View } from '@fpp/room-core/types'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Alert } from 'basalt-ui/ui/alert'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { SortableList } from 'basalt-ui/ui/sortable-list'
import { useState, useSyncExternalStore, type DragEvent } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { SummaryPanel } from '../summary/panel.tsx'
import { AddForm } from './add-form.tsx'
import { CsvImport } from './csv-import.tsx'
import { TopicRow } from './topic-row.tsx'
import { useAddTopics } from './use-add-topics.ts'
import { useCsvFile } from './use-csv-file.ts'

/** The topic queue and, under it, the session summary with its copy and export (features/summary). */
export function TopicsPanel() {
  const { t } = useLingui()
  const { view } = useRoomContext()
  if (view === null) return null
  return (
    <div className="flex flex-col gap-4">
      <Queue view={view} />
      <Card>
        <CardBand title={t`Session summary`} headingLevel={2} />
        <div className="px-4 pb-4">
          <SummaryPanel />
        </div>
      </Card>
    </div>
  )
}

/** Whether a drag carries files: a topic dragged to a new place does not. */
const carriesFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files')

function Queue(props: { readonly view: View }) {
  const { t } = useLingui()
  const { run, layout } = useRoomContext()
  const env = useAppEnv()
  // A file is a desktop's: under a finger in the phone frame there is no export to choose, only the pasted list.
  const finger = useSyncExternalStore(env.watchSystem, env.coarsePointer)
  const files = !(finger && layout === 'narrow')
  const { topics } = props.view
  const add = useAddTopics()
  const file = useCsvFile()
  const [open, setOpen] = useState<string | null>(null)
  const { places } = add
  const max = LIMITS.openTopics
  return (
    // A CSV file may be dropped anywhere on the panel; the drop zone inside is the keyboard's way to the same.
    <div
      data-testid="topic-queue"
      className="flex flex-col gap-3"
      onDragOver={(event) => {
        if (carriesFiles(event)) event.preventDefault()
      }}
      onDrop={(event) => {
        // The drop zone has already taken a file dropped on it.
        if (!carriesFiles(event) || event.defaultPrevented) return
        event.preventDefault()
        void file.choose(event.dataTransfer.files[0])
      }}
    >
      <AddForm add={add} />
      {files ? <CsvImport file={file} add={add} /> : null}
      {add.problem === null ? null : (
        <Alert tone="warn" data-testid="topic-overflow" data-count={add.outcome?.overflow ?? 0}>
          {add.problem}
        </Alert>
      )}
      <p data-testid="topic-places" data-count={places} className="text-xs text-muted-foreground">
        {places === 0
          ? t`The queue is full. Remove a queued topic to make room.`
          : plural(places, {
              one: `# of ${max} places left in the queue`,
              other: `# of ${max} places left in the queue`,
            })}
      </p>
      {topics.some((topic) => topic.state === 'queued') ? null : (
        <p data-testid="topic-empty" className="text-sm text-muted-foreground">
          {files
            ? t`No topic is waiting. Type one, paste a list or drop a CSV export.`
            : t`No topic is waiting. Type one or paste a list.`}
        </p>
      )}
      <SortableList
        label={t`Topic queue`}
        items={topics}
        itemLabel={(topic) => topic.title ?? t`Untitled topic`}
        onMove={({ from, to }) => {
          const moved = topics[from]
          if (moved !== undefined)
            void run({ type: 'topic.move', payload: { topic: moved.id, index: to } })
        }}
      >
        {(topic, index) => (
          <TopicRow
            topic={topic}
            index={index}
            open={open === topic.id}
            onToggle={() => setOpen(open === topic.id ? null : topic.id)}
          />
        )}
      </SortableList>
    </div>
  )
}
