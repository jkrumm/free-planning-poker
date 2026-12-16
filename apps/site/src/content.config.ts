import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { contentRoot, pillarRoot, reportRoot } from './lib/content-root.ts'
import {
  docsSchema,
  entrySchema,
  glossarySchema,
  pillarSchema,
  vsSchema,
} from './lib/entry-schema.ts'

// The tests build against test/fixtures/content; a real build reads src/content.
const root = contentRoot

const section = (name: string, schema: typeof entrySchema = entrySchema) =>
  defineCollection({
    loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: `${root}/${name}` }),
    schema,
  })

export const collections = {
  // The pillar guide at /guide: src/content/pillar/guide.md. Read through pillarEntry in lib/entries.ts.
  // A translation sits beside its English file in a folder named by its locale: pillar/de/guide.md, guides/de/decks.md.
  pillar: defineCollection({
    loader: glob({ pattern: ['guide.md', '*/guide.md'], base: pillarRoot }),
    schema: pillarSchema,
  }),
  // One entry, the yearly figures at /data: src/content/report/data.md. Read through reportEntry in lib/entries.ts.
  report: defineCollection({
    loader: glob({ pattern: 'data.md', base: reportRoot }),
    schema: entrySchema,
  }),
  guides: section('guides'),
  glossary: section('glossary', glossarySchema),
  vs: section('vs', vsSchema),
  blog: section('blog'),
  docs: section('docs', docsSchema),
}
