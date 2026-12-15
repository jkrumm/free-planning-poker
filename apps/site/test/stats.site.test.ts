import { describe, expect, test } from 'bun:test'
import { change, format, percent, readAt } from '../src/components/stats/model.ts'
import { parseStats } from '../src/components/stats/contract.ts'
import { outputRoot, readText, realOutputs, textOf, type Output } from './output.ts'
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
    const figures = [
      format.number(totals.rounds),
      format.number(totals.votes),
      format.number(totals.consensusRounds),
      percent(consensusRate ?? 0),
      format.number(tablesOpen),
      format.number(Math.max(...snapshot.tablesOpenByDay.map((one) => one.peak))),
      ...(['rounds', 'votes'] as const).flatMap((metric) => [
        format.number(weekOverWeek.current[metric]),
        change(weekOverWeek.change[metric]) ?? '',
      ]),
      // New users: this week and its change, then last week's same days as the footer (the answer has no total).
      format.number(weekOverWeek.current.estimatorsNew as number),
      change(weekOverWeek.change.estimatorsNew as number) as string,
      'Same days last week',
      format.number(weekOverWeek.previous.estimatorsNew as number),
    ]
    expect(figures.filter((figure) => !text.includes(figure))).toEqual([])
    expect(text).toContain(readAt(snapshot.computedAt))
    // An attribute's name has no case in HTML, and React writes `dateTime`.
    expect((await html()).toLowerCase()).toContain(
      `datetime="${snapshot.computedAt.toLowerCase()}"`,
    )
  })

  test('the page opens with the figures, with no text before them', async () => {
    const page = await html()
    const opening = page.slice(page.indexOf('</h1>'), page.indexOf('data-stats="figures"'))
    expect(opening.length).toBeGreaterThan(0)
    expect(opening).not.toMatch(/<p\b/)
    const text = await visible()
    expect(text).not.toContain('teams had played')
    expect(text).not.toContain('asks once for fresh figures')
    // Votes, new users, rounds, then the tables open: the order of the cards on the first screen.
    const titles = ['Votes this week', 'New users this week', 'Rounds this week', 'Tables open now']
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
    const directives = [...(await html()).matchAll(/<astro-island\b[^>]*\bclient="([a-z]+)"/g)]
    expect(directives.map((match) => match[1])).toEqual([
      'visible',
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
    expect(page).toContain('data-stats="history"')
    // The history is read in the browser: the build holds no day of it, so no drawing and no total.
    const text = await visible()
    expect(text).toContain('History')
    expect(page).toMatch(/data-phase="loading"[^>]*>(?:(?!<\/astro-island>).)*History/s)
  })
})

describe.each(fixtureOutputs)('retention on the statistics page, build %s', (output) => {
  test('the retention island is in the HTML as two loading cards, with no figure of its own', async () => {
    const page = await readText(outputRoot(output), 'analytics.html')
    expect(page).toContain('data-stats="retention"')
    const text = textOf(page.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))
    expect(text).toContain('Returning users and rooms')
    expect(text).toContain('Returning share per week')
    expect(text).toContain('Reduce after 30 days of inactivity')
    expect(text.indexOf('Returning users and rooms')).toBeGreaterThan(text.indexOf('History'))
  })
})

describe.each(fixtureOutputs)('cohorts on the statistics page, build %s', (output) => {
  test('the cohort island is in the HTML as a loading card after the retention, with no figure of its own', async () => {
    const page = await readText(outputRoot(output), 'analytics.html')
    expect(page).toContain('data-stats="cohorts"')
    const text = textOf(page.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))
    expect(text).toContain('Users still voting')
    expect(text.indexOf('Users still voting')).toBeGreaterThan(
      text.indexOf('Returning share per week'),
    )
    expect(text.indexOf('Users still voting')).toBeLessThan(text.indexOf('Rounds per week'))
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
