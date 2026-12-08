import { afterAll, beforeAll, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { linkOf } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

test('an invite link carries the password in its fragment; without it the room asks once', async () => {
  const world = createWorld({ code: 'blue sky' })
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.4',
    profile: 'Ann',
    hash: encodeURIComponent('blue sky'),
  })
  expect(ann.byId('status').dataset['status']).toBe('live')
  expect(linkOf(ann)).toBe(`http://test.example/room/${ADDRESS}#blue%20sky`)
  expect(ann.byId('access-code').textContent).toBe('blue sky')

  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.5', profile: 'Ben' })
  expect(ben.byId('status').dataset['status']).toBe('locked')
  expect(ben.maybeById('code-refused')).toBeNull()
  expect(ben.maybeById('invite')).toBeNull()
  await ben.type(ben.byId('code-input'), 'nope')
  await ben.submit(ben.byId('code-submit'))
  expect(ben.byId('code-refused').textContent).toBe(
    'That password is not right. Check it and try again.',
  )
  expect(ben.container.textContent).not.toContain('Test room')
  expect(ben.container.textContent).not.toContain('Ann')
  await ben.type(ben.byId('code-input'), 'Blue Sky')
  await ben.submit(ben.byId('code-submit'))
  expect(ben.byId('status').dataset['status']).toBe('live')
  await ann.unmount()
  await ben.unmount()
})

test('a fragment with a broken escape is no password: the room shows the field', async () => {
  const world = createWorld({ code: 'blue sky' })
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.50',
    profile: 'Ann',
    hash: 'blue%E0%A4%A',
  })
  expect(ann.byId('status').dataset['status']).toBe('locked')
  expect(ann.byId('code-input')).toBeDefined()
  expect(ann.maybeById('code-refused')).toBeNull()
  await ann.unmount()
})

test('after five wrong passwords the locked screen says when to try again', async () => {
  const world = createWorld({ code: 'blue sky' })
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.51',
    profile: 'Ann',
  })
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    await ann.type(ann.byId('code-input'), `wrong ${attempt}`)
    await ann.submit(ann.byId('code-submit'))
  }
  expect(ann.byId('code-paused').textContent).toMatch(/Try again in \d+ seconds/)
  expect(ann.maybeById('code-refused')).toBeNull()
  expect((ann.byId('code-submit') as HTMLButtonElement).disabled).toBe(true)
  for (let second = 0; second < 61; second += 1) await world.advance(1_000)
  expect(ann.maybeById('code-paused')).toBeNull()
  await ann.type(ann.byId('code-input'), 'blue sky')
  await ann.submit(ann.byId('code-submit'))
  expect(ann.byId('status').dataset['status']).toBe('live')
  await ann.unmount()
})

test('a pause other people started says so, even for the right password', async () => {
  const world = createWorld({ code: 'blue sky' })
  const seats = []
  for (const [index, ip] of ['192.0.2.60', '192.0.2.61'].entries()) {
    const seat = await openSeat(world, { path: `/room/${ADDRESS}`, ip, profile: `P${index}` })
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      await seat.type(seat.byId('code-input'), `wrong ${attempt}`)
      await seat.submit(seat.byId('code-submit'))
    }
    seats.push(seat)
  }
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.62',
    profile: 'Ann',
    hash: encodeURIComponent('blue sky'),
  })
  expect(ann.byId('code-paused').textContent).toMatch(/Try again in \d+ seconds/)
  expect(ann.maybeById('code-refused')).toBeNull()
  for (const seat of [...seats, ann]) await seat.unmount()
})
