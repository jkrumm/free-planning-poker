/**
 * How far the translations are: one line per language, `<locale>: <n> of <total>`, counting the English entries (the five
 * sections and the pillar guide) that have a file under `<collection>/<locale>/`.
 * A page of its own that stays in English is listed with its reason (`englishOnly`), so it never reads as forgotten.
 *
 *   bun apps/site/scripts/translation-status.ts                      every language
 *   bun apps/site/scripts/translation-status.ts --complete <locale>  exit 1 while an entry is missing, has drifted or
 *                                                                    is cut short
 *
 * The test beside this file runs --complete over the site's content for every language, so `make check-fast` holds it: a
 * page that is added or changed in English is translated in the same change. `excepted` names what is not held.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readContentIndex, readPillarIndex, translatedLocales } from '../src/lib/content-index.ts'
import { driftProblems, type ParsedEntry } from '../src/lib/translations.ts'

/** Pages outside the collections that no language translates, and why. */
export const englishOnly = [
  {
    path: '/how-it-is-built',
    reason:
      'its readers read the code, which is English, and a translated technical text goes stale first',
  },
] as const

/** Entries --complete does not hold, and why. */
export const excepted = [
  {
    entry: 'pillar/guide',
    reason:
      'the guide was rebuilt in English and its translations still show the old one (la-guide)',
  },
] as const

// A translation in Latin script runs about as long as the English or longer; under this share of its characters, part of
// the text is missing. Chinese says the same in half the characters, so it is not measured.
const minimumShare = 0.85
const latinLocales = new Set(['de', 'es', 'fr', 'pt-br'])

// An .mdx file's import lines and `export const` statements; one that opens a bracket ends where it closes.
const mdxCode = /^(?:import .*|export const .*[[{(]\n[\s\S]*?\n[\]})].*|export const .*)$/gm

const stringsIn = (value: unknown): string[] =>
  typeof value === 'string'
    ? [value]
    : typeof value === 'object' && value !== null
      ? Object.values(value).flatMap(stringsIn)
      : []

/**
 * The characters a reader gets from an entry: the strings of its frontmatter and its body, without addresses, comments
 * and the import and export blocks of an .mdx file, which hold code and table data.
 */
export function textLength({ data, body = '' }: ParsedEntry): number {
  return [...stringsIn(data), body.replace(mdxCode, '')]
    .join(' ')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim().length
}

export type Status = {
  locale: string
  total: number
  /** English entries without a file in this language, as `<collection>/<slug>`. */
  missing: string[]
  /** Where a translation no longer matches its English entry (lib/translations.ts, driftProblems). */
  drift: string[]
  /** Translations in Latin script with less than the minimum share of the English text. */
  short: string[]
}

type Entry = { collection: string; slug: string; locale: string }

function parsed(root: string, { collection, slug, locale }: Entry): ParsedEntry {
  const base = join(root, collection, locale === 'en' ? '' : locale, slug)
  const file = existsSync(`${base}.md`) ? `${base}.md` : `${base}.mdx`
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(readFileSync(file, 'utf8'))
  if (match === null) throw new Error(`${file}: no frontmatter`)
  const data = Bun.YAML.parse(match[1] ?? '') as ParsedEntry['data']
  return { data, body: match.input.slice(match[0].length) }
}

export function translationStatus(root: string): Status[] {
  const entries: Entry[] = [
    ...readContentIndex(root).map(({ section, id, locale }) => ({
      collection: section,
      slug: id,
      locale,
    })),
    ...readPillarIndex(join(root, 'pillar')).map(({ locale }) => ({
      collection: 'pillar',
      slug: 'guide',
      locale,
    })),
  ]
  const name = ({ collection, slug }: Entry) => `${collection}/${slug}`
  const english = entries.filter((entry) => entry.locale === 'en')
  return translatedLocales.map((locale) => {
    const present = new Set(entries.filter((entry) => entry.locale === locale).map(name))
    return {
      locale,
      total: english.length,
      missing: english.map(name).filter((entry) => !present.has(entry)),
      drift: english
        .filter((entry) => present.has(name(entry)))
        .flatMap((entry) =>
          driftProblems(parsed(root, entry), parsed(root, { ...entry, locale })).map(
            (problem) => `${locale}/${name(entry)}: ${problem}`,
          ),
        ),
      short: english
        .filter((entry) => latinLocales.has(locale) && present.has(name(entry)))
        .flatMap((entry) => {
          const share =
            textLength(parsed(root, { ...entry, locale })) / textLength(parsed(root, entry))
          return share < minimumShare
            ? [`${locale}/${name(entry)}: ${Math.floor(share * 100)} % of the English text`]
            : []
        }),
    }
  })
}

const counted = ({ locale, total, missing }: Status) =>
  `${locale}: ${total - missing.length} of ${total}`

/** What the command prints and exits with. */
export function report(statuses: Status[], args: string[]): { lines: string[]; code: number } {
  if (args.length === 0)
    return {
      lines: [
        ...statuses.map(counted),
        ...englishOnly.map(({ path, reason }) => `English only: ${path} (${reason})`),
        ...excepted.map(({ entry, reason }) => `Not checked: ${entry} (${reason})`),
      ],
      code: 0,
    }
  const [flag, locale] = args
  const status = statuses.find((found) => found.locale === locale)
  if (flag !== '--complete' || args.length !== 2 || status === undefined)
    return {
      lines: [`usage: translation-status.ts [--complete ${translatedLocales.join('|')}]`],
      code: 2,
    }
  const held = (problem: string) =>
    !excepted.some(({ entry }) => problem === entry || problem.startsWith(`${locale}/${entry}:`))
  const problems = [
    ...status.missing.filter(held).map((entry) => `missing: ${entry}`),
    ...status.drift.filter(held),
    ...status.short.filter(held),
  ]
  return { lines: [counted(status), ...problems], code: problems.length > 0 ? 1 : 0 }
}

if (import.meta.main) {
  const root = join(import.meta.dir, '..', 'src', 'content')
  const { lines, code } = report(translationStatus(root), process.argv.slice(2))
  console.log(lines.join('\n'))
  process.exitCode = code
}
