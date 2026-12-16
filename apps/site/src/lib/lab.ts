import type { Target } from './target.ts'

/**
 * The challengers (plan rows land-fpp-a, land-fpp-b, and the design session's /lab/hand and /lab/docs, the documentation
 * index grouped), each at /lab/<variant>; records in docs/design.
 */
export const labVariants = ['a', 'b', 'hand', 'docs'] as const

export type LabVariant = (typeof labVariants)[number]

/** The challengers that are landing pages and so carry the landing's islands; /lab/docs ships no script. */
export const labLandings = ['a', 'b', 'hand'] as const satisfies readonly LabVariant[]

/** Their paths: on the beta build only, so no production output holds one (test/drafts.site.test.ts). */
export function labPaths(target: Target): { params: { variant: LabVariant } }[] {
  return target === 'beta' ? labVariants.map((variant) => ({ params: { variant } })) : []
}
