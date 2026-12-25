import { afterAll, beforeAll, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { unfoldSettings } from '../../../test/unfold.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { linkOf, refused, tooLong, saved, anywhere, table, cardOf, stateOf } =
  await import('../../../test/helpers.ts')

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

test('an invite link pasted into the locked screen is read, but not while new passwords pause', async () => {
  const world = createWorld({ code: 'blue sky' })
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.54',
    profile: 'Ann',
  })
  await ann.pasteLink('nope')
  expect(ann.byId('code-refused')).toBeDefined()
  for (let attempt = 2; attempt <= 5; attempt += 1) await ann.pasteLink(`wrong%20${attempt}`)
  expect(ann.byId('code-paused')).toBeDefined()
  await ann.pasteLink('blue%20sky')
  expect(ann.byId('status').dataset['status']).toBe('locked')
  for (let second = 0; second < 61; second += 1) await world.advance(1_000)
  await ann.pasteLink('blue%20sky')
  expect(ann.byId('status').dataset['status']).toBe('live')
  await ann.unmount()
})

test('Invite copies the link at once and says so; alone, the invitation is at the centre of the table', async () => {
  const world = createWorld()
  const shared: string[] = []
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.52',
    profile: 'Ann',
    share: async ({ url }) => void shared.push(url),
  })
  const link = `http://test.example/room/${ADDRESS}`
  expect(ann.byId('invite-center')).toBeDefined()
  expect(linkOf(ann)).toBe(link)

  await ann.click(ann.byId('invite'))
  expect(ann.copied).toEqual([link])
  expect(anywhere('invite-outcome').dataset['outcome']).toBe('copied')
  expect(anywhere('invite-panel').querySelector<HTMLInputElement>('input')?.value).toBe(link)
  expect(anywhere('invite-panel').querySelector('[data-testid="access-code"]')).toBeNull()
  // The icon says it for a moment.
  expect(ann.byId('invite-icon').dataset['copied']).toBe('true')
  await world.advance(1_500)
  expect(ann.byId('invite-icon').dataset['copied']).toBe('false')
  await ann.click(anywhere('invite-share'))
  expect(shared).toEqual([link])

  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.53', profile: 'Ben' })
  expect(ann.maybeById('invite-center')).toBeNull()
  expect(ben.maybeById('invite-center')).toBeNull()
  // Ben closes the tab: once the held seat is `gone`, Ann sits alone again.
  await ben.unmount()
  for (let step = 0; step < 14; step += 1) await world.advance(10_000)
  expect(ann.maybeById('invite-center')).not.toBeNull()
  await ann.unmount()
})

test('alone after the reveal the invitation gives way, so the gathered cards lie clear of it', async () => {
  const { seats, close } = await table(['Ann'], 1)
  const ann = seats[0]!
  expect(ann.byId('invite-center')).toBeDefined()
  await ann.click(cardOf(ann, '5'))
  // The invitation stands where the felt's Reveal would, so the round bar offers it.
  await ann.click(ann.byId('reveal'))
  expect(stateOf(ann)).toBe('revealed')
  expect(ann.maybeById('invite-center')).toBeNull()
  await close()
})

test('locking and booking a name go to the API with the seat secret', async () => {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.7',
    profile: 'Ann',
    fetch: saved,
  })
  await ann.click(ann.byId('open-settings'))
  await unfoldSettings(ann)
  await ann.type(anywhere('book-name'), 'team-alpha')
  await ann.submit(anywhere('book-name-submit'))
  await ann.click(anywhere('lock-generated'))
  await ann.click(anywhere('sign-out'))
  await ann.type(anywhere('lock-code'), '  blue sky  ')
  await ann.submit(anywhere('lock-typed'))
  const token = ann.env.store.seat.get(ADDRESS)
  expect(token).not.toBeNull()
  expect(ann.requests.map(({ url, method, body }) => ({ url, method, body }))).toEqual([
    {
      url: `http://test.example/api/rooms/${ADDRESS}/name`,
      method: 'PUT',
      body: { name: 'team-alpha' },
    },
    {
      url: `http://test.example/api/rooms/${ADDRESS}/access`,
      method: 'PUT',
      body: { access: 'locked', signOut: false },
    },
    {
      url: `http://test.example/api/rooms/${ADDRESS}/access`,
      method: 'PUT',
      body: { access: 'locked', signOut: true, code: 'blue sky' },
    },
  ])
  expect(
    ann.requests.every((request) => request.headers['authorization'] === `Bearer ${token}`),
  ).toBe(true)
  expect(anywhere('access-outcome').dataset['outcome']).toBe('saved')
  await ann.unmount()
})

test('a refused password and a refused name say different things; an unknown page offers the way back', async () => {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.10',
    profile: 'Ann',
    fetch: refused,
  })
  await ann.click(ann.byId('open-settings'))
  await unfoldSettings(ann)
  await ann.type(anywhere('book-name'), 'team-alpha')
  await ann.submit(anywhere('book-name-submit'))
  expect(anywhere('access-outcome').dataset['outcome']).toBe('invalid-name')
  await ann.type(anywhere('lock-code'), 'a')
  await ann.submit(anywhere('lock-typed'))
  const lockOutcome = anywhere('settings-sheet').querySelector<HTMLElement>(
    '[data-testid="access-outcome"]',
  )
  expect(lockOutcome?.dataset['outcome']).toBe('invalid-code')
  // The not-found page loads lazily: its module is awaited first, so the navigation renders it.
  await import('../lobby/not-found.tsx')
  await ann.navigate('/room/a/b/c')
  expect(ann.byId('back-to-rooms')).toBeDefined()
  expect(document.title).toBe('This page does not exist')
  await ann.unmount()
})

test('a value the route rejects for its length is the same answer as one the rule rejects', async () => {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.14',
    profile: 'Ann',
    fetch: tooLong,
  })
  await ann.click(ann.byId('open-settings'))
  await unfoldSettings(ann)
  await ann.type(anywhere('lock-code'), 'x'.repeat(300))
  await ann.submit(anywhere('lock-typed'))
  expect(anywhere('access-outcome').dataset['outcome']).toBe('invalid-code')
  await ann.unmount()
})
