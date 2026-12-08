/** `/room`, the way back: the rooms this device visited, pin and remove, joining and the switcher. */
import type { Page } from '@playwright/test'
import { expect, test } from './room.ts'

/** The list asks the addresses every ten seconds; a change shows with the next round. */
const REFRESH = { timeout: 15_000 }

const rows = (page: Page) => page.getByTestId('recent-room')
const row = (page: Page, slug: string) =>
  page.locator(`[data-testid=recent-room][data-slug="${slug}"]`)
const slugs = (page: Page) =>
  rows(page).evaluateAll((all) => all.map((item) => item.getAttribute('data-slug') ?? ''))

/** A room of its own, opened by this page, which takes a seat in it. */
async function visit(page: Page, slug: string) {
  await page.goto(`/room/${slug}`)
  await expect(page.getByTestId('status')).toHaveAttribute('data-status', 'live')
}

async function create(page: Page, body: { readonly name?: string } = {}): Promise<string> {
  const response = await page.request.post('/api/rooms', { data: body })
  expect(response.status()).toBe(201)
  return ((await response.json()) as { slug: string }).slug
}

test('two visited rooms are listed newest first, and the count follows who is there', async ({
  room,
}) => {
  // oxlint-disable-next-line typescript/unbound-method -- the room fixture holds closures, none uses this
  const { seats, slug, join } = await room(1)
  const [owner] = seats
  if (owner === undefined) throw new Error('one seat')
  // A second tab of the same device: the first stays seated, so the count of its room is not a leaving seat's.
  const home = await owner.context.newPage()
  const second = await create(home)
  await visit(home, second)
  await home.goto('/room')
  await expect(rows(home)).toHaveCount(2)
  expect(await slugs(home)).toEqual([second, slug])
  const count = row(home, slug).getByTestId('recent-count')
  await expect(count).toHaveAttribute('data-count', '1', REFRESH)
  await join('Guest')
  await expect(count).toHaveAttribute('data-count', '2', REFRESH)
  // Nothing opened by itself in all that time.
  expect(new URL(home.url()).pathname).toBe('/room')
})

test('pin moves a room to the top; remove takes it off and undo brings it back', async ({
  room,
}) => {
  const { seats, slug } = await room(1)
  const [owner] = seats
  if (owner === undefined) throw new Error('one seat')
  const second = await create(owner.page)
  await visit(owner.page, second)
  await owner.page.goto('/room')
  await expect(rows(owner.page)).toHaveCount(2)

  await row(owner.page, slug).getByTestId('recent-pin').click()
  await expect(rows(owner.page).first()).toHaveAttribute('data-slug', slug)
  await row(owner.page, slug).getByTestId('recent-remove').click()
  await expect(rows(owner.page)).toHaveCount(1)
  await owner.page.getByTestId('recent-undo').click()
  await expect(rows(owner.page)).toHaveCount(2)
  await expect(rows(owner.page).first()).toHaveAttribute('data-slug', slug)
  await expect(rows(owner.page).first()).toHaveAttribute('data-pinned', 'true')
})

test('a room that answers late moves nothing under the finger', async ({ room }) => {
  const { seats } = await room(1)
  const [owner] = seats
  if (owner === undefined) throw new Error('one seat')
  const page = owner.page
  await visit(page, await create(page))
  // The two rows are drawn from the device at once; what their addresses answer arrives when the network does.
  const { promise: answered, resolve: answer } = Promise.withResolvers<void>()
  await page.route('**/api/rooms/*', async (route) => {
    await answered
    await route.continue()
  })
  await page.goto('/room')
  await expect(rows(page)).toHaveCount(2)
  await page.evaluate(() => document.fonts.ready)
  const join = page.getByTestId('join')
  const before = await join.boundingBox()
  answer()
  await expect(rows(page).getByTestId('recent-count')).toHaveCount(2)
  expect(await join.boundingBox()).toEqual(before)
})

