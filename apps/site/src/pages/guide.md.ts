import { pillarEntry } from '../lib/entries.ts'
import { withGuideFigures } from '../lib/guide-figures.ts'
import { siteOrigin } from '../lib/site.ts'
import { twinMarkdown } from '../lib/twin.ts'

export async function GET(): Promise<Response> {
  const entry = await pillarEntry()
  const body = twinMarkdown({
    title: entry.data.heading,
    address: `${siteOrigin}/guide`,
    updated: entry.data.updated ?? entry.data.published,
    // The page's stages are named by comments, which mean nothing to a reader of the text.
    body: withGuideFigures(entry.body ?? '').replace(/<!-- stage:[\w-]+ -->\n+/g, ''),
  })
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}
