/**
 * Chapter 2: the round in five steps, the text scrolling beside one table that changes with it (basalt-ui's SiteStory: CSS
 * scroll timelines, no script; stacked without them and under reduced motion). Rendered at build time, never hydrated. A wide
 * page shows the room's table, a phone the same cards in one row, since the table's names are too small to read there.
 */
import type { ReactNode } from 'react'
import { SiteStory, SiteStoryStep } from 'basalt-ui/static'
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { TableMessages } from '@fpp/table/contract'
import type { GuideStep } from '../../lib/guide-chapters.ts'
import type { GuideWords } from '../../strings.guide.en.ts'
import { Stage } from '../landing/stage.tsx'
import { PlayingCard } from './playing-card.tsx'
import s from './round.module.css'

export type RoundProps = {
  readonly steps: readonly GuideStep[]
  readonly frames: readonly ScriptFrame[]
  readonly messages: TableMessages
  readonly words: GuideWords['round']
  /** The story's title, which lies on the felt before anybody has voted. */
  readonly topic: string
  /** The cards of the row a phone shows at each step, low to high: a label, `null` a card face down; none before the vote. */
  readonly rows: readonly (readonly (string | null)[])[]
}

const Story = ({ title }: { readonly title: string }) => <span className={s.topic}>{title}</span>

/** The step whose two ends explain: the third picture again, with what they say under it. */
const EXPLAINS = 3

/** The text of a step is the page's own Markdown, rendered at build time. */
const Text = ({ html }: { readonly html: string }): ReactNode => (
  <span dangerouslySetInnerHTML={{ __html: html.replace(/^<p>|<\/p>$/g, '') }} />
)

export function Round({ steps, frames, messages, words, topic, rows }: RoundProps) {
  return (
    <div className={s.story}>
      <SiteStory>
        {steps.flatMap((step, nth) => (
          <SiteStoryStep key={step.id} title={step.title} text={<Text html={step.html} />}>
            <div className={s.stage} data-step={nth + 1}>
              <div className={s.table}>
                <Stage
                  frame={frames[nth]!}
                  size="story"
                  part="felt"
                  docked
                  center={nth === 0 ? <Story title={topic} /> : undefined}
                  messages={messages}
                />
              </div>
              <div className={s.row} aria-hidden="true">
                {rows[nth]!.length === 0 ? <Story title={topic} /> : null}
                {rows[nth]!.map((label, at) => (
                  <PlayingCard key={at} label={label} />
                ))}
              </div>
              {nth === EXPLAINS ? (
                <div className={s.quotes}>
                  {words.quotes.map((quote) => (
                    <figure key={quote.name}>
                      <PlayingCard label={quote.card} />
                      <blockquote>{quote.text}</blockquote>
                      <figcaption>{quote.name}</figcaption>
                    </figure>
                  ))}
                </div>
              ) : null}
            </div>
          </SiteStoryStep>
        ))}
      </SiteStory>
    </div>
  )
}
