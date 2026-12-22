import { expect, test } from 'bun:test'
import { createBrowserTelemetry } from '@fpp/telemetry/reporter'
import { ATTR, SERVICE } from '@fpp/telemetry/names'
import { readLogs } from '@fpp/telemetry/otlp'
import { captureGlobalErrors } from './capture.ts'

function page() {
  const sent: string[] = []
  const telemetry = createBrowserTelemetry({
    endpoint: '/api/otel',
    service: SERVICE.room,
    build: undefined,
    route: () => '/room/:slug',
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

const EXTENSION_FRAME = '    at h (chrome-extension://abcdefgh/executors/200.js:1:761)'
const APP_FRAME = '    at send (https://example.com/assets/index.js:2:10)'
const stackOf = (...lines: string[]) => ({ stack: lines.join('\n') })

test("an extension's rejection or error is not recorded, in any engine's stack format", () => {
  const { dispatch, records } = page()
  const stacks = [
    // V8 repeats the message, which may name a URL of ours, and adds frames with no script.
    stackOf('TypeError: https://example.com/', EXTENSION_FRAME, '    at Array.map (<anonymous>)'),
    stackOf('f@moz-extension://id/a.js:1:2', ''),
    stackOf('@safari-extension://id/a.js:1:2'),
    stackOf('safari-web-extension://id/a.js:1:2'),
    stackOf('@webkit-masked-url://hidden/:1:2', '[native code]'),
  ]
  for (const reason of stacks) dispatch('unhandledrejection', { reason })
  dispatch('error', { error: stacks[0] })
  dispatch('error', { error: 'thrown text', filename: 'chrome-extension://id/a.js' })
  dispatch('pagehide')
  expect(records()).toEqual([])
})

test('a failure with a frame of the app, or with no location, is recorded', () => {
  const { dispatch, records } = page()
  const reasons = [
    stackOf('TypeError: boom', EXTENSION_FRAME, APP_FRAME),
    stackOf('f@moz-extension://id/a.js:1:2', 'https://example.com/assets/index(1).js:3:4'),
    stackOf('Error: chrome-extension://id/a.js did not answer'),
    'rejected with a string',
    undefined,
  ]
  for (const reason of reasons) dispatch('unhandledrejection', { reason })
  dispatch('error', { error: 'thrown text', filename: 'https://example.com/assets/index.js' })
  dispatch('pagehide')
  expect(records()).toHaveLength(reasons.length + 1)
})
