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
