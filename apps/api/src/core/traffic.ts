/**
 * Who visits, as both counters are read (docs/v9/ARCHITECTURE.md, Measurement): v1's page views at the import and
 * Umami's daily figures share these groups, so the two series add up. Pure.
 */

export const SOURCE_GROUPS = ['search', 'ads', 'chat', 'sites', 'direct'] as const
export type SourceGroup = (typeof SOURCE_GROUPS)[number]

export type DeviceClass = 'desktop' | 'mobile' | 'tablet' | 'other'

/** The bucket a ranked list folds its small entries into, and the least count an entry of its own needs. */
export const OTHER = 'other'
export const LIST_MINIMUM = 10

export const UNKNOWN_COUNTRY = 'unknown'

/** A visit ends after this long without a page view, as Umami ends one. */
export const VISIT_GAP_MS = 30 * 60 * 1000

/** v1 stored the user agent's device type (`desktop` where it had none); Umami splits laptops by screen size. */
export function deviceClass(device: string | null): DeviceClass {
  if (device === 'desktop' || device === 'laptop') return 'desktop'
  if (device === 'mobile' || device === 'tablet') return device
  return OTHER
}

/** An ISO 3166 code, or `unknown`. */
export const countryCode = (country: string | null): string =>
  country !== null && /^[A-Z]{2}$/.test(country) ? country : UNKNOWN_COUNTRY

const ADS = /(^|\.)ads\.|google_?ads|googleads|doubleclick|gclid|[=_]cpc|^cpc$/
const CHAT =
  /(^|\.)(teams|slack|discord|mattermost|webex|zoom|whatsapp|telegram)\b|teams\.cdn|^(teams|slack|discord|chat)$/
const SEARCH =
  /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|ecosia\.org|yahoo\.com|yandex\.[a-z]+|baidu\.com|qwant\.com|startpage\.com|search\.brave\.com)$/
const OWN = /(^|\.)free-planning-poker\.com$/

/** The host of a referrer address, or the text itself: v1 stored a campaign tag or a whole referrer in one column. */
function hostOf(source: string): string {
  const host = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]+)/.exec(source)?.[1] ?? source
  return host.replace(/^.*@|:\d+$/g, '')
}

/** Whether a referrer host (or a campaign tag) is a team or chat tool. */
export const isChat = (source: string): boolean => CHAT.test(hostOf(source.toLowerCase()))

/** Where a visit of v1 came from, by what its first page view kept: a `utm_source`, a referrer address or nothing. */
export function sourceGroup(source: string | null): SourceGroup {
  const text = (source ?? '').trim().toLowerCase()
  if (text === '') return 'direct'
  const host = hostOf(text)
  if (ADS.test(host)) return 'ads'
  // Our own pages are no source.
  if (OWN.test(host)) return 'direct'
  if (CHAT.test(host)) return 'chat'
  if (host.startsWith('mail.')) return 'sites'
  return SEARCH.test(host) ? 'search' : 'sites'
}

/** v1's names of its pages, which v9's paths are counted under. */
export function pageGroup(path: string): string {
  const [first = '', second = ''] = path.split('/').filter((part) => part !== '')
  // A language's pages are the same pages.
  const page = /^[a-z]{2}(-[a-z]+)?$/i.test(first) ? second : first
  if (page === '') return 'HOME'
  const name = page.toUpperCase()
  return ['ROOM', 'GUIDE', 'CONTACT', 'IMPRINT', 'ANALYTICS', 'ROADMAP'].includes(name)
    ? name
    : OTHER
}

export type Ranked = { readonly name: string; readonly value: number }

/**
 * A ranked list, largest first: entries under `LIST_MINIMUM` fold into `other`, which comes last. Nothing smaller
 * than that is named.
 */
export function ranked(counts: ReadonlyMap<string, number>): Ranked[] {
  const list: Ranked[] = []
  let other = 0
  for (const [name, value] of counts) {
    if (name === OTHER || value < LIST_MINIMUM) other += value
    else list.push({ name, value })
  }
  list.sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
  if (other > 0) list.push({ name: OTHER, value: other })
  return list
}