test(
  'Start planning books a name; a full link, a spaced number and that name each open their room',
  { tag: '@smoke' },
  async ({ room }) => {
    const { seats, slug } = await room(1)
    const [owner] = seats
    if (owner === undefined) throw new Error('one seat')
    const page = owner.page
    const name = `home-${slug}`

    await page.goto('/room')
    await page.getByTestId('create-name').fill(name)
    await expect(page.getByTestId('create-name-state')).toHaveAttribute('data-state', 'free')
    await page.getByTestId('start').click()
    await expect(page).toHaveURL(new RegExp(`/room/${name}$`))
    await expect(page.getByTestId('status')).toHaveAttribute('data-status', 'live')

    const join = async (text: string) => {
      await page.goto('/room')
      await page.getByTestId('join-address').fill(text)
      await page.getByTestId('join').click()
      await expect(page.getByTestId('status')).toHaveAttribute('data-status', 'live')
      return new URL(page.url())
    }
    const link = await join(`${new URL(page.url()).origin}/room/${slug}#T%C3%BCr%20%231`)
    expect(link.pathname).toBe(`/room/${slug}`)
    expect(link.hash).toBe('#T%C3%BCr%20%231')
    expect((await join(`${slug.slice(0, 3)} ${slug.slice(3)}`)).pathname).toBe(`/room/${slug}`)
    expect((await join(name)).pathname).toBe(`/room/${name}`)
  },
)

test('Start planning holds its place while the name check is out', async ({ room }) => {
  const { seats, slug } = await room(1)
  const [owner] = seats
  if (owner === undefined) throw new Error('one seat')
  const page = owner.page
  const name = `hold-${slug}`
  // The name check asks GET /api/rooms/<name>; the test holds that answer until it has measured the button.
  let asked = (): void => {}
  const reached = new Promise<void>((resolve) => {
    asked = resolve
  })
  let answer = (): void => {}
  const released = new Promise<void>((resolve) => {
    answer = resolve
  })
  await page.route(`**/api/rooms/${name}`, async (route) => {
    asked()
    await released
    await route.continue()
  })

  await page.goto('/room')
  await page.getByTestId('create-name').fill(name)
  await reached
  const start = page.getByTestId('start')
  const held = await start.boundingBox()
  if (held === null) throw new Error('Start planning has no box')
  answer()
  await expect(page.getByTestId('create-name-state')).toHaveAttribute('data-state', 'free')
  expect(await start.boundingBox()).toEqual(held)
})

test('the switcher reaches the other room in two clicks', async ({ room }) => {
  const { seats, slug } = await room(1)
  const [owner] = seats
  if (owner === undefined) throw new Error('one seat')
  const second = await create(owner.page)
  await visit(owner.page, second)
  await owner.page.setViewportSize({ width: 390, height: 800 })
  await expect(owner.page.getByTestId('room')).toHaveAttribute('data-layout', 'narrow')

  await owner.page.getByTestId('switcher').click()
  const panel = owner.page.getByTestId('switcher-panel')
  await expect(panel.locator('[aria-current=page]')).toHaveAttribute('href', `/room/${second}`)
  await panel.locator(`[href="/room/${slug}"]`).click()
  await expect(owner.page).toHaveURL(new RegExp(`/room/${slug}$`))
  await expect(owner.page.getByTestId('status')).toHaveAttribute('data-status', 'live')
  await expect(panel).toHaveCount(0)
  // The other room is a frame of its own: nothing says the last room's address changed.
  await expect(owner.page.getByTestId('room-notice')).toHaveCount(0)
  // The new room's frame is still measured: it follows a width after the switch.
  await expect(owner.page.getByTestId('room')).toHaveAttribute('data-layout', 'narrow')
  await owner.page.setViewportSize({ width: 1400, height: 800 })
  await expect(owner.page.getByTestId('room')).toHaveAttribute('data-layout', 'wide')
})
