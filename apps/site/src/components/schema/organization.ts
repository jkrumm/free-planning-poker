import { identity } from './identity.ts'

/** schema.org Organization and WebSite as typed objects. https://schema.org/Organization, https://schema.org/WebSite */

export type OrganizationData = {
  '@context': 'https://schema.org'
  '@type': 'Organization'
  name: string
  alternateName: string
  url: string
  logo: string
  description: string
  sameAs: readonly string[]
}

export type WebSiteData = {
  '@context': 'https://schema.org'
  '@type': 'WebSite'
  name: string
  alternateName: string
  url: string
  description: string
  inLanguage: string
}

/** What a translated page says of the site in its own language. */
export type Translated = { description?: string; language?: string }

export function organization({
  description = identity.description,
}: Translated = {}): OrganizationData {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: identity.name,
    alternateName: identity.alternateName,
    url: identity.origin,
    logo: identity.logo,
    description,
    sameAs: identity.sameAs,
  }
}

export function webSite({
  description = identity.description,
  language = 'en',
}: Translated = {}): WebSiteData {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: identity.name,
    alternateName: identity.alternateName,
    url: identity.origin,
    description,
    inLanguage: language,
  }
}
