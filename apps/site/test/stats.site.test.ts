import { describe, expect, test } from 'bun:test'
import {
  fill,
  format,
  highestPeak,
  readAt,
  topFigures,
  weekChange,
} from '../src/components/stats/model.ts'
import { parseStats } from '../src/components/stats/contract.ts'
import { statsStrings as words } from '../src/strings.stats.en.ts'
import { stats as german } from '../src/strings.stats.de.ts'
import {
  islands,
  listFiles,
  outputRoot,
  readText,
  realOutputs,
  textOf,
  type Output,
} from './output.ts'
import fixture from './fixtures/stats.json'

// The page with JavaScript off is the built HTML: every figure and its date are text in it (docs/v9/UX.md, Insights).
const snapshot = parseStats(fixture)
if (snapshot === undefined) throw new Error('test/fixtures/stats.json is not a stats answer')

const fixtureOutputs: Output[] = ['fixture-production', 'fixture-beta']

/** The text of a page without its scripts and styles. */
const visibleOf = (html: string) => textOf(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))

describe.each(fixtureOutputs)('statistics page from the fixture snapshot, build %s', (output) => {
  const root = outputRoot(output)
  const html = () => readText(root, 'analytics.html')
  const visible = async () => visibleOf(await html())

  test('every headline figure and the date of the figures are text in the HTML', async () => {
    const text = await visible()
    const { totals, weekOverWeek, last7, tablesOpen } = snapshot
    const figures = [
      // Every top card: the last seven complete days, their change, this week so far.
      ...topFigures.flatMap((metric) => [
        format.number(last7?.current[metric] as number),
        weekChange(last7?.current[metric], last7?.previous[metric]) as string,
        format.number(weekOverWeek.current[metric] as number),
      ]),
      // The percents of the fixture, written out so the helper does not grade itself.
      '+13%',
      '−4%',
      '+10%',
      'Seven days to Nov 29',
      words.figures.weekSoFar,
      words.figures.allTime,
      format.number(totals.votes),
      format.number(totals.rounds),
      format.number(totals.roomsCreated),
      // Who opened the app are more people than who voted, so their total has its own name.
      words.figures.openedApp,
      format.number(totals.users as number),
      words.figures.estimates,
      format.number(totals.estimates as number),
      words.figures.tablesOpen,
      format.number(tablesOpen),
      format.number(highestPeak(snapshot) as number),
    ]
    expect(figures.filter((figure) => !text.includes(figure))).toEqual([])
    expect(text).toContain(readAt(snapshot.computedAt))
    // An attribute's name has no case in HTML, and React writes `dateTime`.
    expect((await html()).toLowerCase()).toContain(
      `datetime="${snapshot.computedAt.toLowerCase()}"`,
    )
  })

  test('how closely teams agree, the shares and the busiest hour are text in the HTML', async () => {
    const page = await html()
    // Of 10,000 rounds 1,720 end on one card and 5,080 one apart.
    expect(await visible()).toContain('68%')
    expect(page).toContain('Same card: 17%; One apart: 51%; Two apart: 23%; Further: 9%')
    expect(page).toContain('2: 43%; 3–4: 24%; 5–6: 11%; 7–9: 8%; 10+: 2%')
    const peak = snapshot.heatmap.reduce((best, cell) => (cell.rounds > best.rounds ? cell : best))
    const hour = (value: number) => `${String(value % 24).padStart(2, '0')}:00`
    expect(await visible()).toContain(
      fill(words.when.peak, {
        day: words.when.weekdayNames[peak.weekday - 1] as string,
        from: hour(peak.hour),
        to: hour(peak.hour + 1),
      }),
    )
  })

  test('the start page, the statistics page and the answer of one build show one number', async () => {
    const answer = parseStats(JSON.parse(await readText(root, 'analytics.json')))
    const number = format.number(answer?.totals.estimates as number)
    expect(number).toBe(format.number(snapshot.totals.estimates as number))
    expect(textOf(await readText(root, 'index.html'))).toContain(number)
    expect(await visible()).toContain(number)
  })

  test('the page opens with the figures, with no text before them', async () => {
    const page = await html()
    const opening = page.slice(page.indexOf('</h1>'), page.indexOf('data-stats="figures"'))
    expect(opening.length).toBeGreaterThan(0)
    expect(opening).not.toMatch(/<p\b/)
    // The time of the figures is printed once, beside the heading.
    expect((await visible()).split(readAt(snapshot.computedAt))).toHaveLength(2)
  })

  test('the page answers in one order: used now, growing, who finds it, how teams estimate, who comes back, when', async () => {
    const page = await html()
    const places = [
      'figures',
      'history',
      'traffic',
      'agreement',
      'retention',
      'cohorts',
      'when',
    ].map((name) => page.indexOf(`data-stats="${name}"`))
    expect(places.every((place) => place > 0)).toBe(true)
    expect(places).toEqual(places.toSorted((a, b) => a - b))
    const titles = topFigures.map((key) => page.indexOf(`>${words.figures.titles[key]}<`))
    expect(titles.every((place) => place > 0)).toBe(true)
    expect(titles).toEqual(titles.toSorted((a, b) => a - b))
  })

  test('/analytics.json serves the snapshot the page was built from', async () => {
    expect(parseStats(JSON.parse(await readText(root, 'analytics.json')))).toEqual(snapshot)
  })

  test('the page carries Article and BreadcrumbList data', async () => {
    const page = await html()
    expect(page).toContain('"@type":"Article"')
    expect(page).toContain('"@type":"BreadcrumbList"')
    expect(page).toContain(`"dateModified":"2026-12-03T00:00:00.000Z"`)
  })

  test('every island hydrates when it is visible, never earlier', async () => {
    // The header's search is the layout's island, not the page's.
    const directives = [
      ...(await html()).matchAll(/<astro-island\b[^>]*\bclient="([a-z]+)"/g),
    ].filter(([tag]) => !tag.includes('component-export="SiteSearch"'))
    expect(directives.map((match) => match[1])).toEqual(Array(7).fill('visible'))
  })

  test.each([
    ['history', words.history.text, `aria-label="${words.history.metric}"`],
    ['history', words.history.text, `aria-label="${words.history.range}"`],
    ['traffic', words.traffic.text, words.traffic.countries],
    ['retention', words.retention.text, words.retention.reduce],
    ['cohorts', words.cohorts.text, words.cohorts.sub],
  ])(
    'the %s island is a loading card with its title, then %s and %s',
    async (name, title, part) => {
      // These series are read in the browser: the build holds no day of them, so no drawing and no total.
      const marker = `data-stats="${name}"`
      const whole = islands(await html()).find((markup) => markup.includes(marker)) ?? ''
      const markup = whole.slice(whole.indexOf(marker))
      expect(markup).toContain('data-phase="loading"')
      expect(markup.indexOf(title)).toBeGreaterThan(0)
      expect(markup.indexOf(part)).toBeGreaterThan(markup.indexOf(title))
    },
  )
})

