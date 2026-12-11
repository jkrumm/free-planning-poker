/**
 * The build's catalogue chunks (src/catalogues): one file per language, each taking every feature's catalogue of that
 * language. Only Vite reads their `import.meta.glob`, so the files are held here as text.
 */
import { LANGUAGE_CODES } from '@fpp/i18n'
import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { activatorOf, i18n } from '../src/i18n.ts'

const CATALOGUES = resolve(import.meta.dirname, '../src/catalogues')

test('every language has its catalogue file, which takes that language and no other', () => {
  expect(readdirSync(CATALOGUES).toSorted()).toEqual(
    LANGUAGE_CODES.map((code) => `${code}.ts`).toSorted(),
  )
  for (const code of LANGUAGE_CODES)
    expect(readFileSync(join(CATALOGUES, `${code}.ts`), 'utf8')).toContain(
      `'../../../../packages/i18n/locales/*/${code}.po', { eager: true }`,
    )
})

test('the app activates a language from its one catalogue file', async () => {
  const asked: string[] = []
  const catalogues = Object.fromEntries(
    LANGUAGE_CODES.map((code) => [
      `./catalogues/${code}.ts`,
      () => {
        asked.push(code)
        return Promise.resolve({ messages: {} })
      },
    ]),
  )
  Object.assign(globalThis, { document: globalThis.document ?? { documentElement: {} } })
  await activatorOf(catalogues)('de')
  expect(asked).toEqual(['de'])
  expect(i18n.locale).toBe('de')
})
