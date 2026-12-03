import type { Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { useAppEnv } from '../../app-env.tsx'
import { writePrefs } from '../../prefs.ts'
import { LanguageSwitch } from './language-switch.tsx'

/** The language in the room's settings sheet: the same switch as the header of every other page. */
export function LanguageSection() {
  const env = useAppEnv()
  const { i18n } = useLingui()
  return (
    <LanguageSwitch
      language={i18n.locale as Language}
      onChange={(language) => {
        writePrefs(env.store, { language })
        void env.activate(language)
      }}
    />
  )
}
