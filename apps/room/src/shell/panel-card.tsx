import { Card, CardBand } from 'basalt-ui/ui/card'
import type { ReactNode } from 'react'

/** A panel beside the table: a card titled by the feature. */
export function PanelCard(props: {
  readonly title: string
  readonly feature: string
  readonly children: ReactNode
}) {
  return (
    <Card data-testid="panel" data-panel={props.feature}>
      <CardBand title={props.title} />
      <div className="flex flex-col gap-3 px-4 pb-4">{props.children}</div>
    </Card>
  )
}
