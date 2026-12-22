/**
 * The guide's Markdown, cut into the chapters its page lays out (components/guide/chapters.astro). The Markdown holds every
 * sentence, so its twin and a translation are whole; a comment on a line of its own, `<!-- stage:round -->`, closes a
 * part of a chapter and names the picture that stands beside it. What follows the last comment is the chapter's last line.
 */
export type GuidePart = { readonly stage: string; readonly html: string }
export type GuideChapter = {
  readonly id: string
  readonly title: string
  /** The parts in reading order, each with its stage. */
  readonly parts: readonly GuidePart[]
  /** The text after the last stage: the line the chapter ends in; empty where a chapter ends on a stage. */
  readonly end: string
}
/** One h3 of a part and the text under it. */
export type GuideStep = { readonly id: string; readonly title: string; readonly html: string }

const plain = (html: string) => html.replace(/<[^>]*>/g, '').trim()

function cut(html: string, level: 2 | 3): { before: string; sections: GuideStep[] } {
  const heading = new RegExp(`<h${level}[^>]*\\sid="([^"]*)"[^>]*>([\\s\\S]*?)</h${level}>`, 'g')
  const found = [...html.matchAll(heading)]
  return {
    before: html.slice(0, found[0]?.index ?? html.length),
    sections: found.map((match, nth) => ({
      id: match[1] ?? '',
      title: plain(match[2] ?? ''),
      html: html.slice(match.index + match[0].length, found[nth + 1]?.index ?? html.length).trim(),
    })),
  }
}

/** A heading of the English guide as Astro names it. */
export type GuideHeading = { readonly depth: number; readonly slug: string }

/**
 * The page's h2 and h3 with the ids of the English ones, in their order: a translation has its own words and the same
 * parts, so an anchor, a former heading and the page's own lookups name the same place in every language. A guide whose
 * headings are not the English ones in number and level fails the build.
 */
export function withHeadingIds(html: string, english: readonly GuideHeading[]): string {
  const headings = english.filter(({ depth }) => depth === 2 || depth === 3)
  let nth = 0
  const named = html.replace(
    /<h([23])\b([^>]*?)\sid="[^"]*"/g,
    (_, level: string, attrs: string) => {
      const heading = headings[nth++]
      if (heading?.depth !== Number(level))
        throw new Error(
          `the guide's heading ${nth} is an h${level}, the English guide has none there`,
        )
      return `<h${level}${attrs} id="${heading.slug}"`
    },
  )
  if (nth !== headings.length)
    throw new Error(`the guide has ${nth} headings, the English one ${headings.length}`)
  return named
}

const marker = /<!--\s*stage:([\w-]+)\s*-->/g

export function guideChapters(html: string): GuideChapter[] {
  return cut(html, 2).sections.map(({ id, title, html: body }) => {
    const parts: GuidePart[] = []
    let from = 0
    for (const match of body.matchAll(marker)) {
      parts.push({ stage: match[1] ?? '', html: body.slice(from, match.index).trim() })
      from = match.index + match[0].length
    }
    return { id, title, parts, end: body.slice(from).trim() }
  })
}

/** A part's text before its first h3, and each h3 with the text under it. */
export const guideSteps = (html: string): { before: string; steps: GuideStep[] } => {
  const { before, sections } = cut(html, 3)
  return { before: before.trim(), steps: sections }
}

/** The rows of the one table of a part, as the HTML of their cells; the head's row first. */
export const guideRows = (html: string): string[][] =>
  [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((row) =>
    [...(row[1] ?? '').matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((cell) =>
      (cell[1] ?? '').trim(),
    ),
  )

/** The bold lines of a part, each with the items of the list under it: the sheet of the first session. */
export const guideLists = (html: string): { title: string; items: string[] }[] =>
  [...html.matchAll(/<p><strong>([\s\S]*?)<\/strong><\/p>\s*<ul[^>]*>([\s\S]*?)<\/ul>/g)].map(
    (list) => ({
      title: plain(list[1] ?? ''),
      items: [...(list[2] ?? '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((item) =>
        plain(item[1] ?? ''),
      ),
    }),
  )

/**
 * The h2 of the guide before it had chapters, in their order, to the chapter or part that holds their subject now. Version 1,
 * the landing page and other sites link to them, so each stays an anchor of the page, in every language.
 */
export const formerGuideAnchors: Readonly<Record<string, string>> = {
  'where-planning-poker-comes-from': 'where-it-comes-from',
  'a-planning-poker-round-step-by-step': 'how-a-round-runs',
  'decks-and-scales': 'which-cards-to-use',
  'story-points-and-why-not-hours': 'points-hours-dates',
  'what-a-spread-means': 'what-a-spread-tells-you',
  'remote-planning-poker': 'on-a-call',
  'planning-poker-with-a-large-team': 'more-than-ten-people',
  'planning-poker-anti-patterns': 'when-it-goes-wrong',
  // Still the ids of their own parts.
  'does-it-work': 'does-it-work',
  sources: 'sources',
}

/** The former anchors that now need an element of their own beside the part `id`. */
export const formerAnchorsOf = (id: string): string[] =>
  Object.entries(formerGuideAnchors)
    .filter(([former, now]) => now === id && former !== id)
    .map(([former]) => former)
