/**
 * `defaultPendingComponent`: shown after 300 ms of loading, and for at least 300 ms once shown, so a fast route never
 * flashes it. It sits in the entry, so it imports nothing from basalt-ui: the seed's `EmptyState` pulls the whole page
 * tier (about 80 kB gzip) into the first load (docs/v9/ENGINEERING.md, Working with basalt-ui).
 */
import { useLingui } from '@lingui/react/macro'

export function RoutePending() {
  const { t } = useLingui()
  return <output>{t`Loading this page.`}</output>
}
