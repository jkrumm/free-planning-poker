import rss from '@astrojs/rss'
import type { APIContext, GetStaticPaths } from 'astro'
import { sectionEntries } from '../../lib/entries.ts'
import { landingLanguage } from '../../lib/landing.ts'
import { localeOfPath, localePath } from '../../lib/translations.ts'
import { frameWords } from '../../strings.frame.ts'

// The feed of the posts this build shows. Built only while there are some, like the index.
export const getStaticPaths = (async () => {
  const entries = await sectionEntries('blog')
  return entries.length === 0 ? [] : [{ params: { feed: 'rss' } }]
}) satisfies GetStaticPaths

// The feed of the language the address is in (/de/blog/rss.xml re-exports this one). The English feed stays as it was, so a
// reader's subscription sees no change; a translated feed names its language.
export async function GET(context: APIContext) {
  if (context.site === undefined) throw new Error('astro.config.ts sets site; the feed needs it')
  const locale = localeOfPath(context.url.pathname)
  const entries = await sectionEntries('blog', locale)
  const { title, description } = frameWords(locale).feed
  return rss({
    title,
    description,
    site: context.site,
    // The site's addresses have no trailing slash (astro.config.ts, trailingSlash: 'never').
    trailingSlash: false,
    ...(locale === 'en'
      ? {}
      : { customData: `<language>${landingLanguage(locale).tag}</language>` }),
    items: entries.map((entry) => ({
      title: entry.data.heading ?? entry.data.title,
      link: localePath(locale, `/blog/${entry.slug}`),
      pubDate: entry.data.published,
      description: entry.data.description,
    })),
  })
}
