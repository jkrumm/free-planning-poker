import { useLingui } from '@lingui/react'
import type { BasaltMessages } from 'basalt-ui'
import { BasaltProvider, routerDefaults } from 'basalt-ui/router'
import { type ReactNode, useEffect, useState } from 'react'

/** basalt-ui's own words for a language (`basalt-ui/messages/<language>`); English is its default and needs no pack. */
const PACKS: Readonly<Record<string, () => Promise<BasaltMessages>>> = {
  de: () => import('basalt-ui/messages/de').then((pack) => pack.de),
  es: () => import('basalt-ui/messages/es').then((pack) => pack.es),
  fr: () => import('basalt-ui/messages/fr').then((pack) => pack.fr),
  zh: () => import('basalt-ui/messages/zh-hans').then((pack) => pack.zhHans),
}

const { link } = routerDefaults()

/**
 * basalt-ui's provider in the person's language: the locale of the one `i18n` instance, and that language's pack of
 * basalt's built-in words (a part's labels, dates, plurals). A language without a pack shows basalt's English.
 */
export function BasaltRoot(props: { readonly children: ReactNode }) {
  const { i18n } = useLingui()
  const language = i18n.locale
  const [pack, setPack] = useState<{ language: string; messages: BasaltMessages } | null>(null)
  useEffect(() => {
    let current = true
    const load = async () => {
      const messages = await PACKS[language]?.()
      if (current && messages !== undefined) setPack({ language, messages })
    }
    void load()
    return () => {
      current = false
    }
  }, [language])
  const messages = pack?.language === language ? pack.messages : undefined
  return (
    <BasaltProvider link={link} locale={language} {...(messages !== undefined && { messages })}>
      {props.children}
    </BasaltProvider>
  )
}
