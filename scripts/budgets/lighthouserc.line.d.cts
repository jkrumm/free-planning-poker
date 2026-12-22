import type load from './lighthouserc.cjs'

type Assertions = Partial<typeof load.ci.assert.assertions>

declare const config: {
  ci: { assert: { assertMatrix: { matchingUrlPattern: string; assertions: Assertions }[] } }
}

export = config
