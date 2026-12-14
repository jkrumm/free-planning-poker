import type { Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { Button } from 'basalt-ui/ui/button'
import { useAppEnv } from '../../app-env.tsx'
import { writePrefs } from '../../prefs.ts'
import { LanguageSwitch } from './language-switch.tsx'

/** The one header of every page: the way home and the language, switched in place and remembered. */
export function AppHeader() {
  const env = useAppEnv()
  const { t, i18n } = useLingui()
  const change = (language: Language) => {
    writePrefs(env.store, { language })
    void env.activate(language)
  }
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border bg-background px-4 py-2">
      <nav aria-label={t`Main`}>
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link to="/room" data-testid="home" />}
        >
          {/* The site's file, by URL: inlined, its path data puts a 13 into the page (AGENTS.md, Conventions). */}
          <img src="/favicon.svg" alt="" width={24} height={24} />
          {t`Free Planning Poker`}
        </Button>
      </nav>
      <LanguageSwitch language={i18n.locale as Language} onChange={change} />
    </header>
  )
}
