/** `/room`, the way in: a new room under a booked name, and joining by link, number or name. */
import { expect, test } from './room.ts'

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
    await page.getByTestId('create-name-open').click()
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
