import { type Language, activateLanguage } from '@fpp/i18n'
import { i18n } from '@lingui/core'

/** A lazy import per catalogue file, by path: what `import.meta.glob` returns, or a test's own. */
export type Catalogues = Readonly<
  Record<string, () => Promise<{ readonly messages: Record<string, unknown> }>>
>

/**
 * Activates a language on the one `i18n` instance, from the catalogues whose path ends in it. The app has one per language
 * (`src/catalogues`: every feature's file of it, one chunk), so a person downloads their language and no other; a test
 * hands over the `.po` files themselves.
 */
export const activatorOf =
  (catalogues: Catalogues) =>
  (language: Language): Promise<void> =>
    activateLanguage({
      i18n,
      language,
      loaders: (wanted) =>
        Object.entries(catalogues)
          .filter(([path]) => path.replace(/\.(po|ts)$/, '').endsWith(`/${wanted}`))
          .map(([, load]) => load),
      document,
    })

export { i18n }
