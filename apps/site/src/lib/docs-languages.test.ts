import { describe, expect, test } from 'bun:test'
import type { LandingLocale } from '../data/landing-languages.ts'
import { documentationLanguages, withDocumentationLanguages } from './docs-languages.ts'
import { type PageIndex, withPublished } from './translations.ts'

const page = (locales: LandingLocale[]): PageIndex =>
  new Map([['/docs/languages', new Map(locales.map((locale) => [locale, { draft: false }]))]])
const all = page(['en', 'de', 'es', 'zh', 'pt-br'])
const questions = [{ question: 'Translated?', answer: documentationLanguages }]
const answer = (publish: string | undefined, target: 'beta' | 'production', index = all) =>
  withDocumentationLanguages(questions, target, index, withPublished(publish))[0]?.answer

describe('the answer to whether the documentation is translated', () => {
  test('says English only while every translated language is a draft', () => {
    expect(answer(undefined, 'production')).toBe('No. The documentation is in English.')
  })

  test('names the published languages that have the page', () => {
    expect(answer('de', 'production')).toBe('Yes. The documentation is also in German.')
    expect(answer('de,es,fr,zh,pt-br', 'production')).toBe(
      'Yes. The documentation is also in German, Spanish, Simplified Chinese and Brazilian Portuguese.',
    )
  })

  test('names every language the beta build holds, drafts included', () => {
    expect(answer(undefined, 'beta', page(['en', 'zh']))).toBe(
      'Yes. The documentation is also in Simplified Chinese.',
    )
  })

  test('leaves every other answer as written', () => {
    const own = [{ question: 'Why?', answer: 'Because.' }]
    expect(withDocumentationLanguages(own, 'production', all)).toEqual(own)
  })
})
