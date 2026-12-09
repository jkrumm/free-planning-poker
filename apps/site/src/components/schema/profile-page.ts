import { identity } from './identity.ts'

/**
 * schema.org ProfilePage of the maintainer as a typed object. https://schema.org/ProfilePage,
 * https://developers.google.com/search/docs/appearance/structured-data/profile-page
 */

export type ProfilePageData = {
  '@context': 'https://schema.org'
  '@type': 'ProfilePage'
  mainEntity: { '@type': 'Person'; name: string; url: string; sameAs: readonly string[] }
}

export function profilePage(): ProfilePageData {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: identity.author,
      url: identity.authorUrl,
      sameAs: identity.authorSameAs,
    },
  }
}
