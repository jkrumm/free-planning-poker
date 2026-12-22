import { describe, expect, test } from 'bun:test'
import { format, percent, readAt, tablesPeaks, weekChange } from '../src/components/stats/model.ts'
import { parseStats } from '../src/components/stats/contract.ts'
import { islands, outputRoot, readText, realOutputs, textOf, type Output } from './output.ts'
import fixture from './fixtures/stats.json'

// The page with JavaScript off is the built HTML: every figure and its date are text in it (docs/v9/UX.md, Insights).
const snapshot = parseStats(fixture)
if (snapshot === undefined) throw new Error('test/fixtures/stats.json is not a stats answer')

const fixtureOutputs: Output[] = ['fixture-production', 'fixture-beta']

describe.each(fixtureOutputs)('statistics page from the fixture snapshot, build %s', (output) => {
  const root = outputRoot(output)
  const html = () => readText(root, 'analytics.html')
  const visible = async () => textOf((await html()).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))

  test('every headline figure and the date of the figures are text in the HTML', async () => {
    const text = await visible()
    const { totals, weekOverWeek, consensusRate, tablesOpen } = snapshot
    const peaks = tablesPeaks(
      snapshot.tablesOpenByDay,
      snapshot.computedAt,
      weekOverWeek.workingDays,
      tablesOpen,
    )
    const figures = [
      format.number(totals.rounds),
      format.number(totals.estimates as number),
      'Estimates, all time',
      'spectators included',
      format.number(totals.consensusRounds),
      percent(consensusRate ?? 0),
      'All time',
      'Same days last week',
      // Every top card: this week, the percent against last week's same days, last week's value.
      ...(['rounds', 'votes', 'estimatorsNew'] as const).flatMap((metric) => [
        format.number(weekOverWeek.current[metric] as number),
        weekChange(weekOverWeek.current[metric], weekOverWeek.previous[metric]) as string,
        format.number(weekOverWeek.previous[metric] as number),
      ]),
      // The percents of the fixture's week, written out so the helper does not grade itself.
      '+13%',
      '−4%',
      '+10%',
      // The tables card: the most at once this week, its percent, and the tables open now.
      'Most tables at once this week',
      format.number(peaks.current),
      weekChange(peaks.current, peaks.previous) as string,
      'Open now',
      format.number(tablesOpen),
    ]
    expect(figures.filter((figure) => !text.includes(figure))).toEqual([])
    expect(text).toContain(readAt(snapshot.computedAt))
    // An attribute's name has no case in HTML, and React writes `dateTime`.
    expect((await html()).toLowerCase()).toContain(
      `datetime="${snapshot.computedAt.toLowerCase()}"`,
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
    const text = await visible()
    expect(text).not.toContain('teams had played')
    expect(text).not.toContain('asks once for fresh figures')
    // Votes, new users, rounds, then the most tables at once: the order of the cards on the first screen.
    const titles = [
      'Votes this week',
      'New users this week',
      'Rounds this week',
      'Most tables at once this week',
    ]
    const places = titles.map((title) => text.indexOf(title))
    expect(places.filter((place) => place < 0)).toEqual([])
    expect(places).toEqual(places.toSorted((a, b) => a - b))
    expect(text).not.toContain('Rooms created this week')
    // The time of the figures is printed once, beside the heading.
    expect(text.split(readAt(snapshot.computedAt))).toHaveLength(2)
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
    expect(directives.map((match) => match[1])).toEqual([
      'visible',
      'visible',
      'visible',
      'visible',
      'visible',
      'visible',
    ])
  })

  test('the history island is in the HTML as a loading card, with no figure of its own', async () => {
    const page = await html()
    const island = islands(page).find((markup) => markup.includes('data-stats="history"')) ?? ''
    // The history is read in the browser: the build holds no day of it, so no drawing and no total.
    const text = await visible()
    expect(text).toContain('History')
    expect(island).toMatch(/data-phase="loading"[^>]*>.*History/s)
  })
})

describe.each(fixtureOutputs)('retention on the statistics page, build %s', (output) => {
  test('the retention island is in the HTML as a loading card, with no figure of its own', async () => {
    const page = await readText(outputRoot(output), 'analytics.html')
    expect(page).toContain('data-stats="retention"')
    const text = textOf(page.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))
    expect(text).toContain('Returning users and rooms')
    expect(text).toContain('Reduce after 30 days of inactivity')
    expect(text.indexOf('Returning users and rooms')).toBeGreaterThan(text.indexOf('History'))
  })
})

describe.each(fixtureOutputs)('chart controls on the statistics page, build %s', (output) => {
  test.each([
    ['history', 'History', 'aria-label="Metric"'],
    ['retention', 'Returning users and rooms', 'Reduce after 30 days of inactivity'],
  ])('the %s control is inside its card, after the card title', async (island, title, control) => {
    const page = await readText(outputRoot(output), 'analytics.html')
    const marker = `data-stats="${island}"`
    const whole = islands(page).find((each) => each.includes(marker)) ?? ''
    const from = whole.indexOf(marker)
    const markup = whole.slice(from)
    expect(from).toBeGreaterThan(0)
    expect(markup.indexOf(control)).toBeGreaterThan(markup.indexOf(title))
  })
})

describe.each(fixtureOutputs)('cohorts on the statistics page, build %s', (output) => {
  test('the islands follow one order: history, votes per card, retention, cohorts, rounds by weekday and hour', async () => {
    const text = textOf(
      (await readText(outputRoot(output), 'analytics.html')).replace(
        /<(script|style)[\s\S]*?<\/\1>/g,
        ' ',
      ),
    )
    const order = [
      'History',
      'Votes per card, all time',
      'Returning users and rooms',
      'Users still voting',
      'Rounds by weekday and hour',
    ].map((title) => text.indexOf(title))
    expect(order.every((index) => index >= 0)).toBe(true)
    expect(order).toEqual(order.toSorted((a, b) => a - b))
  })

  test('the cohort grid and the hour chart say what they show in one plain line', async () => {
    const text = textOf(
      (await readText(outputRoot(output), 'analytics.html')).replace(
        /<(script|style)[\s\S]*?<\/\1>/g,
        ' ',
      ),
    )
    expect(text).toContain(
      'Of the people who first voted in a month, the share who voted again 1, 2 and up to 12 months later.',
    )
    expect(text).toContain('Hours are UTC; the voter’s own time zone is not recorded.')
  })

  test('the cohort island is in the HTML as a loading card after the retention, with no figure of its own', async () => {
    const page = await readText(outputRoot(output), 'analytics.html')
    expect(page).toContain('data-stats="cohorts"')
    const text = textOf(page.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))
    expect(text).toContain('Users still voting')
    expect(text.indexOf('Users still voting')).toBeGreaterThan(
      text.indexOf('Returning users and rooms'),
    )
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
