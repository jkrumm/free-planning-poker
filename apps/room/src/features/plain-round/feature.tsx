import { defineFeature } from '../../shell/feature.ts'
import { PlainRound } from './round.tsx'

/** The plain room's round controls under the table; v9-room-round deletes this directory and its line. */
export const feature = defineFeature({
  id: 'plain-round',
  dock: { order: 10, Dock: PlainRound },
})
