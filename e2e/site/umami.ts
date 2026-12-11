import type { Page } from '@playwright/test'

/** Stands in for Umami's script and returns every call the page makes to it, in order. */
export async function recordUmami(page: Page): Promise<unknown[][]> {
  const calls: unknown[][] = []
  await page.exposeFunction('recordTrack', (event: string, data: unknown) =>
    calls.push([event, data]),
  )
  await page.addInitScript(() => {
    const host = window as unknown as {
      umami: unknown
      recordTrack: (event: string, data: unknown) => void
    }
    host.umami = { track: (event: string, data: unknown) => host.recordTrack(event, data) }
  })
  return calls
}
