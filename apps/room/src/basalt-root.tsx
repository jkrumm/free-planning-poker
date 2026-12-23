import { useLingui } from '@lingui/react'
import type { BasaltMessages } from 'basalt-ui'
import { BasaltProvider, routerDefaults } from 'basalt-ui/router'
import { LucideProvider } from 'lucide-react'
import { type ReactNode, useEffect, useLayoutEffect, useState } from 'react'
import { schemeOf, usePrefs } from './prefs.ts'
import { tracked } from './shell/deferred.tsx'

type Packs = Readonly<Record<string, () => Promise<BasaltMessages>>>

/**
 * basalt-ui's own words for a language (`basalt-ui/messages/<language>`); English is its default and needs no pack. Each
 * pack is tracked: a failed import is a missing part, which the shell says, and a later load that succeeds ends it.
 */
const PACKS: Packs = {
  de: tracked(() => import('basalt-ui/messages/de').then((pack) => pack.de)),
  es: tracked(() => import('basalt-ui/messages/es').then((pack) => pack.es)),
  fr: tracked(() => import('basalt-ui/messages/fr').then((pack) => pack.fr)),
  zh: tracked(() => import('basalt-ui/messages/zh-hans').then((pack) => pack.zhHans)),
  'pt-BR': tracked(() => import('basalt-ui/messages/pt-br').then((pack) => pack.ptBR)),
}

const { link } = routerDefaults()

/**
 * basalt-ui's provider in the person's language: the locale of the one `i18n` instance, and that language's pack of
 * basalt's built-in words (a part's labels, dates, plurals). Until the pack has loaded, basalt shows its English. The scheme
 * is the device's `prefs.theme`: one copy of the preference, in the room client's store. Calm mode puts
 * `data-motion="reduced"` on the document element, where it stills basalt's popups too, portaled to the body.
 */
export function BasaltRoot(props: { readonly children: ReactNode; readonly packs?: Packs }) {
  const packs = props.packs ?? PACKS
  const { i18n } = useLingui()
  const [prefs] = usePrefs()
  const language = i18n.locale
  const [pack, setPack] = useState<{ language: string; messages: BasaltMessages } | null>(null)
  useEffect(() => {
    let current = true
    const load = async () => {
      try {
        const messages = await packs[language]?.()
        if (current && messages !== undefined) setPack({ language, messages })
      } catch {
        // The failure is the shell's missing-part notice (usePartFailure); English stays until a load succeeds.
      }
    }
    void load()
    return () => {
      current = false
    }
  }, [language, packs])
  const messages = pack?.language === language ? pack.messages : undefined
  const calm = prefs.calm
  useLayoutEffect(() => {
    if (calm) document.documentElement.dataset['motion'] = 'reduced'
    else delete document.documentElement.dataset['motion']
  }, [calm])
  return (
    <BasaltProvider
      link={link}
      locale={language}
      scheme={schemeOf(prefs.theme)}
      {...(messages !== undefined && { messages })}
    >
      <LucideProvider size={16} strokeWidth={1.5} absoluteStrokeWidth>
        {props.children}
      </LucideProvider>
    </BasaltProvider>
  )
}
