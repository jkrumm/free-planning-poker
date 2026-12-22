/**
 * "Replacing the server" in five steps beside one picture that changes with them (basalt-ui's SiteStory: CSS scroll timelines, no
 * script; stacked on a phone and with reduced motion). Rendered at build time, never hydrated.
 */
import { SiteStory, SiteStoryStep } from 'basalt-ui/static'
import type { StoryWords } from '../../strings.story.en.ts'
import { PlayingCard } from '../guide/playing-card.tsx'
import s from './swap.module.css'

export type SwapProps = { readonly words: StoryWords['swap'] }

/** Who serves the browsers, who talks to the database and what its record says, at each step. */
type Scene = {
  readonly serves: 'old' | 'next' | null
  readonly writes: 'old' | 'next' | 'refused'
  readonly owner: 'old' | 'next' | null
  readonly count: 7 | 8
  readonly old: 'on' | 'off'
  readonly next: 'none' | 'on'
}

const SCENES: readonly Scene[] = [
  { serves: 'old', writes: 'old', owner: 'old', count: 7, old: 'on', next: 'none' },
  { serves: 'old', writes: 'old', owner: 'old', count: 7, old: 'on', next: 'on' },
  { serves: null, writes: 'old', owner: null, count: 7, old: 'on', next: 'on' },
  { serves: 'next', writes: 'next', owner: 'next', count: 8, old: 'off', next: 'on' },
  { serves: 'next', writes: 'refused', owner: 'next', count: 8, old: 'on', next: 'on' },
]

const SEATS = [10, 30, 50, 70, 90]
/** The middle of each server's box, in percent of the picture. */
const SERVER = { old: 25, next: 75 } as const
/** The votes of the open round, the reader's first. */
const VOTES = ['8', '5', '5', '3', '8']

function Picture({
  nth,
  words,
}: {
  readonly nth: number
  readonly words: StoryWords['swap']['picture']
}) {
  const scene = SCENES[nth]!
  const { serves, writes, owner } = scene
  const writer = writes === 'next' ? 'next' : 'old'
  return (
    <div className={s.picture} aria-hidden="true">
      <div className={s.browsers} data-cut={serves === null ? '' : undefined}>
        {SEATS.map((at) => (
          <i key={at} />
        ))}
      </div>
      <svg className={s.wires} viewBox="0 0 100 100" preserveAspectRatio="none">
        {SEATS.map((at) => (
          <path
            key={at}
            d={`M${at} 0C${at} 60 ${SERVER[serves ?? 'old']} 40 ${SERVER[serves ?? 'old']} 100`}
            data-wire={serves === null ? 'cut' : 'live'}
          />
        ))}
      </svg>
      <div className={s.servers}>
        <div data-server={scene.old}>
          <b>{words.old}</b>
          <span>{words.oldStates[nth]}</span>
        </div>
        <div data-server={scene.next}>
          <b>{words.next}</b>
          <span>{words.nextStates[nth]}</span>
        </div>
      </div>
      <svg className={s.wires} viewBox="0 0 100 100" preserveAspectRatio="none">
        <path
          d={`M${SERVER[writer]} 0C${SERVER[writer]} 60 50 40 50 100`}
          data-wire={writes === 'refused' ? 'refused' : 'live'}
        />
        {writes === 'refused' ? (
          <path d={`M${SERVER.next} 0C${SERVER.next} 60 50 40 50 100`} data-wire="live" />
        ) : null}
      </svg>
      <div className={s.record} data-refused={writes === 'refused' ? '' : undefined}>
        <b>{words.record}</b>
        <dl>
          <div>
            <dt>{words.owner}</dt>
            <dd>
              {owner === null ? words.nobody : owner === 'old' ? words.oldShort : words.nextShort}
            </dd>
          </div>
          <div>
            <dt>{words.count}</dt>
            <dd>{scene.count}</dd>
          </div>
          <div>
            <dt>{words.cards}</dt>
            <dd className={s.cards}>
              {VOTES.map((label, at) => (
                <PlayingCard key={at} label={label} />
              ))}
            </dd>
          </div>
        </dl>
        {writes === 'refused' ? <p>{words.refused}</p> : null}
      </div>
    </div>
  )
}

export function Swap({ words }: SwapProps) {
  return (
    <div className={s.story}>
      <SiteStory>
        {words.steps.map((step, nth) => (
          <SiteStoryStep key={step.title} title={step.title} text={step.text}>
            <Picture nth={nth} words={words.picture} />
          </SiteStoryStep>
        ))}
      </SiteStory>
    </div>
  )
}
