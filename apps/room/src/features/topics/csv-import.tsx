import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { FileUpload } from 'basalt-ui/ui/file-upload'
import type { TopicInput } from '@fpp/room-core/types'
import type { AddTopics } from './use-add-topics.ts'
import { CSV_MAX_BYTES, type CsvFile, type CsvProblem } from './use-csv-file.ts'

/** The preview shows this many of the file's topics. */
const PREVIEW_LINES = 5

/** A tracker's export: a drop zone that is a button too, then what the file holds before anything is added. */
export function CsvImport(props: { readonly file: CsvFile; readonly add: AddTopics }) {
  const { t } = useLingui()
  const { read, choose, refuse, taken, done, clear } = props.file
  const refusal: Readonly<Record<CsvProblem | 'no_title' | 'no_topics', string>> = {
    type: t`That is no CSV file. Choose a file ending in .csv or .tsv.`,
    size: t`That file is larger than 5 MB. Choose a smaller one.`,
    unreadable: t`That file could not be read. Choose another one.`,
    no_title: t`This file has no Title or Summary column. Add one and choose the file again.`,
    no_topics: t`This file holds no topics. Choose another one.`,
  }
  return (
    <div className="flex flex-col gap-2">
      <div data-testid="topic-csv">
        <FileUpload
          aria-label={t`Import a CSV export`}
          hint={t`The CSV export of Jira, Linear, GitHub or Azure DevOps`}
          accept=".csv,.tsv,text/csv,text/tab-separated-values"
          maxSize={CSV_MAX_BYTES}
          value={[]}
          onValueChange={(files) => void choose(files[0])}
          onReject={(rejections) => refuse(rejections[0]?.reason === 'size' ? 'size' : 'type')}
        />
      </div>
      {read === null ? null : read.ok ? (
        <Preview
          topics={read.topics}
          add={props.add}
          onTaken={taken}
          onAdded={done}
          onCancel={clear}
        />
      ) : (
        <Alert tone="bad" data-testid="csv-error" data-reason={read.reason}>
          {refusal[read.reason]}
        </Alert>
      )}
    </div>
  )
}

function Preview(props: {
  readonly topics: readonly TopicInput[]
  readonly add: AddTopics
  readonly onTaken: (sent: readonly TopicInput[], count: number) => void
  readonly onAdded: (sent: readonly TopicInput[]) => void
  readonly onCancel: () => void
}) {
  const { t } = useLingui()
  const { topics } = props
  const { add, places, sending } = props.add
  const found = topics.length
  const fitting = Math.min(found, places)
  const beyond = found - fitting
  const more = found - Math.min(found, PREVIEW_LINES)
  return (
    <section
      data-testid="csv-preview"
      data-count={found}
      aria-label={t`What the file holds`}
      className="flex flex-col gap-2"
    >
      <p className="text-sm font-medium">
        {plural(found, { one: '# topic in the file', other: '# topics in the file' })}
      </p>
      <ol className="flex flex-col gap-1 text-sm">
        {topics.slice(0, PREVIEW_LINES).map((topic, index) => {
          const key = topic.ref?.key
          return (
            // A file's lines have no id and never move.
            <li key={index} data-testid="csv-line" className="flex flex-wrap items-baseline gap-2">
              {key === null || key === undefined || key === topic.title ? null : (
                <span className="font-mono text-xs text-muted-foreground">{key}</span>
              )}
              <span className="min-w-0 break-words">{topic.title}</span>
            </li>
          )
        })}
      </ol>
      {more === 0 ? null : (
        <p className="text-xs text-muted-foreground">
          {plural(more, { one: 'and # more', other: 'and # more' })}
        </p>
      )}
      {beyond === 0 ? null : (
        <Alert tone="warn" data-testid="csv-beyond" data-count={beyond}>
          {plural(beyond, {
            one: '# topic does not fit into the queue and is left out.',
            other: '# topics do not fit into the queue and are left out.',
          })}
        </Alert>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="primary"
          data-testid="csv-add"
          disabled={fitting === 0}
          loading={sending}
          onClick={() =>
            void add(topics).then(({ added, failed }) =>
              failed ? props.onTaken(topics, added) : props.onAdded(topics),
            )
          }
        >
          {plural(fitting, { one: 'Add # topic', other: 'Add # topics' })}
        </Button>
        <Button variant="ghost" data-testid="csv-cancel" onClick={props.onCancel}>
          {t`Cancel`}
        </Button>
      </div>
    </section>
  )
}
