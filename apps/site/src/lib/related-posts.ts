import type { SitePost } from 'basalt-ui/static'
import { strings } from '../strings.en.ts'
import { pillarEntry, sectionEntries } from './entries.ts'
import { siblingsOf } from './related.ts'
import type { Section } from './sections.ts'

/**
 * The further reading under an article (SiteArticle's `related`): the entries after it in its section, the pillar guide and,
 * for a comparison, the other tool's own site. `sectionEntries` holds only what this build shows, so no published page links a draft.
 */
export async function relatedPosts({
  section,
  id,
  tool,
}: {
  section: Section
  id: string
  /** A comparison's tool, for the link to its own page. */
  tool?: { name: string; url: string } | undefined
}): Promise<SitePost[]> {
  const siblings = siblingsOf(await sectionEntries(section), id)
  const pillar = await pillarEntry()
  return [
    ...siblings.map((entry) => ({
      href: `/${section}/${entry.id}`,
      title: entry.data.title,
      description: entry.data.description,
      meta: strings.sectionNames[section],
    })),
    {
      href: '/guide',
      title: strings.pillarGuide,
      description: pillar.data.description,
      meta: strings.article.guideNav,
    },
    ...(tool
      ? [
          {
            href: tool.url,
            title: strings.vs.toolSite.replace('{tool}', tool.name),
            meta: tool.name,
          },
        ]
      : []),
  ]
}
