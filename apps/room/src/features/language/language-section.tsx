import type { Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { NativeSelect } from 'basalt-ui/ui/select'
import { useAppEnv } from '../../app-env.tsx'
import { writePrefs } from '../../prefs.ts'
import { LANGUAGE_OPTIONS } from './language-options.ts'

/**
 * Where a wrong word is corrected: the public repository's catalogues, one directory per part of the app, each with
 * one file per language.
 */
const CATALOGUES = 'https://github.com/jkrumm/free-planning-poker/tree/master/packages/i18n/locales'

/** The language in the room's settings sheet. The pages outside a room have their own switch. */
export function LanguageSection() {
  const env = useAppEnv()
  const { t, i18n } = useLingui()
  const language = i18n.locale as Language
  const change = (next: string) => {
    writePrefs(env.store, { language: next })
    void env.activate(next as Language)
  }
  return (
    <div className="flex flex-col gap-3">
      <FormField label={t`Language`} control={{ useValue: () => [language as string, change] }}>
        {(bind) => <NativeSelect {...bind} data-testid="language" options={LANGUAGE_OPTIONS} />}
      </FormField>
      {language === 'en' ? null : (
        <a
          data-testid="language-catalogue"
          href={CATALOGUES}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-muted-foreground underline"
        >
          {t`Suggest a better word`}
        </a>
      )}
    </div>
  )
}
