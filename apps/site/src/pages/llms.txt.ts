import { aboutSummary } from '../lib/about.ts'
import { pillarEntry, sectionEntries, sections } from '../lib/entries.ts'
import { type LlmsSection, llmsTxt } from '../lib/llms.ts'
import { siteOrigin } from '../lib/site.ts'
import { target } from '../lib/target.ts'
import { landingLanguages, shownLocales } from '../lib/translations.ts'
import { strings } from '../strings.en.ts'
import { landingStrings } from '../strings.landing.ts'

// The index for assistants: the product in one line, then the pillar and every content page this build shows.
export async function GET(): Promise<Response> {
  const pillar = await pillarEntry()
  const groups: LlmsSection[] = [
    {
      heading: strings.llms.startHeading,
      pages: [
        {
          title: pillar.data.title,
          address: `${siteOrigin}/guide`,
          description: pillar.data.description,
        },
      ],
    },
  ]
  for (const section of sections) {
    const entries = await sectionEntries(section)
    groups.push({
      heading: strings.llms.sections[section],
      pages: entries.map((entry) => ({
        title: entry.data.heading ?? entry.data.title,
        address: `${siteOrigin}/${section}/${entry.id}`,
        description: entry.data.description,
      })),
    })
  }
  // The landing page in each other language this build has, under its own name and in its own words.
  const locales = shownLocales('/', target)
  groups.push({
    heading: strings.llms.languagesHeading,
    pages: landingLanguages
      .filter(({ locale }) => locale !== 'en' && locales.includes(locale))
      .map(({ locale, name, path }) => ({
        title: name,
        address: `${siteOrigin}${path}`,
        description: landingStrings[locale].landing.description,
      })),
  })
  return new Response(llmsTxt(aboutSummary, groups), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
