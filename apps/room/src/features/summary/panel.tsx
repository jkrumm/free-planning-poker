import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useFormat } from 'basalt-ui'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Status } from 'basalt-ui/ui/status'
import { useRoomContext } from '../../shell/room-context.tsx'
import type { SummaryTopic } from './summary-api.ts'
import { useExport } from './use-export.ts'
import { useSummary } from './use-summary.ts'

/** The end of a session (docs/v9/UX.md, Flows: Ending a session): every topic as one line, and the two ways out. */
export function SummaryPanel() {
  const { view } = useRoomContext()
  return view === null ? null : <Summary />
}

function Summary() {
  const { t } = useLingui()
  const { state, reload } = useSummary()
  const out = useExport()
  const topics = state.phase === 'ready' ? state.summary.topics : []
  return (
    <div data-testid="summary" data-phase={state.phase} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          data-testid="summary-copy"
          disabled={out.busy || topics.length === 0}
          onClick={() => void out.copy()}
        >
          {t`Copy as Markdown`}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          data-testid="summary-download"
          disabled={out.busy || topics.length === 0}
          onClick={() => void out.download()}
        >
          {t`Export as CSV`}
        </Button>
        <Button variant="ghost" size="sm" data-testid="summary-refresh" onClick={reload}>
          {t`Refresh summary`}
        </Button>
      </div>
      {out.outcome === null ? null : (
        <output data-testid="summary-outcome" data-outcome={out.outcome} className="text-sm">
          {out.outcome === 'copied'
            ? t`Summary copied as Markdown.`
            : out.outcome === 'downloaded'
              ? t`Summary exported as CSV.`
              : t`That did not work. Try again.`}
        </output>
      )}
      {state.phase === 'loading' ? (
        <p data-testid="summary-loading" className="text-sm text-muted-foreground">
          {t`Loading the summary.`}
        </p>
      ) : null}
      {state.phase === 'failed' || (state.phase === 'ready' && state.failed) ? (
        <Alert tone="warn" data-testid="summary-failed">
          {t`The summary could not be loaded. Refresh it to try again.`}
        </Alert>
      ) : null}
      {state.phase === 'ready' && topics.length === 0 ? (
        <p data-testid="summary-empty" className="text-sm text-muted-foreground">
          {t`Nothing to sum up yet. Add a topic to see it here with its final value.`}
        </p>
      ) : null}
      {topics.length === 0 ? null : (
        <ul data-testid="summary-list" className="flex flex-col gap-2">
          {topics.map((topic) => (
            <TopicLine key={topic.id} topic={topic} />
          ))}
        </ul>
      )}
    </div>
  )
}

/** One topic: its title (a link where it has a reference), its value, its spread, its rounds and its time. */
function TopicLine(props: { readonly topic: SummaryTopic }) {
  const { t } = useLingui()
  const format = useFormat()
  const { topic } = props
  const name = topic.title ?? t`Untitled topic`
  const value = topic.final?.label ?? topic.leading?.label ?? null
  const spread = topic.spread
  return (
    <li
      data-testid="summary-topic"
      data-topic={topic.id}
      data-open={topic.open}
      className="flex flex-col gap-1"
    >
      {topic.url === null ? (
        <span data-testid="summary-title" className="text-sm font-medium break-words">
          {name}
        </span>
      ) : (
        <a
          data-testid="summary-title"
          href={topic.url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-chip text-sm font-medium break-words underline focus-ring"
        >
          {name}
        </a>
      )}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {topic.open ? (
          <>
            <Status tone="warn" data-testid="summary-open">
              {t`open`}
            </Status>
            {value === null ? (
              <span data-testid="summary-value" className="text-muted-foreground">
                {t`No votes yet`}
              </span>
            ) : (
              <span data-testid="summary-value" data-card={value} className="font-semibold">
                {t`Most common: ${value}`}
              </span>
            )}
          </>
        ) : (
          <span data-testid="summary-value" data-card={value ?? ''} className="font-semibold">
            {t`Final value ${value}`}
          </span>
        )}
        {spread === null ? null : (
          <span data-testid="summary-spread" className="text-muted-foreground">
            {spread.lowest === spread.highest
              ? t`Spread ${format.number(spread.lowest)}`
              : t`Spread ${format.number(spread.lowest)} to ${format.number(spread.highest)}`}
          </span>
        )}
        <span
          data-testid="summary-rounds"
          data-count={topic.rounds}
          className="text-muted-foreground"
        >
          {plural(topic.rounds, { one: '# round', other: '# rounds' })}
        </span>
        {topic.rounds === 0 ? null : (
          <span data-testid="summary-duration" className="text-muted-foreground">
            {format.duration(topic.durationSeconds * 1000, 'words')}
          </span>
        )}
      </div>
    </li>
  )
}
