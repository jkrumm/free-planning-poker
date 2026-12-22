import { z } from 'astro/zod'
import { figureIds } from './figures.ts'

/** The one schema of every collection: guides, glossary, vs, blog and docs. */
export const entrySchema = z.object({
  title: z.string(),
  description: z.string(),
  published: z.coerce.date(),
  updated: z.coerce.date().optional(),
  draft: z.boolean().default(false),
  questions: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  /** The picture of the real room that opens the page (lib/figures.ts); every guide, term and post has one, a comparison has its table. */
  figure: z.enum(figureIds).optional(),
})

export type EntryData = z.infer<typeof entrySchema>

/** The pillar guide: `heading` is its h1, which the page writes above the byline; `title` names it in tabs and trails. */
export const pillarSchema = entrySchema.extend({
  heading: z.string(),
  /** `chapters` is the guide as eight chapters with a stage each (components/guide/chapters.astro); `article` the one text a translation keeps until it is translated anew. */
  layout: z.enum(['article', 'chapters']).default('article'),
  /** The answer in a box above the text, in one or two sentences. An `article` has one; the chapters open with a round. */
  verdict: z.string().optional(),
})

export type PillarData = z.infer<typeof pillarSchema>

/**
 * A documentation page under /docs: `order` places it in the index and between its neighbours, `feature` names the
 * directory of apps/room/src/features it explains (lib/docs.test.ts wants a page for each).
 */
export const docsSchema = entrySchema.extend({
  order: z.number().int().default(0),
  feature: z.string().optional(),
})

export type DocsData = z.infer<typeof docsSchema>

/** Who is ahead on one row of a comparison: the other tool, Free Planning Poker, or neither. */
export const vsAhead = ['them', 'us', 'even'] as const

/** The columns of the landing page's comparison table; a fact names the one it answers. */
export const vsColumns = ['account', 'rounds', 'ads', 'cookies', 'seats', 'ahead'] as const
export type VsColumn = (typeof vsColumns)[number]

/**
 * One fact about another product: what its own page says, the address of that page and the day it was read there.
 * `ours` is what release 9.0.0 does on the same point.
 */
const vsFactSchema = z.object({
  topic: z.string(),
  claim: z.string(),
  source: z.url(),
  read: z.coerce.date(),
  ours: z.string(),
  ahead: z.enum(vsAhead),
  column: z.enum(vsColumns).optional(),
  /** The one difference that matters: the /vs index shows this fact and no other. */
  difference: z.boolean().optional(),
})

/**
 * A comparison page. `origins` are the address prefixes that count as the tool's own pages: a fact's source must start
 * with one (src/lib/vs.test.ts). `checked` is the day the newest fact was read.
 */
export const vsSchema = entrySchema.extend({
  tool: z.object({ name: z.string(), url: z.url(), origins: z.array(z.url()).min(1) }),
  checked: z.coerce.date(),
  /** One sentence above the table: who should take Free Planning Poker, and who should take the other tool. */
  verdict: z.string(),
  facts: z
    .array(vsFactSchema)
    .min(1)
    .refine((facts) => facts.filter((fact) => fact.difference).length === 1, {
      message: 'mark exactly one fact with difference: true',
    }),
})

export type VsData = z.infer<typeof vsSchema>
export type VsFact = z.infer<typeof vsFactSchema>

/**
 * The cluster pages under /guides/ that a glossary term points to (v9-site-guide writes them). The names are the
 * entry ids of the guides collection: a term whose cluster page is not in the build gets no link to it.
 */
export const guideClusters = [
  'decks',
  'when-a-spread-means-split',
  'large-rooms',
  'story-points-vs-hours',
  'remote-estimation',
] as const
export type GuideCluster = (typeof guideClusters)[number]

/** A glossary entry: the shared fields, the title is the term, plus its related terms and one cluster page. */
export const glossarySchema = entrySchema.extend({
  /** The name of the term where the title is a question about it: the DefinedTerm takes it. */
  term: z.string().optional(),
  /** Entry ids of other terms that explain this one; shown as links only where the target is visible in the build. */
  related: z.array(z.string()).default([]),
  guide: z.enum(guideClusters).optional(),
})

export type GlossaryData = z.infer<typeof glossarySchema>
