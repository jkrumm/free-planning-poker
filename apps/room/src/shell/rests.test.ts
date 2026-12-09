import { describe, expect, test } from 'bun:test'
import { restsOf } from './rests.ts'

describe('where the Room sheet rests', () => {
  test('the result opens at a third where a third still holds a summary and two rows', () => {
    expect(restsOf('result', false, 844)).toEqual(['third', 'half', 'full'])
    expect(restsOf('result', false, 932)).toEqual(['third', 'half', 'full'])
  })

  test('the result opens at half on a screen whose third holds less than one row', () => {
    expect(restsOf('result', false, 640)).toEqual(['half', 'full'])
    expect(restsOf('result', false, 568)).toEqual(['half', 'full'])
  })

  test('a room not measured yet keeps the third', () => {
    expect(restsOf('result', false, 0)).toEqual(['third', 'half', 'full'])
  })

  test('the people, the other panels and a phone on its side keep their rests', () => {
    expect(restsOf('people', false, 640)).toEqual(['half', 'full'])
    expect(restsOf('topics', false, 844)).toEqual(['full'])
    expect(restsOf('result', true, 844)).toEqual(['full'])
  })
})
