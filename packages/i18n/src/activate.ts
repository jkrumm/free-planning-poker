import type { I18n } from '@lingui/core'
import type { Language } from './languages.ts'

/**
 * How a language's messages are fetched: lazy imports by path, which the bundler turns into chunks of their own (the room
 * app: one per language, `apps/room/src/catalogues`), so a person downloads the language they read and nothing else.
 */
export type CatalogueLoaders = Readonly<
  Record<string, () => Promise<{ readonly messages: Record<string, unknown> }>>
>

/** The switch asked for last on an instance: one that answers after a newer one was asked for changes nothing. */
const latest = new WeakMap<I18n, symbol>()

/**
 * Loads every catalogue of `language` and makes it the active one; the page's `lang` follows. Of two quick switches
 * the last one wins, and the superseded call resolves, whether or not its own catalogues arrived.
 */
export async function activateLanguage(input: {
  readonly i18n: I18n
  readonly language: Language
  readonly loaders: (language: Language) => readonly (() => ReturnType<CatalogueLoaders[string]>)[]
  readonly document?: { readonly documentElement: { lang: string } }
}): Promise<void> {
  const turn = Symbol(input.language)
  latest.set(input.i18n, turn)
  const loading = Promise.all(input.loaders(input.language).map((load) => load()))
  const loaded = await loading.catch((error: unknown) => {
    if (latest.get(input.i18n) === turn) throw error
    return null
  })
  if (loaded === null || latest.get(input.i18n) !== turn) return
  const messages = Object.assign({}, ...loaded.map((catalogue) => catalogue.messages))
  input.i18n.load(input.language, messages)
  input.i18n.activate(input.language)
  if (input.document !== undefined) input.document.documentElement.lang = input.language
}
