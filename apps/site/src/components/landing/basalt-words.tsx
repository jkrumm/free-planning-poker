/**
 * basalt-ui's own words in the language of the page (a column's "Resize" handle, a chart's role), for the islands:
 * the pack of that one language. The build loads it before it renders a page (page.astro); in the browser an island
 * suspends until it is there, so React keeps the server's HTML and hydrates it with the same words. No top-level
 * await: it splits the islands' stylesheet, and a split part under 4 kB lands in the page's HTML. English is
 * basalt-ui's default and loads nothing.
 */
import { use, type ReactNode } from 'react'
import { IntlScope, type BasaltMessages } from 'basalt-ui'

const PACKS: Readonly<Record<string, () => Promise<BasaltMessages>>> = {
  de: () => import('basalt-ui/messages/de').then((pack) => pack.de),
  es: () => import('basalt-ui/messages/es').then((pack) => pack.es),
  fr: () => import('basalt-ui/messages/fr').then((pack) => pack.fr),
  pt: () => import('basalt-ui/messages/pt-br').then((pack) => pack.ptBR),
  zh: () => import('basalt-ui/messages/zh-hans').then((pack) => pack.zhHans),
}

const loaded = new Map<string, BasaltMessages>()
const loading = new Map<string, Promise<void>>()

export function loadBasaltWords(locale: string): Promise<void> {
  const language = locale.split('-')[0]!
  let load = loading.get(language)
  if (load === undefined) {
    const pack = PACKS[language]?.() ?? Promise.resolve(undefined)
    // A pack that does not arrive leaves basalt-ui's English, never a broken table.
    load = pack.then(
      (messages) => void (messages !== undefined && loaded.set(language, messages)),
      () => {},
    )
    loading.set(language, load)
  }
  return load
}

export function BasaltWords({
  locale,
  children,
}: {
  readonly locale: string
  readonly children: ReactNode
}) {
  const language = locale.split('-')[0]!
  if (PACKS[language] !== undefined && !loaded.has(language)) use(loadBasaltWords(locale))
  const messages = loaded.get(language)
  return (
    <IntlScope locale={locale} {...(messages !== undefined && { messages })}>
      {children}
    </IntlScope>
  )
}
