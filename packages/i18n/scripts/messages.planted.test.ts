/**
 * Faults planted into a copy of the catalogues, which the message check must find. Each test spawns lingui, so the file
 * is not in the unit tier: `make check` runs it, and `make check-fast` runs the check itself once.
 */
import { expect, test } from 'bun:test'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LANGUAGE_CODES, SOURCE_LANGUAGE } from '../src/languages.ts'
import { checkMessages } from './messages.ts'

type Tree = { readonly source: string; readonly de: string; readonly siteStrings: string }

/**
 * Checks a copy of the package and the room app's sources, with the real node_modules linked in: a tree to plant faults
 * in. Never the checkout, because extraction rewrites the catalogues while other test files load them.
 */
function plant(edit: (tree: Tree) => void, checked: (tree: Tree) => void = () => {}) {
  const root = mkdtempSync(join(tmpdir(), 'fpp-messages-'))
  const here = join(import.meta.dirname, '..')
  const packageDir = join(root, 'packages/i18n')
  cpSync(here, packageDir, {
    recursive: true,
    filter: (path) => !path.includes('node_modules'),
  })
  symlinkSync(join(here, 'node_modules'), join(packageDir, 'node_modules'))
  const sourceDir = join(root, 'apps/room/src')
  const real = join(here, '../../apps/room/src')
  cpSync(real, sourceDir, { recursive: true })
  const siteDir = join(root, 'apps/site/src')
  mkdirSync(siteDir, { recursive: true })
  const tree = {
    siteStrings: join(siteDir, 'strings.landing.en.ts'),
    source: join(sourceDir, 'features/home/start-form.tsx'),
    de: join(packageDir, 'locales/home/de.po'),
  }
  edit(tree)
  try {
    const problems = checkMessages({ packageDir, sourceDir, siteDir })
    checked(tree)
    return problems
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('the catalogue of the repository is true', () => {
  let before = ''
  const problems = plant(
    ({ de }) => {
      before = readFileSync(de, 'utf8')
    },
    // The check reads: it leaves the files as they were.
    ({ de }) => expect(readFileSync(de, 'utf8')).toBe(before),
  )
  expect(problems).toEqual([])
})

test('a message used in code and missing in the catalogue fails', () => {
  const problems = plant(({ source }) => {
    const code = readFileSync(source, 'utf8')
    writeFileSync(source, code.replace('{t`Start planning`}', '{t`Start planning now`}'))
  })
  expect(problems.some((problem) => problem.includes('out of date'))).toBe(true)
})

test.each(LANGUAGE_CODES.filter((code) => code !== SOURCE_LANGUAGE))(
  'a key missing in %s fails',
  (code) => {
    const problems = plant(({ de }) => {
      const catalogue = de.replace('de.po', `${code}.po`)
      const po = readFileSync(catalogue, 'utf8')
      writeFileSync(
        catalogue,
        po.replace(/(msgid "Start planning"\n)msgstr "[^"]*"/, '$1msgstr ""'),
      )
    })
    expect(problems).toEqual([`home/${code}.po: no ${code} translation for "Start planning"`])
  },
)

test('a catalogue only the check extracted is reported and removed again', () => {
  const catalogue = ({ de }: Tree) => join(de, '../../planted/en.po')
  const problems = plant(
    (tree) => {
      const feature = join(tree.source, '../../planted')
      mkdirSync(feature)
      writeFileSync(
        join(feature, 'planted.tsx'),
        "import { msg } from '@lingui/core/macro'\nexport const planted = msg`Planted`\n",
      )
    },
    (tree) => expect(existsSync(catalogue(tree))).toBe(false),
  )
  expect(problems.some((problem) => problem.startsWith('planted/en.po is out of date'))).toBe(true)
})

test('a literal text in a visible attribute fails', () => {
  const problems = plant(({ source }) => {
    const code = readFileSync(source, 'utf8')
    writeFileSync(source, code.replace('<form\n', '<form aria-label="Lobby"\n'))
  })
  expect(problems.some((problem) => problem.includes('aria-label="Lobby"'))).toBe(true)
})

test('a ruled-out word in a site strings file fails', () => {
  const problems = plant(({ siteStrings }) => {
    writeFileSync(siteStrings, "export const a = 'Type the access code'\n")
  })
  expect(problems).toEqual([
    'strings.landing.en.ts: "access code" is ruled out (docs/v9/glossary-i18n.md)',
  ])
})
