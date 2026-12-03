import { identity } from './identity.ts'

/** schema.org Dataset as a typed object. https://schema.org/Dataset, https://developers.google.com/search/docs/appearance/structured-data/dataset */

export type DatasetInput = {
  name: string
  description: string
  /** Absolute address of the page that presents the data. */
  url: string
  /** Absolute address of the JSON file. */
  file: string
  coverage: { from: string; to: string }
  /** Address of the licence the figures are given under. */
  license: string
}

export type DatasetData = {
  '@context': 'https://schema.org'
  '@type': 'Dataset'
  name: string
  description: string
  url: string
  temporalCoverage: string
  creator: { '@type': 'Organization'; name: string; url: string }
  license: string
  isAccessibleForFree: true
  distribution: {
    '@type': 'DataDownload'
    encodingFormat: 'application/json'
    contentUrl: string
  }[]
}

export function dataset(input: DatasetInput): DatasetData {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: input.name,
    description: input.description,
    url: input.url,
    temporalCoverage: `${input.coverage.from}/${input.coverage.to}`,
    creator: { '@type': 'Organization', name: identity.name, url: identity.origin },
    license: input.license,
    isAccessibleForFree: true,
    distribution: [
      { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: input.file },
    ],
  }
}
