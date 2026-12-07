/**
 * The reveal's frame times, as the scorecard and the room's polish suite measure them (docs/v9/UX.md, The table arena,
 * the floor): the CPU slowed four times, every frame's duration recorded for 2 s from the moment the reveal is asked for.
 */
import type { Page } from '@playwright/test'

export type FrameTimes = {
  readonly median: number
  readonly worst: number
  readonly frames: number
  readonly longTasks: number
  readonly longTaskMs: number
}

/** What asks for the reveal: a new address (the arena's gallery), or a function the test exposed to the page. */
export type Trigger = { readonly hash: string } | { readonly call: string }

export async function measureFrames(page: Page, trigger: Trigger): Promise<FrameTimes> {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const measured = await page.evaluate(
    (asked) =>
      new Promise<{ deltas: number[]; long: number[] }>((done) => {
        const long: number[] = []
        const observer = new PerformanceObserver((list) =>
          list.getEntries().forEach((entry) => long.push(entry.duration)),
        )
        observer.observe({ type: 'longtask', buffered: false })
        const deltas: number[] = []
        let start = 0
        let last = 0
        const tick = (time: number) => {
          if (start === 0) {
            start = time
            last = time
            if ('hash' in asked) window.location.hash = asked.hash
            else void (window as unknown as Record<string, () => unknown>)[asked.call]!()
          } else {
            deltas.push(time - last)
            last = time
          }
          if (time - start < 2000) requestAnimationFrame(tick)
          else {
            observer.disconnect()
            done({ deltas, long })
          }
        }
        requestAnimationFrame(tick)
      }),
    trigger,
  )
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await cdp.detach()
  const sorted = measured.deltas.toSorted((a, b) => a - b)
  const median = sorted.length === 0 ? 0 : sorted[Math.floor((sorted.length - 1) / 2)]!
  return {
    median: Math.round(median * 10) / 10,
    worst: Math.round((sorted.at(-1) ?? 0) * 10) / 10,
    frames: sorted.length,
    longTasks: measured.long.length,
    longTaskMs: Math.round(measured.long.reduce((sum, duration) => sum + duration, 0)),
  }
}
