/**
 * "Break it yourself": the repository's simulator under a number, two buttons and a switch. The HTML holds the opening session,
 * played at build time. The first click makes the worker (simulator.worker.ts), which carries the room's server and rules;
 * reaching for the island loads only its controls.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { Swatch } from 'basalt-ui/ui/status'
import { Switch } from 'basalt-ui/ui/switch'
import type { StoryWords } from '../../strings.story.en.ts'
import { SessionChart } from './session-chart.tsx'
import { countsOf, LAST_SEED, parseSeed, type Session, type Verdict } from './session.ts'
import type { Answer, Ask } from './simulator.worker.ts'
import { filled } from './words.ts'
import s from './simulator.module.css'

export type SimulatorProps = { readonly opening: Session; readonly words: StoryWords['simulator'] }

const HUNDRED = 100

type Batch = {
  readonly id: number
  readonly from: number
  readonly bug: boolean
  readonly verdicts: readonly Verdict[]
  readonly startedAt: number
  /** Milliseconds the whole hundred took, once it has. */
  readonly took: number | null
}

export function Simulator({ opening, words }: SimulatorProps) {
  const field = useId()
  const [session, setSession] = useState(opening)
  const [text, setText] = useState(String(opening.seed))
  const [bug, setBug] = useState(false)
  const [fresh, setFresh] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [batch, setBatch] = useState<Batch | null>(null)
  const [focused, setFocused] = useState(0)
  const worker = useRef<Worker | null>(null)
  const asked = useRef(0)

  useEffect(() => () => worker.current?.terminate(), [])

  function answered({ data }: MessageEvent<Answer>) {
    if (data.kind === 'one') {
      if (data.id !== asked.current) return
      setSession(data.session)
      setFresh(true)
      setBusy(false)
      return
    }
    setBatch((now) => {
      if (now === null || now.id !== data.id) return now
      const verdicts = [...now.verdicts, data.verdict]
      const took = verdicts.length === HUNDRED ? performance.now() - now.startedAt : null
      return { ...now, verdicts, took }
    })
  }

  function ask(order: Ask) {
    if (worker.current === null) {
      const made = new Worker(new URL('./simulator.worker.ts', import.meta.url), { type: 'module' })
      made.addEventListener('message', answered)
      made.addEventListener('error', () => {
        made.terminate()
        worker.current = null
        setBusy(false)
        setBatch(null)
        setFailed(true)
      })
      worker.current = made
    }
    setFailed(false)
    worker.current.postMessage(order, [])
  }

  function play(seed: number, withBug: boolean) {
    asked.current += 1
    setText(String(seed))
    setBusy(true)
    ask({ kind: 'one', id: asked.current, seed, bug: withBug })
  }

  function playHundred(withBug: boolean, first = parseSeed(text) ?? session.seed) {
    const from = Math.min(first, LAST_SEED - HUNDRED + 1)
    const id = (batch?.id ?? 0) + 1
    setFocused(0)
    setBatch({ id, from, bug: withBug, verdicts: [], startedAt: performance.now(), took: null })
    ask({ kind: 'many', id, from, count: HUNDRED, bug: withBug })
  }

  function switchBug(on: boolean) {
    setBug(on)
    play(parseSeed(text) ?? session.seed, on)
    if (batch !== null) playHundred(on, batch.from)
  }

  /** The grid is one stop of the tab key; the arrows move inside it. */
  function move(event: KeyboardEvent<HTMLButtonElement>) {
    const grid = event.currentTarget.parentElement
    if (grid === null) return
    const row = getComputedStyle(grid).gridTemplateColumns.split(' ').length
    const steps: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: row,
      ArrowUp: -row,
    }
    const by = steps[event.key]
    if (by === undefined) return
    event.preventDefault()
    const to = Math.max(0, Math.min(HUNDRED - 1, focused + by))
    setFocused(to)
    grid.querySelectorAll<HTMLElement>('button')[to]?.focus()
  }

  const seed = parseSeed(text)
  const checked = `${filled(words.steps, { steps: session.steps })}, ${filled(words.hash, { hash: session.hash })}`
  const command = `bun run sim --seed ${session.seed}${session.bug ? ' --fault vote-any-round' : ''}`
  const counts = countsOf(session)
  const { failure } = session
  const broken = batch?.verdicts.filter((one) => !one.ok).length ?? 0
  const done = batch !== null && batch.took !== null
  const first = batch?.from ?? null

  return (
    <div className={s.simulator} data-simulator={failure === null ? 'held' : 'broken'}>
      <form
        className={s.controls}
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (seed !== null) play(seed, bug)
        }}
      >
        <div className={s.number}>
          <label htmlFor={field}>{words.number}</label>
          <Input
            id={field}
            className="w-32"
            inputMode="numeric"
            autoComplete="off"
            value={text}
            aria-invalid={seed === null}
            aria-describedby={seed === null ? `${field}-says` : undefined}
            onValueChange={(value) => setText(value)}
          />
        </div>
        <Button type="submit" variant="primary" disabled={seed === null}>
          {words.run}
        </Button>
        <Button
          variant="secondary"
          onClick={() => play(Math.min((seed ?? session.seed) + 1, LAST_SEED), bug)}
        >
          {words.next}
        </Button>
        <label className={s.bug}>
          <Switch checked={bug} onCheckedChange={switchBug} />
          {words.bug}
        </label>
      </form>
      {seed === null ? (
        <p id={`${field}-says`} className={s.problem}>
          {words.invalid}
        </p>
      ) : null}
      {failed ? (
        <p className={s.problem} role="alert">
          {words.failed}
        </p>
      ) : null}

      <SessionChart session={session} words={words} fresh={fresh} />

      <div className={s.verdict} aria-live="polite" aria-busy={busy}>
        <p>
          <b>{failure === null ? words.held : filled(words.brokenTitle, { step: failure.step })}</b>
          <span>
            {failure === null
              ? filled(words.heldText, {
                  votes: counts.voted,
                  reveals: session.reveals.length,
                  lost: counts.lost,
                  doubled: counts.doubled,
                })
              : words.brokenText}
          </span>
          {failure === null ? null : <code>{failure.message}</code>}
        </p>
        <p>
          <span>{checked}</span>
          <span>{words.command}</span>
          <code>{command}</code>
        </p>
      </div>

      <div className={s.hundred}>
        <div className={s.batch}>
          <Button variant="secondary" onClick={() => playHundred(bug)}>
            {words.hundred}
          </Button>
          <p aria-live="polite">
            <b>
              {done
                ? filled(broken === 0 ? words.gridHeld : words.gridBroken, {
                    count: broken === 0 ? HUNDRED : broken,
                  })
                : first === null
                  ? words.gridIdle
                  : filled(words.grid, { from: String(first), to: String(first + HUNDRED - 1) })}
            </b>
            {batch === null || batch.took === null ? null : (
              <span>
                {filled(words.gridSteps, {
                  steps: batch.verdicts.reduce((sum, one) => sum + one.steps, 0),
                  seconds: Math.max(0.1, Math.round(batch.took / 100) / 10),
                })}
              </span>
            )}
          </p>
        </div>
        <fieldset className={s.grid}>
          <legend>
            {first === null
              ? words.gridIdle
              : filled(words.grid, { from: String(first), to: String(first + HUNDRED - 1) })}
          </legend>
          {Array.from({ length: HUNDRED }, (_, nth) => {
            const verdict = batch?.verdicts[nth]
            const state = verdict === undefined ? 'idle' : verdict.ok ? 'ok' : 'broken'
            const number = String((first ?? opening.seed) + nth)
            return (
              <button
                key={nth}
                type="button"
                className={s.cell}
                data-state={state}
                data-shown={verdict !== undefined && verdict.seed === session.seed ? '' : undefined}
                tabIndex={nth === focused ? 0 : -1}
                aria-label={filled(words.cell[state], { seed: number })}
                aria-disabled={verdict === undefined}
                onFocus={() => setFocused(nth)}
                onKeyDown={move}
                onClick={() => {
                  if (verdict !== undefined) play(verdict.seed, batch?.bug ?? bug)
                }}
              >
                {verdict === undefined ? null : (
                  <Swatch
                    color={verdict.ok ? 'var(--basalt-good)' : 'var(--basalt-bad)'}
                    className="size-full"
                  />
                )}
              </button>
            )
          })}
        </fieldset>
      </div>
    </div>
  )
}
