import type { SiteLink, SiteLinkGroup, SiteNavItem } from 'basalt-ui/static'
import { strings, type ChromeStrings } from '../strings.en.ts'

/** What this build shows: each of these has a page only while its collection has an entry to show. */
export type Visible = { blog: boolean; docs: boolean; vs: boolean }

const isCurrent = (href: string, path: string) => path === href || path.startsWith(`${href}/`)

const link = (page: { text: string; href: string }, path?: string): SiteLink => ({
  href: page.href,
  label: page.text,
  ...(path !== undefined && isCurrent(page.href, path) ? { current: true } : {}),
})

/** The header's items in order, the current page marked. The blog and the docs appear once the build shows one. */
export function headerLinks(
  visible: Visible,
  path: string,
  words: ChromeStrings = strings,
): SiteNavItem[] {
  const { pages } = words
  return [
    link(pages.guide, path),
    ...(visible.docs ? [link(pages.docs, path)] : []),
    link(pages.statistics, path),
    link(pages.roadmap, path),
    ...(visible.blog ? [link(words.blog, path)] : []),
  ]
}

/** The footer's columns. The donation link is there only while `donation` is not empty. */
export function footerGroups(
  visible: Visible,
  donation: string,
  words: ChromeStrings = strings,
): SiteLinkGroup[] {
  const { pages } = words
  return [
    {
      title: words.footerColumns.product,
      links: [
        link(pages.guide),
        ...(visible.docs ? [link(pages.docs)] : []),
        link(pages.statistics),
        link(pages.roadmap),
        ...(visible.vs ? [link({ text: words.vs.indexTitle, href: words.vs.href })] : []),
        ...(visible.blog ? [link(words.blog)] : []),
      ],
    },
    {
      title: words.footerColumns.project,
      links: [
        link(pages.about),
        link(pages.selfHosting),
        link(words.repository),
        link(pages.contact),
        ...(donation === '' ? [] : [link({ text: words.donation.text, href: donation })]),
      ],
    },
    {
      title: words.footerColumns.legal,
      links: [link(pages.privacy), link(pages.imprint), link(words.license)],
    },
  ]
}
