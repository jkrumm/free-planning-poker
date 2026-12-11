import type { Target } from './target.ts'

/** The landing challengers (plan rows land-fpp-a, land-fpp-b), each at /lab/<variant>; records in docs/design. */
export const labVariants = ['a', 'b'] as const

export type LabVariant = (typeof labVariants)[number]

/** Their paths: on the beta build only, so no production output holds one (test/drafts.site.test.ts). */
export function labPaths(target: Target): { params: { variant: LabVariant } }[] {
  return target === 'beta' ? labVariants.map((variant) => ({ params: { variant } })) : []
}
