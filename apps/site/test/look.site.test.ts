import { describe, expect, test } from 'bun:test'
import { donationUrl } from '../src/lib/site.ts'
import { strings } from '../src/strings.en.ts'
import { landingStrings } from '../src/strings.landing.ts'
import {
  landingFile,
  linksPage,
  listFiles,
  outputRoot,
  readText,
  realOutputs,
  withoutLanguageLinks,
} from './output.ts'

// A translated page (the landing page, or a static page under its prefix) has its header and footer in its own language; every other page is English.
const localeOf = (page: string) => /^(de|es|fr|zh|pt-br)(?:\.html$|\/)/.exec(page)?.[1]
const chromeOf = (page: string) =>
  landingStrings[(localeOf(page) ?? 'en') as keyof typeof landingStrings].chrome
const footerOf = (html: string) => /<footer[\s\S]*<\/footer>/.exec(html)?.[0] ?? ''
const headerOf = (html: string) => /<header[\s\S]*?<\/header>/.exec(html)?.[0] ?? ''

describe.each(realOutputs)('the look, build %s', (output) => {
  const root = outputRoot(output)
  const pages = async () => (await listFiles(root)).filter((file) => file.endsWith('.html'))

  test('every page has the header with its navigation and the way into a room', async () => {
    const files = await pages()
    for (const page of files) {
      const header = headerOf(await readText(root, page))
      expect(header).toContain('data-slot="site-header"')
      for (const href of ['/guide', '/analytics', '/roadmap', strings.start.href])
        expect(linksPage(header, href, page, files), `${page}: ${href}`).toBe(true)
      expect(header, page).toContain(`aria-label="${chromeOf(page).menuLabel}"`)
    }
  })

  test('the header marks the page the reader is on', async () => {
    const header = withoutLanguageLinks(headerOf(await readText(root, 'guide.html')))
    expect(header).toMatch(
      /href="\/guide"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/guide"/,
    )
    // Its own language, marked in the header's language menu, aside.
    const home = headerOf(await readText(root, 'index.html'))
    expect(withoutLanguageLinks(home)).not.toContain('aria-current')
  })

  test('every page has the theme switch with its three named options', async () => {
    for (const page of await pages()) {
      const html = await readText(root, page)
      expect(html, page).toContain('data-slot="theme-switch"')
      for (const name of Object.values(chromeOf(page).theme.options))
        expect(html, page).toContain(`aria-label="${name}"`)
    }
  })

  test('every page has the footer with the legal pages, the repository, the licence and the donation link', async () => {
    const files = await pages()
    for (const page of files) {
      const footer = footerOf(await readText(root, page))
      for (const href of ['/privacy', '/imprint', '/contact', strings.license.href])
        expect(linksPage(footer, href, page, files), `${page}: ${href}`).toBe(true)
      const repository = strings.repository.href
      expect(footer, `${page}: ${repository}`).toContain(`href="${repository}"`)
      // The constant decides: the link is there while it is set, and not while it is empty.
      if (donationUrl === '') expect(footer, page).not.toContain(chromeOf(page).donation.text)
      else expect(footer, page).toContain(`href="${donationUrl}"`)
    }
  })

  // The landing page is built from basalt-ui's landing blocks, which set their own type and measure.
  test('every page but the landing page sets its words in the prose sheet', async () => {
    for (const page of await pages())
      if (page !== 'index.html' && !landingFile.test(page))
        expect(await readText(root, page), page).toContain('data-slot="prose"')
  })
})

describe('the prose part on a collection page', () => {
  test('a code block of a Markdown entry has the copy button, with its words from the strings', async () => {
    const html = await readText(outputRoot('fixture-production'), 'blog/published-post.html')
    expect(html).toContain('data-slot="code-block"')
    expect(html).toContain(`aria-label="${strings.code.copy}"`)
  })
})
