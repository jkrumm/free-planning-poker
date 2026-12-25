import { setupI18n } from '@lingui/core'
import { expect, test } from 'bun:test'
import { activateLanguage } from './activate.ts'
import type { Language } from './languages.ts'

test('of two quick switches the last one wins, and the superseded call still resolves', async () => {
  const i18n = setupI18n()
  const page = { documentElement: { lang: 'en' } }
  const catalogues = new Map(
    (['de', 'fr'] as const).map((language) => [
      language,
      Promise.withResolvers<{ messages: Record<string, unknown> }>(),
    ]),
  )
  const activate = (language: Language) =>
    activateLanguage({
      i18n,
      language,
      loaders: () => [() => catalogues.get(language as 'de' | 'fr')!.promise],
      document: page,
    })
  const first = activate('de')
  const second = activate('fr')
  catalogues.get('fr')!.resolve({ messages: {} })
  await second
  catalogues.get('de')!.resolve({ messages: {} })
  await first
  expect(i18n.locale).toBe('fr')
  expect(page.documentElement.lang).toBe('fr')
})
