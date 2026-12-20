import type { Target } from './target.ts'

/** The three first screens of the 2026-12-20 design sitting, each at /lab/<variant>; records in docs/design/lab-<variant>.md. */
export const labVariants = ['calm', 'mix', 'play'] as const

export type LabVariant = (typeof labVariants)[number]

/** The slots that are landing pages and so carry the landing's islands. */
export const labLandings = ['calm', 'mix', 'play'] as const satisfies readonly LabVariant[]

/** Their paths: on the beta build only, so no production output holds one (test/drafts.site.test.ts). */
export function labPaths(target: Target): { params: { variant: LabVariant } }[] {
  return target === 'beta' ? labVariants.map((variant) => ({ params: { variant } })) : []
}
