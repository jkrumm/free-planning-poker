import { expect, test } from 'bun:test'
import { languageOf, LANGUAGES, pickLanguage } from './languages.ts'

test('the six languages ship complete', () => {
  expect(LANGUAGES.map((language) => language.code)).toEqual([
    'en',
    'de',
    'es',
    'fr',
    'zh',
    'pt-BR',
  ])
  expect(LANGUAGES.every((language) => language.complete)).toBe(true)
})

test('a tag names its language by the primary subtag', () => {
  expect(languageOf('de-AT')).toBe('de')
  expect(languageOf('zh-Hans-CN')).toBe('zh')
  expect(languageOf('pt')).toBe('pt-BR')
  expect(languageOf('pt-BR')).toBe('pt-BR')
  expect(languageOf('pt_PT')).toBe('pt-BR')
  expect(languageOf('ja')).toBeUndefined()
})

test('the stored choice wins over the browser, and an unknown browser gets English', () => {
  expect(pickLanguage({ stored: 'pt-BR', browser: ['de'] })).toBe('pt-BR')
  expect(pickLanguage({ stored: null, browser: ['ja', 'pt-BR'] })).toBe('pt-BR')
  expect(pickLanguage({ stored: null, browser: ['ja'] })).toBe('en')
})
