import type { Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { Badge } from 'basalt-ui/ui/badge'
import { NativeSelect } from 'basalt-ui/ui/select'
import { useAppEnv } from '../../app-env.tsx'
import { writePrefs } from '../../prefs.ts'
import { catalogueOf, isBeta } from './beta.ts'
import { useLanguageOptions } from './language-options.ts'

/** The language in the room's settings sheet, with what beta means. The pages outside a room have their own switch. */
export function LanguageSection() {
  const env = useAppEnv()
  const { t, i18n } = useLingui()
  const language = i18n.locale as Language
  const options = useLanguageOptions()
  const change = (next: string) => {
    writePrefs(env.store, { language: next })
    void env.activate(next as Language)
  }
  return (
    <div className="flex flex-col gap-3">
      <FormField label={t`Language`} control={{ useValue: () => [language as string, change] }}>
        {(bind) => <NativeSelect {...bind} data-testid="language" options={options} />}
      </FormField>
      {isBeta(language) ? (
        <p data-testid="language-beta" className="flex flex-wrap items-center gap-2 text-sm">
          <Badge tone="warn">{t`beta`}</Badge>
          <span className="text-muted-foreground">
            {t`Nobody who speaks this language has read it through yet.`}
          </span>
          <a
            data-testid="language-catalogue"
            href={catalogueOf(language)}
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            {t`Suggest a correction in its catalogue file`}
          </a>
        </p>
      ) : null}
    </div>
  )
}
