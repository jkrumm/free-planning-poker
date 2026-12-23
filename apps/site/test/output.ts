import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { translatedLocales } from '../src/lib/content-index.ts'

const locales = translatedLocales.join('|')

// The header's language menu in the built markup, the site's only header menu: a panel in the bar, a disclosure in the
// phone menu.
const languageMenuMarkup =
  /<li><button[^>]*popoverTarget="basalt-site-menu-p[\s\S]*?<\/ul><\/div><\/div><\/div><\/li>|<li><details[^>]*class="group\/menu">[\s\S]*?<\/details><\/li>/g

/**
 * The page without what each published version of it adds: a `<link rel="alternate" hreflang>` and an
 * `og:locale:alternate` meta in the head, the header's language menu and an entry in the landing page's
 * language list. They grow by one with every language, so counting them would push a page over its budget whenever
 * another language arrives, and the translated text would be cut for it.
 */
export function withoutLanguageLinks(html: string): string {
  return html
    .replace(/<link\b[^>]*\shreflang=[^>]*>/g, '')
    .replace(/<meta property="og:locale:alternate"[^>]*>/g, '')
    .replace(/<nav\b[^>]*\sdata-languages\b[\s\S]*?<\/nav>/g, '')
    .replace(languageMenuMarkup, '')
}

/** The five builds `make site` writes: the real site for both targets and with every language published, the fixture content for both targets. */
export type Output = 'production' | 'beta' | 'published' | 'fixture-production' | 'fixture-beta'

export const realOutputs: Output[] = ['production', 'beta']
export const allOutputs: Output[] = [
  'production',
  'beta',
  'published',
  'fixture-production',
  'fixture-beta',
]

export function outputRoot(output: Output): string {
  const root = join(import.meta.dir, '..', 'dist', output)
  if (!existsSync(root)) throw new Error(`no build at ${root}: run make site`)
  return root
}

/** The landing page and its translations, as built files. */
/** The language of a page's file: 'de' for de/about.html and for the landing page de.html, none for an English page. */
export const prefixOf = (file: string): string | undefined =>
  new RegExp(`^(${locales})(?:/|\\.html$)`).exec(file)?.[1]

/**
 * Whether a header or footer links the English-form `href` ('/contact', '/imprint#license'): as it is, or, on a page under a
 * language prefix, as the page of that language when this build has the file (files: the build's listFiles).
 */
export function linksPage(
  chrome: string,
  href: string,
  file: string,
  files: readonly string[],
): boolean {
  if (chrome.includes(`href="${href}"`)) return true
  const lang = prefixOf(file)
  return (
    lang !== undefined &&
    files.includes(`${lang}${href.split('#')[0]}.html`) &&
    chrome.includes(`href="/${lang}${href}"`)
  )
}

export const landingFile = new RegExp(`^(?:index|${locales})\\.html$`)

// A translated page sits under its language's folder and is of the same kind as the English one.
const translated = (rest: string) => new RegExp(`^(?:(?:${locales})/)?${rest}\\.html$`)

/** An entry's page, the pillar guide and the other static pages a test names, in any language. */
export const entryPage = translated('(?:guides|glossary|vs|blog|docs)/[^/]+')
export const guidePage = translated('guide')
export const guideOrAnalytics = translated('(?:guide|analytics)')
export const aboutPage = translated('about')

/** Every file under a directory, as paths relative to it with forward slashes. */
export async function listFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { recursive: true, withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) =>
      join(entry.parentPath, entry.name)
        .slice(root.length + 1)
        .replaceAll('\\', '/'),
    )
}

export function readText(root: string, rel: string): Promise<string> {
  return readFile(join(root, rel), 'utf8')
}

/** Every island of a page, in the order they open, each to its own closing tag: an island may hold others. */
export function islands(html: string): string[] {
  const open: number[] = []
  const found: { start: number; markup: string }[] = []
  for (const tag of html.matchAll(/<(\/?)astro-island\b[^>]*>/gi)) {
    if (tag[1] !== '/') open.push(tag.index)
    else {
      const start = open.pop()
      if (start !== undefined)
        found.push({ start, markup: html.slice(start, tag.index + tag[0].length) })
    }
  }
  return found.toSorted((a, b) => a.start - b.start).map((island) => island.markup)
}

const entities: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
}
const decode = (text: string) =>
  text.replace(/&(amp|lt|gt|quot|#39);/g, (match) => entities[match] ?? match)

export function titleOf(html: string): string | undefined {
  const match = /<title>([^<]*)<\/title>/.exec(html)
  return match?.[1] === undefined ? undefined : decode(match[1])
}

export function metaOf(html: string, name: string): string | undefined {
  const match = new RegExp(`<meta name="${name}" content="([^"]*)"`).exec(html)
  return match?.[1] === undefined ? undefined : decode(match[1])
}

export function propertyOf(html: string, property: string): string | undefined {
  const match = new RegExp(`<meta property="${property}" content="([^"]*)"`).exec(html)
  return match?.[1] === undefined ? undefined : decode(match[1])
}

/** The width and height in the header of a PNG file, or undefined when the bytes are not a PNG. */
export function pngSize(bytes: Uint8Array): { width: number; height: number } | undefined {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (bytes.length < 24 || signature.some((byte, index) => bytes[index] !== byte)) return undefined
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  return { width: view.getUint32(16), height: view.getUint32(20) }
}

export function canonicalOf(html: string): string | undefined {
  return /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1]
}

export function idsOf(html: string): Set<string> {
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1] ?? ''))
}

/** The visible text of an HTML fragment: tags become a space, entities are decoded, white space is one space. */
export function textOf(html: string): string {
  return (
    decode(html.replace(/<[^>]*>/g, ' '))
      // A no-break space is written on purpose (French sets one before : ; ? !), so it stays; the others collapse.
      .replace(/[^\S\u00a0]+/g, ' ')
      .replace(/ ([.,;:])/g, '$1')
      .trim()
  )
}

/** The text a visitor reads: the page without its scripts (JSON-LD included) and styles, tags removed. */
export function visibleText(html: string): string {
  return textOf(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))
}

/** The text of each `h2` section of a page, by heading, in page order. */
export function sectionsOf(html: string): [heading: string, text: string][] {
  const main = /<main[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? ''
  return [...main.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2|$)/g)].map((match) => [
    textOf(match[1] ?? ''),
    textOf(match[2] ?? ''),
  ])
}

/** The attributes of the first tag of a kind that carries `name="<name>"`, a boolean attribute as an empty string. */
export function fieldOf(html: string, name: string): Record<string, string> | undefined {
  const tag = new RegExp(`<(?:input|textarea)\\b[^>]*\\sname="${name}"[^>]*>`).exec(html)?.[0]
  if (tag === undefined) return undefined
  const attrs: Record<string, string> = {}
  for (const match of tag.matchAll(/\s([a-z][\w-]*)(?:="([^"]*)")?/gi))
    // React writes `maxLength`; HTML reads attribute names without case.
    attrs[(match[1] ?? '').toLowerCase()] = match[2] ?? ''
  return attrs
}
