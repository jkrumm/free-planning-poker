import type { SitePost } from 'basalt-ui/static'
import type { LandingLocale } from '../data/landing-languages.ts'
import { frameWords, type FrameWords } from '../strings.frame.ts'
import { pillarEntry, sectionEntries, translatedPillar } from './entries.ts'
import { siblingsOf } from './related.ts'
import type { Section } from './sections.ts'
import { target } from './target.ts'
import { localePath, localizedHref } from './translations.ts'

/**
 * The further reading under an article (SiteArticle's `related`): the entries after it in its section, the pillar guide and,
 * for a comparison, the other tool's own site. `sectionEntries` holds only what this build shows, so no published page links a draft.
 */
export async function relatedPosts(
  {
    section,
    id,
    tool,
  }: {
    section: Section
    /** The collection's id of the page's entry ('decks', 'de/decks'). */
    id: string
    /** A comparison's tool, for the link to its own page. */
    tool?: { name: string; url: string } | undefined
  },
  locale: LandingLocale = 'en',
  words: FrameWords = frameWords(locale),
): Promise<SitePost[]> {
  const siblings = siblingsOf(await sectionEntries(section, locale), id)
  const pillar = (locale !== 'en' && (await translatedPillar(locale))) || (await pillarEntry())
  return [
    ...siblings.map((entry) => ({
      href: localePath(locale, `/${section}/${entry.slug}`),
      title: entry.data.title,
      description: entry.data.description,
      meta: words.sectionNames[section],
    })),
    {
      href: localizedHref(locale, '/guide', target),
      title: words.pillarGuide,
      description: pillar.data.description,
      meta: words.article.guideNav,
    },
    ...(tool
      ? [
          {
            href: tool.url,
            title: words.vs.toolSite.replace('{tool}', tool.name),
            meta: tool.name,
          },
        ]
      : []),
  ]
}
