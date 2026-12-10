import { registerDom } from '@fpp/test-kit/dom'
import { expect, test } from 'bun:test'

registerDom()

test('a DOM value inspects as one line, however much hangs off it', () => {
  const seat = document.createElement('div')
  seat.setAttribute('data-testid', 'seat')
  document.body.append(seat, document.createTextNode('Ann'))
  // What React keeps on a mounted node: a graph that a full print would walk for minutes.
  const state: Record<string, unknown> = {}
  for (let index = 0; index < 200; index++) state[`key${index}`] = { seat, state }
  Object.assign(seat, { __reactFiber: state })

  expect(Bun.inspect(seat)).toBe('<div data-testid="seat">')
  expect(Bun.inspect(document.createElement('p'))).toBe('<p>')
  expect(Bun.inspect(document.body.lastChild)).toBe('[Text]')
  expect(Bun.inspect(document.querySelectorAll('div'))).toBe('[NodeList of 1]')
  expect(Bun.inspect(new Event('click'))).toBe('[Event]')
})
