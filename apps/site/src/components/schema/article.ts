import { identity } from './identity.ts'

/** schema.org Article as a typed object. https://schema.org/Article, https://developers.google.com/search/docs/appearance/structured-data/article */

export type ArticleInput = {
  headline: string
  description: string
  /** Absolute address of the page. */
  url: string
  /** Absolute addresses of the page's three image crops, 16:9, 4:3 and 1:1 in that order. */
  images: string[]
  published: Date
  updated?: Date | undefined
  /** BCP 47 tag of the page's language; named in the block only when it is not English. */
  language?: string | undefined
}

export type ArticleData = {
  '@context': 'https://schema.org'
  '@type': 'Article'
  headline: string
  description: string
  inLanguage?: string
  mainEntityOfPage: string
  image: string[]
  datePublished: string
  dateModified: string
  author: { '@type': 'Person'; name: string; url: string }
  publisher: { '@type': 'Organization'; name: string; url: string }
}

export function article(input: ArticleInput): ArticleData {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    ...(input.language && input.language !== 'en' ? { inLanguage: input.language } : {}),
    mainEntityOfPage: input.url,
    image: input.images,
    datePublished: input.published.toISOString(),
    // Never published later than modified: an article never updated was last modified when it was published.
    dateModified: (input.updated ?? input.published).toISOString(),
    author: { '@type': 'Person', name: identity.author, url: identity.authorUrl },
    publisher: { '@type': 'Organization', name: identity.name, url: identity.origin },
  }
}
