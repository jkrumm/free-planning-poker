import type { Language } from '@fpp/i18n'
import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { cn } from 'basalt-ui/core/cn'
import { Pressable } from 'basalt-ui/ui/button'
import { useAppEnv } from '../../app-env.tsx'
import { writePrefs } from '../../prefs.ts'
import { useLanguageOptions } from './language-options.ts'
import { LanguageSwitch } from './language-switch.tsx'

/** The site's address as its name: the same in every language, as the site's own header writes it. */
const WORDMARK = 'Free-Planning-Poker.com'

/** The longest language name, its beta mark included, that stands beside the wordmark at 360 px. */
const SHORT_NAME = 8

/** The one header of every page: the way home and the language, switched in place and remembered. */
export function AppHeader() {
  const env = useAppEnv()
  const { t, i18n } = useLingui()
  const label = useLanguageOptions().find(({ value }) => value === i18n.locale)?.label ?? ''
  const long = label.length > SHORT_NAME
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
            <span
              className={cn(
                'text-md font-semibold tracking-tight whitespace-nowrap',
                // On a phone the chip alone is the mark, and the language keeps its name whole.
                long && 'sr-only @regular:not-sr-only',
              )}
            >
              {WORDMARK}
            </span>
          </span>
        </Pressable>
      </nav>
      <div className={cn('shrink-0', long ? 'w-52' : 'w-28 @regular:w-36')}>
        <LanguageSwitch language={i18n.locale as Language} onChange={change} />
      </div>
    </header>
  )
}
