/**
 * One session of the simulator on a clock: a lane per person with the times their connection stood, their votes and what the
 * network did to them, a line at every reveal, a band where the server was replaced, and the step a rule broke at. Drawn at build time
 * for the opening session and in the island for the reader's.
 */
import type { CSSProperties } from 'react'
import { Swatch, type SwatchColor } from 'basalt-ui/ui/status'
import type { StoryWords } from '../../strings.story.en.ts'
import { clockOf, countsOf, type Mark, type Session } from './session.ts'
import { filled } from './words.ts'
import s from './session-chart.module.css'

export type SessionChartProps = {
  readonly session: Session
  readonly words: StoryWords['simulator']
  /** Sweep the drawing in from its start: a session the reader has just run. */
  readonly fresh: boolean
}

type Vars = CSSProperties & Record<`--${string}`, string>

const TICK_MS = 30_000
const COLOR: Record<Mark['kind'], SwatchColor> = {
  voted: 'var(--basalt-brand)',
  lost: 'var(--basalt-warn)',
  doubled: 'var(--basalt-ink-muted)',
  cut: 'var(--basalt-bad)',
}

export function SessionChart({ session, words, fresh }: SessionChartProps) {
  const { lanes, reveals, swaps, failure, length } = session
  const part = (ms: number) => Math.round((ms / length) * 10_000) / 100
  const at = (ms: number) => `${part(ms)}%`
  const ticks = Array.from({ length: Math.floor(length / TICK_MS) + 1 }, (_, nth) => nth * TICK_MS)
  const counts = countsOf(session)
  const said = filled(words.drawing, {
    seed: String(session.seed),
    people: lanes.length,
    votes: counts.voted,
    reveals: reveals.length,
    lost: counts.lost,
    doubled: counts.doubled,
    cut: counts.cut,
    swaps: swaps.length === 0 ? words.times[0] : words.times[1],
  })

  return (
    <figure className={s.chart}>
      <p className={s.caption}>{words.caption}</p>
      <div
        key={`${session.seed}-${session.hash}`}
        className={s.drawing}
        data-fresh={fresh ? '' : undefined}
        aria-hidden="true"
      >
        <ol className={s.lanes}>
          {lanes.map((lane) => (
            <li key={lane.seat}>
              <span>{lane.name}</span>
              <div className={s.track}>
                {lane.spans.map(([from, to]) => (
                  <i
                    key={from}
                    className={s.span}
                    style={{ '--at': at(from), '--long': at(to - from) } as Vars}
                  />
                ))}
                {lane.marks.map((mark, nth) => (
                  <i key={nth} className={s[mark.kind]} style={{ '--at': at(mark.at) } as Vars}>
                    <Swatch color={COLOR[mark.kind]} className="size-full" />
                  </i>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <div className={s.over}>
          {reveals.map((ms) => (
            <i key={ms} className={s.reveal} style={{ '--at': at(ms) } as Vars} />
          ))}
          {swaps.map((ms) => (
            <span
              key={ms}
              className={s.swap}
              style={{ '--at': at(ms) } as Vars}
              data-late={part(ms) > 60 ? '' : undefined}
            >
              <b>{words.swap}</b>
            </span>
          ))}
          {failure === null ? null : (
            <span
              className={s.broken}
              style={{ '--at': at(failure.at) } as Vars}
              data-late={part(failure.at) > 60 ? '' : undefined}
            >
              <Swatch color="var(--basalt-bad)" className="size-full" />
              <b>{words.broken}</b>
            </span>
          )}
        </div>
        <ol className={s.clock}>
          {ticks.map((ms, nth) => (
            <li
              key={ms}
              style={{ '--at': at(ms) } as Vars}
              data-odd={nth % 2 === 1 ? '' : undefined}
            >
              {clockOf(ms)}
            </li>
          ))}
        </ol>
      </div>
      <figcaption>
        <span className={s.unseen}>{said}</span>
        <ul className={s.legend}>
          {(['voted', 'lost', 'doubled', 'cut'] as const).map((kind) => (
            <li key={kind}>
              <i className={s[kind]}>
                <Swatch color={COLOR[kind]} className="size-full" />
              </i>
              {words.legend[kind]}
            </li>
          ))}
          <li>
            <i className={s.reveal} aria-hidden="true" />
            {words.legend.reveal}
          </li>
        </ul>
      </figcaption>
    </figure>
  )
}
