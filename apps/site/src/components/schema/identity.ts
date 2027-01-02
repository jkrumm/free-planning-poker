import { strings } from '../../strings.en.ts'
import { about } from '../../lib/about.ts'
import { siteOrigin } from '../../lib/site.ts'

/**
 * Who the site's structured data names. The author of an article is the person the imprint names (Johannes Krumm,
 * a private individual: the footer credits the same name), the publisher is the project as an Organization. The
 * Person's url is the profile page /about, and its sameAs holds public profiles only: no address, e-mail or photo.
 */
export const identity = {
  name: 'Free Planning Poker',
  // Google takes the lowercase domain as a site name's fallback.
  alternateName: new URL(siteOrigin).hostname,
  origin: siteOrigin,
  // The square PNG of the mark (public/, 512 px); Google asks for at least 112.
  logo: `${siteOrigin}/icon-512.png`,
  description: about.line,
  sameAs: ['https://github.com/jkrumm/free-planning-poker'],
  author: 'Johannes Krumm',
  authorUrl: `${siteOrigin}${strings.pages.about.href}`,
  authorSameAs: ['https://github.com/jkrumm', 'https://github.com/jkrumm/free-planning-poker'],
  license: 'https://www.gnu.org/licenses/agpl-3.0.html',
} as const
