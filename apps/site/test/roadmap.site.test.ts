import { BEFORE_SEND_GLOBAL, UMAMI_SCRIPT_SRC } from '@fpp/telemetry/umami-script'
import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { coming, next } from '../src/data/next.ts'
import { parseChangelog } from '../src/lib/changelog.ts'
import { outputRoot, readText, realOutputs, textOf } from './output.ts'
import { executableIn, isSearchIsland } from './scripts.ts'

const newest =
  parseChangelog(readFileSync(new URL('../../../CHANGELOG.md', import.meta.url), 'utf8'))[0]
    ?.version ?? ''

const unreleased = new URL('../../../.changes/unreleased/', import.meta.url)
const pendingBodies = readdirSync(unreleased)
  .filter((name) => name.endsWith('.yaml'))
  .map((name) => {
    const { body } = Bun.YAML.parse(readFileSync(new URL(name, unreleased), 'utf8')) as {
      body: string
    }
    return body
      .replace(/\s+/g, ' ')
      .replace(/ ([.,;:])/g, '$1')
      .trim()
  })

// `coming` is kept by hand: a fragment that lands after the release it named would print under that old version.
test('the pending notes are headed with a version newer than the newest release', () => {
  if (pendingBodies.length > 0) expect(Bun.semver.order(`${coming}.0`, newest)).toBe(1)
})

describe.each(realOutputs)('roadmap, build %s', (output) => {
  test('names the newest release of CHANGELOG.md as a heading', async () => {
    expect(newest).not.toBe('')
    expect(await readText(outputRoot(output), 'roadmap.html')).toContain(`>${newest}<`)
  })

  test('prints every pending fragment under "Coming in", only while one is pending', async () => {
    const html = await readText(outputRoot(output), 'roadmap.html')
    const coming = /<h2[^>]*>Coming in [^<]*<\/h2>([\s\S]*?)<h2/.exec(html)?.[1]
    expect(coming !== undefined).toBe(pendingBodies.length > 0)
    const printed = [...(coming ?? '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((match) =>
      textOf(match[1] ?? ''),
    )
    expect(printed.toSorted()).toEqual(pendingBodies.toSorted())
  })

  test('links no commit', async () => {
    const html = await readText(outputRoot(output), 'roadmap.html')
    expect(html).not.toContain('github.com/jkrumm/free-planning-poker/commit/')
  })

  test('ships no script of its own', async () => {
    const html = await readText(outputRoot(output), 'roadmap.html')
    // On every page: the two inline scripts of basalt-ui's head (theme boot, header and switch), the header search's
    // island and, in a build with a website id, Umami's two tags (scripts.site.test.ts).
    expect(
      executableIn('roadmap.html', html).filter(
        (found) =>
          !found.includes('var d=document') &&
          !isSearchIsland(found) &&
          !found.includes(BEFORE_SEND_GLOBAL) &&
          !found.includes(UMAMI_SCRIPT_SRC),
      ),
    ).toEqual([])
  })

  test('names every item of next.ts with its sentence', async () => {
    const html = await readText(outputRoot(output), 'roadmap.html')
    for (const item of next) {
      expect(html).toContain(item.title)
      expect(html).toContain(item.summary)
    }
  })
})
