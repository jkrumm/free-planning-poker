/**
 * A memory bound for every `bun test` process, registered by the `preload` in `bunfig.toml`.
 *
 * On 2026-12-08 one `bun test` of a lead grew to a 57 GiB footprint in 26 minutes: a failing matcher on a happy-dom
 * element (`expect(el).toBeNull()`) made Bun print the whole object graph behind the element, which holds React's fibres
 * and the app's state. The print is one synchronous call, so no test timeout and no timer on the main thread can stop it.
 * The cause is fixed for elements and text upstream in basalt-ui's `installDomShims` (called by `packages/test-kit/src/dom.ts`; basalt-ui issue_6672 has the other DOM classes); this guard is the bound for the next one.
 *
 * A worker thread, whose timer still runs while the main thread is blocked, reads the process's memory every
 * `POLL_MS` and, over `FPP_TEST_MEM_LIMIT_MIB`, writes why and ends the process. The limit is per process: a parallel
 * run (`--parallel`) loads this preload in each of its workers. A process at its limit is a defect to find, not a limit to raise.
 */
import { writeSync } from 'node:fs'
import { isMainThread, Worker } from 'node:worker_threads'

/** One test process of the unit tier peaks near 1 GiB (docs/development.md, Check tiers); a leak is far past this. */
const DEFAULT_LIMIT_MIB = 2048
const POLL_MS = 100

const MIB = 1024 * 1024

if (isMainThread) {
  // Stored where the worker sees it too, so the limit is read once and the message names the figure that was applied.
  const worker = new Worker(new URL(import.meta.url), {
    workerData: { limitMib: limitFromEnvironment(process.env.FPP_TEST_MEM_LIMIT_MIB) },
  })
  worker.unref()
} else {
  const { workerData } = await import('node:worker_threads')
  const limitMib = (workerData as { limitMib: number }).limitMib
  setInterval(() => {
    // On macOS Bun's `rss` is the physical footprint, which includes what the system compressed (`ps` does not, and showed
    // little of the 57 GiB of 2026-12-08). Do not count `bun:jsc`'s `currentCommit`: it holds address space that is only
    // reserved, about 4 GiB for each WebAssembly memory, so one that loads Pagefind is over any limit.
    const usedMib = Math.round(process.memoryUsage.rss() / MIB)
    if (usedMib <= limitMib) return
    writeSync(
      2,
      `\nerror: the test process (pid ${process.pid}) uses ${usedMib} MiB, over its limit of ${limitMib} MiB (FPP_TEST_MEM_LIMIT_MIB, scripts/test-memory-guard.ts). It is stopped. A failing matcher on a DOM node, a loop or a listener that grows is the usual cause.\n`,
    )
    process.kill(process.pid, 'SIGKILL')
  }, POLL_MS)
}

function limitFromEnvironment(value: string | undefined): number {
  const limit = Number(value)
  return Number.isFinite(limit) && limit > 0 ? limit : DEFAULT_LIMIT_MIB
}
