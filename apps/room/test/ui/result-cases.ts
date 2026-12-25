/**
 * The matrix of the result view (row v9-room-result-responsive): sizes, scenarios and which pairs keep a baseline.
 * Data only; `result.ui.ts` runs it and `cases.test.ts` holds its baselines.
 */
import type { Theme } from './cases.ts'

export const SIZES = [
  { id: '360x640', width: 360, height: 640 },
  { id: '390x844', width: 390, height: 844 },
  { id: '768x1024', width: 768, height: 1024 },
  { id: '1024x768', width: 1024, height: 768 },
  { id: '1180x820', width: 1180, height: 820 },
  { id: '1280x800', width: 1280, height: 800 },
] as const
export type Size = (typeof SIZES)[number]

/** One card voted by two dozen (a long list of names), a split of four, and a decided round. */
export const SCENARIOS = [
  '2-split-reveal',
  '9-split-reveal',
  '30-unanimous-reveal',
  '30-split-reveal',
  '9-settled',
] as const
export type Scenario = (typeof SCENARIOS)[number]

/** The scenarios every size is checked in (light, no baseline); `ui-shots` writes every pair in both themes to read. */
export const CHECKED: readonly Scenario[] = ['9-split-reveal', '30-unanimous-reveal']

/** The cases that keep a baseline. */
export const SHOTS: readonly (readonly [Scenario, Size['id'], Theme])[] = [
  ['9-split-reveal', '360x640', 'light'],
  ['9-split-reveal', '390x844', 'dark'],
  ['9-split-reveal', '768x1024', 'light'],
  ['9-split-reveal', '1024x768', 'light'],
  ['9-split-reveal', '1180x820', 'dark'],
  ['9-split-reveal', '1280x800', 'light'],
  ['30-unanimous-reveal', '360x640', 'light'],
  ['30-unanimous-reveal', '1280x800', 'light'],
  ['30-split-reveal', '390x844', 'light'],
  ['30-split-reveal', '1280x800', 'dark'],
  ['9-settled', '390x844', 'light'],
  ['2-split-reveal', '768x1024', 'light'],
]
export const shotOf = (scenario: Scenario, size: Size, theme: Theme) =>
  SHOTS.some(([one, id, shade]) => one === scenario && id === size.id && shade === theme)

/** The name of a case and of its baseline. */
export const resultName = (scenario: Scenario, size: Size['id'], theme: Theme) =>
  `result--${scenario}--${size}--${theme}`

/** What `result.ui.ts` runs in a mode: a screenshot, and in a comparison the checked light cases too. */
export const runsResult = (scenario: Scenario, size: Size, theme: Theme, shots: boolean) =>
  shots || shotOf(scenario, size, theme) || (CHECKED.includes(scenario) && theme === 'light')

/** The names `result.ui.ts` runs in a mode, for room.ui.ts to accept a STATES pattern they hold. */
export const resultNames = (shots: boolean): string[] =>
  SIZES.flatMap((size) =>
    SCENARIOS.flatMap((scenario) =>
      (['light', 'dark'] as const)
        .filter((theme) => runsResult(scenario, size, theme, shots))
        .map((theme) => resultName(scenario, size.id, theme)),
    ),
  )
