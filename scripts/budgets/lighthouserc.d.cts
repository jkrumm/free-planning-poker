type Audit = 'largest-contentful-paint' | 'cumulative-layout-shift' | 'total-blocking-time'

declare const config: {
  ci: { assert: { assertions: Record<Audit, [string, { maxNumericValue: number }]> } }
}

export = config
