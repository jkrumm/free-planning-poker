import { describe, expect, test } from 'bun:test'
import { BETA_HOST, bypassPatterns, routePatterns, siteDeployment, ZONE } from './edge-routes.ts'

/** The routes the stack declares for a stage: alchemy.run.ts takes its patterns from these two functions. */
const declared = (stage: string, apexRoutes?: string): string[] => {
  const { host } = siteDeployment(stage, apexRoutes)
  return host === null ? [] : routePatterns(host)
}

const onApex = (patterns: string[]) => patterns.filter((pattern) => pattern.startsWith(`${ZONE}/`))

test('the room, its assets and the API stay past the Worker', () => {
  expect(bypassPatterns('next.free-planning-poker.com')).toEqual([
    'next.free-planning-poker.com/room*',
    'next.free-planning-poker.com/_room/*',
    'next.free-planning-poker.com/api/*',
  ])
})

describe('the production site', () => {
  test('without the switch no stage declares a route on the apex', () => {
    for (const apexRoutes of [undefined, '', 'off', 'ON', 'true']) {
      for (const stage of ['prod', 'apex', 'pr-7']) {
        expect(onApex(declared(stage, apexRoutes))).toEqual([])
      }
    }
  })

  test('with the switch the stack declares exactly the four', () => {
    expect(['prod', 'apex', 'pr-7'].flatMap((stage) => onApex(declared(stage, 'on')))).toEqual([
      'free-planning-poker.com/room*',
      'free-planning-poker.com/_room/*',
      'free-planning-poker.com/api/*',
      'free-planning-poker.com/*',
    ])
  })

  test('is its own Worker with the production build and no workers.dev address', () => {
    expect(siteDeployment('apex', undefined)).toMatchObject({
      worker: 'fpp-site',
      directory: 'apps/site/dist/production',
      preview: false,
    })
  })

  test('loses its routes when the switch goes, while the beta host keeps its own', () => {
    expect(siteDeployment('apex', 'on').retainRoutes).toBe(false)
    expect(siteDeployment('prod', undefined)).toMatchObject({
      worker: 'fpp-site-beta',
      host: BETA_HOST,
      retainRoutes: true,
    })
  })
})
