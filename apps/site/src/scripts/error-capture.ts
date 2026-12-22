// Script errors on the site, the playable demo included, reported as fpp-site. Only the two listeners are on the
// page: the reporter is loaded by the first failure, so a page that works downloads none of it.
import type * as Reporter from './error-report.ts'

let reporter: Promise<typeof Reporter> | undefined

function report(event: Event): void {
  reporter ??= import('./error-report.ts')
  // A reporter that does not load is dropped: its rejection would be reported by loading it.
  reporter.then((loaded) => loaded.report(event)).catch(() => {})
}

/** Once per page, however often it is called: a listener is added only once. */
export function captureErrors(): void {
  window.addEventListener('error', report)
  window.addEventListener('unhandledrejection', report)
}
