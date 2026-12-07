import { identity } from './identity.ts'

/**
 * schema.org SoftwareApplication as a typed object. https://schema.org/SoftwareApplication
 *
 * There is no aggregateRating or review field on purpose: the type cannot carry a rating, so none can be
 * self-assigned. Google's software app rich result wants one of the two; this page forgoes the rich result until real
 * ratings exist, and a field is added then with their source.
 */
export type SoftwareApplicationData = {
  '@context': 'https://schema.org'
  '@type': 'SoftwareApplication'
  name: string
  description: string
  url: string
  inLanguage: string
  applicationCategory: 'BusinessApplication'
  operatingSystem: 'Any'
  browserRequirements: string
  isAccessibleForFree: true
  license: string
  offers: { '@type': 'Offer'; price: '0'; priceCurrency: 'EUR' }
}

/** A translated landing page names itself: its description, its language and its address. */
export function softwareApplication({
  description = identity.description,
  language = 'en',
  path = '/',
}: { description?: string; language?: string; path?: string } = {}): SoftwareApplicationData {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: identity.name,
    description,
    url: path === '/' ? identity.origin : new URL(path, identity.origin).href,
    inLanguage: language,
    applicationCategory: 'BusinessApplication',
    // A web app: any system with a browser.
    operatingSystem: 'Any',
    browserRequirements: 'Requires a current web browser',
    isAccessibleForFree: true,
    license: identity.license,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  }
}
