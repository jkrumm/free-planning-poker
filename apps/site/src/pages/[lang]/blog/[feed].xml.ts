import type { GetStaticPaths } from 'astro'
import { translatedLocales } from '../../../lib/content-index.ts'
import { sectionEntries } from '../../../lib/entries.ts'

// A language's feed exists while the language shows a post, like its index.
export const getStaticPaths = (async () => {
  const paths = []
  for (const lang of translatedLocales)
    if ((await sectionEntries('blog', lang)).length > 0)
      paths.push({ params: { lang, feed: 'rss' } })
  return paths
}) satisfies GetStaticPaths

export { GET } from '../../blog/[feed].xml.ts'