describe('the statistics page in another language', () => {
  test('is built with its own words and formats, and linked from the header of its language', async () => {
    const root = outputRoot('fixture-production')
    const page = await readText(root, 'de/analytics.html')
    const text = visibleOf(page)
    for (const word of [
      german.figures.titles.estimatorsNew,
      german.history.text,
      german.traffic.text,
      german.agreement.text,
      german.retention.text,
      german.cohorts.text,
      german.when.text,
      '231.904',
    ])
      expect(text, word).toContain(word)
    for (const word of [words.history.text, words.traffic.text, words.agreement.text])
      expect(text).not.toContain(word)
    expect(page).toContain('href="/de/analytics"')
  })

  test('exists in all six on the beta build', async () => {
    const files = await listFiles(outputRoot('beta'))
    expect(files.filter((file) => /(?:^|\/)analytics\.html$/.test(file)).toSorted()).toEqual([
      'analytics.html',
      'de/analytics.html',
      'es/analytics.html',
      'fr/analytics.html',
      'pt-br/analytics.html',
      'zh/analytics.html',
    ])
  })
})

describe.each(realOutputs)('statistics page, build %s', (output) => {
  test('the page prints the time of the snapshot it serves', async () => {
    const root = outputRoot(output)
    const served = parseStats(JSON.parse(await readText(root, 'analytics.json')))
    expect(served).toBeDefined()
    expect(textOf(await readText(root, 'analytics.html'))).toContain(
      readAt(served?.computedAt ?? ''),
    )
  })
})
