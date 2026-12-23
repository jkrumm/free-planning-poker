import { describe, expect, test } from 'bun:test'
import { parseJoin } from './address.ts'

describe('the join field', () => {
  test.each([
    ['482913', '482913', ''],
    [' 482 913 ', '482913', ''],
    ['4829 1357', '48291357', ''],
    // A v1 room's number of another length.
    ['12 34', '1234', ''],
    ['Team-Alpha', 'team-alpha', ''],
    ['https://free-planning-poker.com/room/team-alpha', 'team-alpha', ''],
    ['http://localhost/room/482913/?embed=1#Gr%C3%BCn%20%237', '482913', 'Gr%C3%BCn%20%237'],
    ['free-planning-poker.com/room/482913#abc', '482913', 'abc'],
    ['/room/482913', '482913', ''],
    // A v1 room's link, whose name the app maps as the importer does.
    ['https://free-planning-poker.com/room/team_alpha', 'team-alpha', ''],
  ])('%s opens %s', (input, slug, fragment) => {
    const target = parseJoin(input)
    expect([String(target?.slug), target?.fragment]).toEqual([slug, fragment])
  })

  test.each([
    '',
    '12-34',
    'ab',
    'new',
    'team alpha',
    'https://free-planning-poker.com/',
    'https://free-planning-poker.com/room/new',
    'https://free-planning-poker.com/room/482913/summary',
    'https://free-planning-poker.com/room/%',
  ])('%s opens nothing', (input) => {
    expect(parseJoin(input)).toBeUndefined()
  })
})
