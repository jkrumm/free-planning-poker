/**
 * `defaultErrorComponent`: the crash copy with a retry. The room has no accounts, so the seed's 401 and 403 branches
 * are gone. Lazy in `router.ts`: its basalt-ui page parts stay out of the entry.
 */
import { useLingui } from '@lingui/react/macro'
import { useRouter } from '@tanstack/react-router'
import { EmptyState, Page, PageBar } from 'basalt-ui/page'

export function RouteError({ reset }: { readonly reset: () => void }) {
  const { t } = useLingui()
  // `reset` alone re-renders the boundary over the same failed match; invalidating first re-runs the loader.
  const router = useRouter()
  const retry = async () => {
    await router.invalidate()
    reset()
  }
  return (
    <Page>
      <PageBar title={t`Something went wrong`} />
      <EmptyState
        cause={t`Something went wrong loading this page. Try again.`}
        action={{ label: t`Try again`, onClick: retry }}
      />
    </Page>
  )
}
