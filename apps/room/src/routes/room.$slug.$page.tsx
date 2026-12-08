import { createFileRoute, notFound } from '@tanstack/react-router'
import { useDrawn } from '../shell/drawn.tsx'

/** The registry, loaded with the room and never with the entry (scripts/budget.ts). */
const registry = () => import('../shell/registry.ts')

/** `/room/<slug>/<page>`: the page a feature registered under that path, in the room's frame; any other is not found. */
export const Route = createFileRoute('/room/$slug/$page')({
  beforeLoad: async ({ params, context }) => {
    const features = context.features ?? (await registry()).FEATURES
    const Page = features.find((feature) => feature.route?.path === params.page)?.route?.Page
    if (Page === undefined) throw notFound()
    return { Page }
  },
  component: FeaturePage,
})

function FeaturePage() {
  const { Page } = Route.useRouteContext()
  useDrawn()
  return <Page />
}
