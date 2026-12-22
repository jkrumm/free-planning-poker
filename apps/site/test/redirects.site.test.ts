import { describe, expect, test } from 'bun:test'
import { listFiles, outputRoot, readText, realOutputs } from './output.ts'

/** The Location a path is sent to, matched as Workers static assets match it: `:name` is one segment, never a slash. */
function redirected(file: string, path: string): string | undefined {
  for (const line of file.trim().split('\n')) {
    const [from = '', to = '', status] = line.split(' ')
    expect(status, line).toBe('301')
    const match = new RegExp(`^${from.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`).exec(path)
    if (match)
      return Object.entries(match.groups ?? {}).reduce(
        (target, [name, value]) => target.replace(`:${name}`, value),
        to,
      )
  }
  return undefined
}

describe.each(realOutputs)('v1 addresses, build %s', (output) => {
  test('every page under /en is sent to the page without the prefix', async () => {
    const root = outputRoot(output)
    const rules = await readText(root, '_redirects')
    const pages = (await listFiles(root))
      .filter((file) => file.endsWith('.html') && file !== '404.html')
      .map((file) => (file === 'index.html' ? '' : file.slice(0, -'.html'.length)))
    expect(redirected(rules, '/en')).toBe('/')
    expect(redirected(rules, '/en/')).toBe('/')
    for (const page of pages.filter((entry) => entry !== '')) {
      expect(redirected(rules, `/en/${page}`), page).toBe(`/${page}`)
      expect(redirected(rules, `/en/${page}/`), page).toBe(`/${page}`)
    }
  })

  test('the guides index is sent to the guide, in each language, and its pages stay', async () => {
    const rules = await readText(outputRoot(output), '_redirects')
    expect(redirected(rules, '/guides')).toBe('/guide')
    expect(redirected(rules, '/guides/')).toBe('/guide')
    expect(redirected(rules, '/de/guides')).toBe('/de/guide')
    expect(redirected(rules, '/guides/decks')).toBeUndefined()
  })

  test('no address under /en leads to another host', async () => {
    const rules = await readText(outputRoot(output), '_redirects')
    expect(redirected(rules, '/en//example.com')).toBeUndefined()
    expect(redirected(rules, '/en///example.com')).toBeUndefined()
  })

  test("the picture of v1's link previews is served at its address", async () => {
    expect(await listFiles(outputRoot(output))).toContain('free-planning-poker.jpg')
  })
})
