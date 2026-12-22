/**
 * The visitor's language goes along into the room (docs/v9/UX.md, Languages): on a translated page, a click on a link
 * into the room stores the page's language in the room's preferences, unless one is stored already. The room's address
 * stays without a language. components/room-language.astro loads it on every translated page; an English page stores nothing.
 */
import { PREFS_KEY, prefsWithLanguage } from '../lib/room-language.ts'

export function carryLanguage(): void {
  const language = document.documentElement.lang
  if (language === 'en') return
  try {
    const next = prefsWithLanguage({
      stored: window.localStorage.getItem(PREFS_KEY),
      language,
      v1Sound: window.localStorage.getItem('isPlaySound'),
    })
    if (next !== undefined) window.localStorage.setItem(PREFS_KEY, next)
  } catch {
    // Private mode or a full quota: the room follows the browser.
  }
}

const onClick = (event: MouseEvent) => {
  if (!(event.target instanceof Element)) return
  if (event.target.closest('a[href="/room"], a[href^="/room/"]') !== null) carryLanguage()
}

document.addEventListener('click', onClick)
// A middle click opens the room in a new tab without a click event.
document.addEventListener('auxclick', onClick)
