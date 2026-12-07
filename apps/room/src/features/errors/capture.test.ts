import { expect, test } from 'bun:test'
import { createBrowserTelemetry } from '@fpp/telemetry/browser'
import { ATTR } from '@fpp/telemetry/names'
import { readLogs } from '@fpp/telemetry/otlp'
import { captureGlobalErrors } from './capture.ts'

function page() {
  const sent: string[] = []
  const telemetry = createBrowserTelemetry({
    endpoint: '/api/otel',
    fetch: async (_url, init) => void sent.push(init.body),
    now: () => 0,
    schedule: () => {},
  })
  const target = new EventTarget()
  captureGlobalErrors(target, telemetry)
  const dispatch = (type: string, detail: object = {}) =>
    target.dispatchEvent(Object.assign(new Event(type), detail))
  const records = () => sent.flatMap((body) => readLogs(body, 0) ?? [])
  return { dispatch, records }
}

test('a rejected promise produces one record, sent when the page is hidden for good', () => {
  const { dispatch, records } = page()
  dispatch('unhandledrejection', { reason: new TypeError('x') })
  expect(records()).toEqual([])
  dispatch('pagehide')
  expect(records()).toHaveLength(1)
  expect(records()[0]?.severity).toBe('medium')
  expect(records()[0]?.attributes).toMatchObject({
    [ATTR.COMPONENT]: 'window',
    [ATTR.ACTION]: 'unhandledrejection',
    [ATTR.EXCEPTION_TYPE]: 'TypeError',
  })
})

test('an uncaught error produces one record, an event with no error none', () => {
  const { dispatch, records } = page()
  const error = new Error('x')
  dispatch('error', { error })
  dispatch('error', { error })
  dispatch('error', { error: null, message: 'Script error.' })
  dispatch('pagehide')
  expect(records().map((record) => record.attributes[ATTR.ACTION])).toEqual(['error'])
})

test('extension-only rejections and errors are not recorded', () => {
  for (const scheme of [
    'chrome-extension',
    'moz-extension',
    'safari-extension',
    'safari-web-extension',
    'webkit-masked-url',
  ]) {
    const { dispatch, records } = page()
    dispatch('unhandledrejection', { reason: { stack: `f@${scheme}://id/a.js:1:2` } })
    dispatch('error', { error: { stack: `    at f (${scheme}://id/a.js:1:2)` } })
    dispatch('error', { error: {}, filename: `${scheme}://id/a.js` })
    dispatch('pagehide')
    expect(records()).toEqual([])
  }
})

test('mixed stacks and errors without a location are recorded', () => {
  const { dispatch, records } = page()
  const extensionFrame = '    at extension (chrome-extension://id/a.js:1:2)'
  const appFrame = '    at app (https://example.com/app.js:3:4)'
  dispatch('unhandledrejection', { reason: { stack: `${extensionFrame}\n${appFrame}` } })
  dispatch('error', {
    error: { stack: `${extensionFrame}\n${appFrame}` },
    filename: 'chrome-extension://id/a.js',
  })
  dispatch('unhandledrejection', { reason: 'no stack' })
  dispatch('error', { error: {}, filename: 'https://example.com/app.js' })
  dispatch('pagehide')
  expect(records().map((record) => record.attributes[ATTR.ACTION])).toEqual([
    'unhandledrejection',
    'error',
    'unhandledrejection',
    'error',
  ])
})

test('unusual or unclassifiable app frames and app filenames are recorded', () => {
  const { dispatch, records } = page()
  const extensionFrame = '    at extension (chrome-extension://id/a.js:1:2)'
  dispatch('unhandledrejection', {
    reason: { stack: `${extensionFrame}\n    at app (https://example.com/app(main).js:3:4)` },
  })
  dispatch('unhandledrejection', { reason: { stack: `${extensionFrame}\n    at app (native)` } })
  dispatch('unhandledrejection', {
    reason: { stack: `${extensionFrame}\nsome method@https://example.com/app.js:3:4` },
  })
  dispatch('unhandledrejection', { reason: { stack: `${extensionFrame}\nunknown frame` } })
  dispatch('error', {
    error: { stack: extensionFrame },
    filename: 'https://example.com/app.js',
  })
  dispatch('pagehide')
  expect(records()).toHaveLength(5)
})
