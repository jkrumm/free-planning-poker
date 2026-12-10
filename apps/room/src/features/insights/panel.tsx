import { useLingui } from '@lingui/react/macro'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { useRoomContext } from '../../shell/room-context.tsx'
import { InsightCards, InsightSkeleton } from './cards.tsx'
import { type Failure, useInsights } from './use-insights.ts'

export function InsightsPanel() {
  const { view } = useRoomContext()
  return view === null ? null : <Insights />
}

/** What a failed read says and what to do: a seat the room does not accept needs a reload, anything else a second try. */
function ErrorNotice(props: { readonly reason: Failure; readonly retry: () => void }) {
  const { t } = useLingui()
  return (
    <Alert tone="bad" data-testid="insights-error" data-reason={props.reason}>
      <div className="flex flex-col items-start gap-3">
        <p>
          {props.reason === 'refused'
            ? t`The room did not accept your seat, so its history could not be read. Reload the page and try again.`
            : t`The room's history could not be read. Check your connection and try again.`}
        </p>
        <Button variant="secondary" data-testid="insights-retry" onClick={props.retry}>
          {t`Try again`}
        </Button>
      </div>
    </Alert>
  )
}

/** The room's history as figures: four as it opens, the rest behind one step (docs/v9/UX.md, Settings and Insights). */
function Insights() {
  const { t } = useLingui()
  const { insights, retry } = useInsights()
  return (
    <div data-testid="insights" data-phase={insights.phase} className="flex flex-col gap-3">
      {insights.phase === 'loading' ? (
        <div data-testid="insights-loading" aria-busy className="flex flex-col gap-3">
          <InsightSkeleton />
        </div>
      ) : null}
      {insights.phase === 'error' ? <ErrorNotice reason={insights.reason} retry={retry} /> : null}
      {insights.phase === 'empty' ? (
        <p data-testid="insights-empty" className="text-sm text-muted-foreground">
          {t`Reveal a round to see its figures.`}
        </p>
      ) : null}
      {insights.phase === 'ready' ? <InsightCards figures={insights.figures} /> : null}
    </div>
  )
}
