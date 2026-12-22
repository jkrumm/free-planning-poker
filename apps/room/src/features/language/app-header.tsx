import type { Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { Pressable } from 'basalt-ui/ui/button'
import { useAppEnv } from '../../app-env.tsx'
import { writePrefs } from '../../prefs.ts'
import { LanguageSwitch } from './language-switch.tsx'

/** The site's address as its name: the same in every language, as the site's own header writes it. */
const WORDMARK = 'Free-Planning-Poker.com'

/** The one header of every page: the way home and the language, switched in place and remembered. */
export function AppHeader() {
  const env = useAppEnv()
  const { t, i18n } = useLingui()
  const change = (language: Language) => {
    writePrefs(env.store, { language })
    void env.activate(language)
  }
  return (
    <header className="@container flex items-center justify-between gap-x-3 border-b border-border bg-background px-4 py-2">
      <nav aria-label={t`Main`}>
        <Pressable
          className="rounded-ctrl"
          nativeButton={false}
          render={<Link to="/room" data-testid="home" />}
        >
          <span className="flex items-center gap-2">
            {/* The site's file, by URL: inlined, its path data puts a 13 into the page (AGENTS.md, Conventions). */}
            <img src="/favicon.svg" alt="" width={24} height={24} />
            <span className="text-md font-semibold tracking-tight whitespace-nowrap">
              {WORDMARK}
            </span>
          </span>
        </Pressable>
      </nav>
      <div className="w-28 shrink-0 @regular:w-36">
        <LanguageSwitch language={i18n.locale as Language} onChange={change} />
      </div>
    </header>
  )
}
