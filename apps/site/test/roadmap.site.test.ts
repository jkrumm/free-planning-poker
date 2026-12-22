import { BEFORE_SEND_GLOBAL, UMAMI_SCRIPT_SRC } from '@fpp/telemetry/umami-script'
import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { coming, plans } from '../src/data/next.ts'
import { leadParagraphs, parseChangelog } from '../src/lib/changelog.ts'
import { outputRoot, readText, realOutputs, sectionsOf, visibleText } from './output.ts'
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

const leadFile = new URL('lead.md', unreleased)
const lead = existsSync(leadFile) ? leadParagraphs(readFileSync(leadFile, 'utf8')) : []

// `coming` is kept by hand: a lead written after the release it named would print under that old version.
test('a pending lead is headed with a version newer than the newest release', () => {
  if (lead.length > 0) expect(Bun.semver.order(`${coming}.0`, newest)).toBe(1)
})

describe.each(realOutputs)('roadmap, build %s', (output) => {
  test('names the newest release of CHANGELOG.md as a heading', async () => {
    expect(newest).not.toBe('')
    expect(await readText(outputRoot(output), 'roadmap.html')).toContain(`>${newest}<`)
  })

  test('prints the pending lead under "Coming in", and no pending fragment', async () => {
    const html = await readText(outputRoot(output), 'roadmap.html')
    const section = sectionsOf(html).find(([heading]) => heading === `Coming in ${coming}`)
    expect(section?.[1]).toBe(lead.length > 0 ? lead.join(' ') : undefined)
    const page = visibleText(html)
    const released = readFileSync(new URL('../../../CHANGELOG.md', import.meta.url), 'utf8')
    expect(pendingBodies.filter((body) => !released.includes(body) && page.includes(body))).toEqual(
      [],
    )
  })

  test('is short: under 700 words, no observer seat', async () => {
    const page = visibleText(await readText(outputRoot(output), 'roadmap.html'))
    expect(page.split(' ').length).toBeLessThan(700)
    expect(page).not.toMatch(/observer/i)
  })

  test('shows at most twelve notes of the newest release, older ones one line each', async () => {
    const html = await readText(outputRoot(output), 'roadmap.html')
    const releases = /<h2[^>]*>Releases<\/h2>([\s\S]*?)<h2/.exec(html)?.[1] ?? ''
    const [newestMarkup = '', olderMarkup = ''] = releases.split('</section>')
    const notes = newestMarkup.match(/<li[\s>]/g)?.length ?? 0
    expect(notes).toBeGreaterThan(0)
    expect(notes).toBeLessThanOrEqual(12)
    expect(olderMarkup).toMatch(/<li[\s>]/)
    expect(olderMarkup).not.toMatch(/<(h3|h4)[\s>]/)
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

  test('names every plan of next.ts, in its group, and says none has a date', async () => {
    const html = await readText(outputRoot(output), 'roadmap.html')
    const [, text = ''] = sectionsOf(html).find(([heading]) => heading === 'What is next') ?? []
    expect(plans.map((group) => group.title)).toEqual(['Next', 'Later', 'Maybe'])
    expect(plans.flatMap((group) => group.items)).toHaveLength(10)
    expect(text).toContain('None of them has a date.')
    for (const group of plans) {
      expect(html).toMatch(new RegExp(`<h3[^>]*>${group.title}</h3>`))
      for (const item of group.items) expect(text).toContain(`${item.title} ${item.summary}`)
    }
  })
})
