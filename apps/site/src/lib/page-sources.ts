/**
 * What each page without a content entry says, as one string per address: the input of lib/page-dates.ts. A page made of
 * words is its words, so that a change to another page or to the frame does not move it; a page with its text in the
 * component is the file. Figures that are read at build time are no part of it. Read by the test and the restamp script,
 * never by a build.
 */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { landingMessages } from '../components/landing/catalogue.ts'
import { ours } from '../data/compare-ours.ts'
import { LANDING_LANGUAGES } from '../data/landing-languages.ts'
import { landingStrings } from '../strings.landing.ts'
import { pageWords, type PageWords } from '../strings.pages.ts'
import { story } from '../strings.story.en.ts'
import { roadmapLead } from './page-dates.ts'
import { localePath } from './translations.ts'

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const files = (...paths: string[]) => paths.map((path) => readFileSync(at(path), 'utf8')).join('\n')

export async function pageSources(): Promise<Record<string, string>> {
  const sources: Record<string, string> = {}
  for (const { locale, catalogue } of LANDING_LANGUAGES) {
    // The demo table draws these messages of the room's catalogue. The component holds no words.
    sources[localePath(locale, '/')] = JSON.stringify([
      landingStrings[locale].landing,
      landingMessages(catalogue).app,
      ours,
    ])
    if (locale !== 'en' && !existsSync(at(`../strings.pages.${locale}.ts`))) continue
    // pageWords finds a translation by import.meta.glob, which only the Astro build has.
    const words =
      locale === 'en'
        ? pageWords('en')
        : ((await import(`../strings.pages.${locale}.ts`)) as { page: PageWords }).page
    sources[localePath(locale, '/about')] = JSON.stringify(words.about)
    sources[localePath(locale, '/contact')] = JSON.stringify(words.contact)
    // The command blocks of /self-hosting are in the component.
    sources[localePath(locale, '/self-hosting')] =
      JSON.stringify(words.selfHosting) + files('../pages/self-hosting.astro')
  }
  const facts = ['./privacy-facts.ts', './owner.ts']
  sources['/privacy'] = files('../pages/privacy.astro', ...facts)
  sources['/de/privacy'] = files('../components/legal/privacy.de.astro', ...facts)
  sources['/imprint'] = files('../pages/imprint.astro', './owner.ts')
  sources['/de/imprint'] = files('../components/legal/imprint.de.astro', './owner.ts')
  sources['/how-it-is-built'] = JSON.stringify(story) + files('../data/story.ts')
  sources['/roadmap'] = files('../data/next.ts', '../pages/roadmap.astro')
  const lead = '../../../../.changes/unreleased/lead.md'
  if (existsSync(at(lead))) sources[roadmapLead] = files(lead)
  return sources
}
