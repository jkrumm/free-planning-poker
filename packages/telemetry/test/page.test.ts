import { describe, expect, test } from 'bun:test'
import { browserOf, isBuild, isRoute, routeOf } from '../src/page.ts'

describe('the route pattern of a path', () => {
  test.each([
    ['/', '/'],
    ['/de', '/:lang'],
    ['/guide', '/guide'],
    ['/pt-br/guide.html', '/:lang/guide'],
    ['/docs', '/docs'],
    ['/blog/zq7-post', '/blog/:page'],
    ['/fr/glossary/zq7', '/:lang/glossary/:page'],
    ['/room', '/room'],
    ['/room/zq7-slug', '/room/:slug'],
    ['/room/zq7-slug/history', '/room/:slug'],
    ['/zq7-slug', 'other'],
    ['/guide/zq7', 'other'],
  ])('%s is %s, a value the API keeps', (path, route) => {
    expect(routeOf(path)).toBe(route)
    expect(isRoute(route)).toBe(true)
  })

  test.each([
    '/room/zq7-slug',
    '/blog/zq7-post',
    '/:lang/zq7',
    '/docs/:page/zq7',
    'zq7',
    'zq7-slug/guide',
    'zq7-slug/blog/:page',
    '/:langzq7/guide',
  ])('the API keeps no path: %s', (value) => expect(isRoute(value)).toBe(false))
})

test('a build is a short commit hash', () => {
  expect(isBuild('2a4c146')).toBe(true)
  expect([isBuild('local'), isBuild(''), isBuild('2a4c146 zq7')]).toEqual([false, false, false])
})

const UA = 'Mozilla/5.0 (X) AppleWebKit/537.36 (KHTML, like Gecko)'

test.each([
  [`${UA} Chrome/141.0 Safari/537.36`, 'chrome', 141],
  [`${UA} HeadlessChrome/141.0 Safari/537.36`, 'chrome', 141],
  [`${UA} Chrome/141.0 Safari/537.36 Edg/141.0`, 'edge', 141],
  [`${UA} Chrome/130.0 Safari/537.36 OPR/115.0`, 'opera', 115],
  [`${UA} SamsungBrowser/28.0 Chrome/130.0 Mobile Safari/537.36`, 'samsung', 28],
  [`${UA} CriOS/141.0.1 Mobile/15E148 Safari/604.1`, 'chrome', 141],
  [`${UA} Version/18.5 Mobile/15E148 Safari/604.1`, 'safari', 18],
  ['Mozilla/5.0 (X; rv:145.0) Gecko/20100101 Firefox/145.0', 'firefox', 145],
])('%s is %s %d', (userAgent, family, major) => {
  expect(browserOf(userAgent)).toEqual({ family: family as 'chrome', major })
})

test('anything else is other, with no version', () => {
  expect(browserOf('zq7-bot/1.0')).toEqual({ family: 'other' })
})
