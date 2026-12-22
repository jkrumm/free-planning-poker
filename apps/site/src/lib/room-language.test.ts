import { expect, test } from 'bun:test'
import { prefsWithLanguage } from './room-language.ts'

const write = (stored: string | null, v1Sound: string | null = null): unknown => {
  const next = prefsWithLanguage({ stored, language: 'de', v1Sound })
  return next === undefined ? undefined : JSON.parse(next)
}

test('a device with no preferences gets the language and nothing it did not choose', () => {
  expect(write(null)).toEqual({ v: 5, language: 'de' })
})

test('v1 sound switched off stays off, because the room no longer adopts it once preferences exist', () => {
  expect(write(null, 'false')).toEqual({ v: 5, language: 'de', sound: false })
})

test('preferences without a language keep their version and every other choice', () => {
  expect(write('{"v":4,"sound":false,"calm":true,"language":null}', 'false')).toEqual({
    v: 4,
    sound: false,
    calm: true,
    language: 'de',
  })
})

test('a stored language, and a value this page cannot read, stay as they are', () => {
  expect(write('{"v":5,"language":"en"}')).toBeUndefined()
  expect(write('{not json')).toBeUndefined()
  expect(write('[]')).toBeUndefined()
  expect(write('{"language":null}')).toBeUndefined()
})
