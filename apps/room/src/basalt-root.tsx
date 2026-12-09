import { useLingui } from '@lingui/react'
import type { BasaltMessages } from 'basalt-ui'
import { BasaltProvider, routerDefaults } from 'basalt-ui/router'
import { LucideProvider } from 'lucide-react'
import { type ReactNode, useEffect, useLayoutEffect, useState } from 'react'
import { useMaybeAppEnv } from './app-env.tsx'
import { type Prefs } from '@fpp/room-client'
import { schemeOf, usePrefsOf } from './prefs.ts'

/** basalt-ui's own words for a language (`basalt-ui/messages/<language>`); English is its default and needs no pack. */
const PACKS: Readonly<Record<string, () => Promise<BasaltMessages>>> = {
  de: () => import('basalt-ui/messages/de').then((pack) => pack.de),
  es: () => import('basalt-ui/messages/es').then((pack) => pack.es),
  fr: () => import('basalt-ui/messages/fr').then((pack) => pack.fr),
  zh: () => import('basalt-ui/messages/zh-hans').then((pack) => pack.zhHans),
  'pt-BR': () => import('basalt-ui/messages/pt-br').then((pack) => pack.ptBR),
}

const { link } = routerDefaults()

/**
 * basalt-ui's provider in the person's language: the locale of the one `i18n` instance, and that language's pack of
 * basalt's built-in words (a part's labels, dates, plurals). Until the pack has loaded, basalt shows its English. The scheme
 * is the device's `prefs.theme`: one copy of the preference, in the room client's store. Calm mode puts
 * `data-motion="reduced"` on the document element, where it stills basalt's popups too, portaled to the body.
 */
export function BasaltRoot(props: { readonly children: ReactNode }) {
  const { i18n } = useLingui()
  const prefs: Prefs | null = usePrefsOf(useMaybeAppEnv()?.store ?? null)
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
  const calm = prefs?.calm === true
  useLayoutEffect(() => {
    if (calm) document.documentElement.dataset['motion'] = 'reduced'
    else delete document.documentElement.dataset['motion']
  }, [calm])
  return (
    <BasaltProvider
      link={link}
      locale={language}
      {...(prefs === null ? {} : { scheme: schemeOf(prefs.theme) })}
      {...(messages !== undefined && { messages })}
    >
      <LucideProvider size={16} strokeWidth={1.5} absoluteStrokeWidth>
        {props.children}
      </LucideProvider>
    </BasaltProvider>
  )
}
