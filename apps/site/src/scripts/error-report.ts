import { SERVICE } from '@fpp/telemetry/names'
import { routeOf } from '@fpp/telemetry/page'
import { createBrowserTelemetry, reportGlobal } from '@fpp/telemetry/reporter'

const telemetry = createBrowserTelemetry({
  endpoint: `${window.location.origin}/api/otel`,
  automated: navigator.webdriver,
  service: SERVICE.site,
  // The commit the site was built from (astro.config.ts); none in a local build.
  build: import.meta.env.PUBLIC_FPP_BUILD,
  route: () => routeOf(window.location.pathname),
  fetch: (url, init) => window.fetch(url, init),
  now: Date.now,
  schedule: (run, ms) => void window.setTimeout(run, ms),
})
window.addEventListener('pagehide', () => telemetry.flush())

export const report = (event: Event): void => reportGlobal(event, telemetry)
