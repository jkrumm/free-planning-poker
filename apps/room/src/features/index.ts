/**
 * The room's features: one line each, `export { feature as <name> } from './<directory>/feature.tsx'`, kept in the
 * order of the directories. The shell reads every export of this module (src/shell/registry.ts) and nothing else, so
 * this line is all a feature changes outside its directory, and removing it removes the feature. How to add one:
 * apps/room/AGENTS.md.
 */
export { feature as access } from './access/feature.tsx'
export { feature as address } from './address/feature.tsx'
export { feature as errors } from './errors/feature.tsx'
export { feature as feedback } from './feedback/feature.tsx'
export { feature as home } from './home/feature.tsx'
export { feature as insights } from './insights/feature.tsx'
export { feature as language } from './language/feature.tsx'
export { feature as presence } from './presence/feature.tsx'
export { feature as round } from './round/feature.tsx'
export { feature as settings } from './settings/feature.tsx'
export { feature as summary } from './summary/feature.tsx'
export { feature as theme } from './theme/feature.tsx'
export { feature as topics } from './topics/feature.tsx'
