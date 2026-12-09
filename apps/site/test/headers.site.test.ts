import { expect, test } from 'bun:test'
import { listFiles, outputRoot, readText } from './output.ts'

// The rules of a _headers file: each path line with the header lines indented under it.
function rulesOf(text: string): Map<string, string[]> {
  const rules = new Map<string, string[]>()
  let path: string | undefined
  for (const line of text.split('\n')) {
    if (line.trim() === '' || line.startsWith('#')) continue
    if (!line.startsWith(' ')) {
      path = line.trim()
      rules.set(path, [])
    } else if (path !== undefined) rules.get(path)?.push(line.trim())
  }
  return rules
}

test('the beta build sets noindex on every path and detaches it nowhere', async () => {
  const text = await readText(outputRoot('beta'), '_headers')
  expect(rulesOf(text).get('/*')).toContain('X-Robots-Tag: noindex')
  expect(text).not.toMatch(/^\s*!\s*X-Robots-Tag/im)
})

// The headers a path gets: every rule whose path matches it, a splat matching any characters, as Workers static assets match it.
function headersFor(rules: Map<string, string[]>, path: string): string[] {
  const literal = (text: string) => text.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
  return [...rules]
    .filter(([rule]) => new RegExp(`^${rule.split('*').map(literal).join('.*')}$`).test(path))
    .flatMap(([, lines]) => lines)
}

test('the production build keeps its pages in search', async () => {
  const rules = rulesOf(await readText(outputRoot('production'), '_headers'))
  expect(headersFor(rules, '/')).not.toContain('X-Robots-Tag: noindex')
  expect(headersFor(rules, '/guide')).not.toContain('X-Robots-Tag: noindex')
})

test('the production build keeps every Markdown twin and llms.txt out of search', async () => {
  const root = outputRoot('production')
  const rules = rulesOf(await readText(root, '_headers'))
  const twins = (await listFiles(root)).filter(
    (file) => file.endsWith('.md') || file === 'llms.txt',
  )
  expect(twins).toContain('guide.md')
  expect(twins).toContain('llms.txt')
  for (const file of twins)
    expect(headersFor(rules, `/${file}`), file).toContain('X-Robots-Tag: noindex')
})
