/**
 * The insights tile: how a seeded room of twelve topics went (insights.ts computes it at build time from rounds the
 * room's reducer played), drawn with basalt-ui's parts.
 */
import { BarList } from 'basalt-ui/cards'
import type { LandingMessages } from './catalogue.ts'
import { formatMessage } from './icu.ts'
import type { InsightFigures } from './insights.ts'

export type InsightsTileProps = {
  readonly words: LandingMessages['insights']
  readonly figures: InsightFigures
  /** "Rounds with consensus: 3 of 20", written by the page. */
  readonly agreed: string
  /** "{count, plural, one {# topic} other {# topics}}": each bar's figure with its unit. */
  readonly topics: string
  readonly locale: string
}

export function InsightsTile({ words, figures, agreed, topics, locale }: InsightsTileProps) {
  return (
    <div data-insights className="w-full">
      <BarList
        title={words.wins}
        subtitle={[agreed]}
        headingLevel={4}
        items={figures.wins.map((win) => ({ label: win.label, value: win.value }))}
        bodyRows={figures.wins.length}
        format={(count) => formatMessage(topics, { count }, locale)}
      />
    </div>
  )
}
