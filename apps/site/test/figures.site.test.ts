// Our own figures: a page that prints one says which days it covers, and no Markdown types one (it names it, or imports it).
import { describe, expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createFormat } from 'basalt-ui'
import figures from '../src/data/figures.json'
import { outputRoot, readText, visibleText } from './output.ts'

const format = createFormat({ locale: 'en', timeZone: 'UTC' })
const content = join(import.meta.dir, '..', 'src', 'content')
const day = (iso: string) => format.date(iso as `${number}-${number}-${number}`)

/** The English entries: every Markdown file outside a language's folder, as `<collection>/<slug>`. */
async function englishSources(): Promise<{ name: string; text: string }[]> {
  const names = await readdir(content, { recursive: true })
  const english = names.filter((name) => /^[^/]+\/[^/]+\.mdx?$/.test(name)).toSorted()
  return Promise.all(
    english.map(async (name) => ({
      name: name.replace(/\.mdx?$/, ''),
      text: await readFile(join(content, name), 'utf8'),
    })),
  )
}

/** The pages that take a figure from figures.json: by import or token in the Markdown, and /data. */
async function figurePages(): Promise<string[]> {
  const using = (await englishSources())
    .filter(({ text }) => /lib\/(guide|data)-figures|\{\{(?!deck-)[\w-]+\}\}/.test(text))
    .map(({ name }) => (name === 'pillar/guide' ? 'guide' : name))
  return [...using, 'data']
}

/** How a figure of ours reads when somebody types it: its counts, the timed rounds, and agreement by voters. */
function typedPatterns(): RegExp[] {
  const cells = figures.figures.flatMap((figure) =>
    figure.cells.map((cell) => ({ id: figure.id, ...cell })),
  )
  const counts = cells.flatMap((cell) =>
    'count' in cell && cell.count !== undefined ? [cell.count, cell.total] : [],
  )
  const large = [...new Set(counts.filter((count) => (count ?? 0) >= 500))] as number[]
  const times = cells.flatMap((cell) =>
    cell.id === 'duration' && 'value' in cell ? [cell.value as number] : [],
  )
  const agreement = cells.flatMap((cell) =>
    cell.id.startsWith('consensus') && 'value' in cell && cell.count !== undefined
      ? [Math.round(((cell.value as number) / cell.count) * 100)]
      : [],
  )
  return [
    ...large.map((count) => new RegExp(`\\b(${count}|${format.number(count)})\\b`)),
    ...times.map((time) => new RegExp(`\\b${time}[ -]?(s\\b|seconds?\\b)`)),
    ...agreement.map(
      (share) =>
        new RegExp(
          `(agree|same card|voters).*\\b${share} ?%|\\b${share} ?%.*(agree|same card|voters)`,
          'i',
        ),
    ),
  ]
}

describe('our figures', () => {
  test('the two posts that quote our record read it', async () => {
    const pages = await figurePages()
    expect(pages).toContain('blog/how-long-should-a-planning-poker-round-take')
    expect(pages).toContain('blog/team-never-agrees-on-an-estimate')
  })

  test('every page with a figure prints the period it covers', async () => {
    const root = outputRoot('beta')
    for (const page of await figurePages()) {
      const text = visibleText(await readText(root, `${page}.html`))
      expect(text, page).toContain(day(figures.period.from))
      expect(text, page).toContain(day(figures.period.to))
    }
  })

  test('no English Markdown types one', async () => {
    const patterns = typedPatterns()
    const typed = (await englishSources()).flatMap(({ name, text }) =>
      text
        .split('\n')
        .flatMap((line) =>
          patterns.filter((pattern) => pattern.test(line)).map((pattern) => `${name}: ${pattern}`),
        ),
    )
    expect(typed).toEqual([])
  })
})
