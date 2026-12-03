/**
 * The feedback form sends its text through the API's feedback route to the factory's door, once, and the door gets
 * neither the room's address nor a display name. The door is a stub of the native run (door.ts).
 */
import { expect, test } from './room.ts'

const DOOR = process.env['E2E_FEEDBACK_DOOR']

type Received = {
  readonly path: string
  readonly authorization: string | null
  readonly body: string
}

const received = async (): Promise<Received[]> => {
  const response = await fetch(`${DOOR}/received`)
  return (await response.json()) as Received[]
}

test.describe('the feedback form', () => {
  test.skip(
    DOOR === undefined,
    'the native run starts the factory door; the image run does not yet',
  )

  test('a sent text reaches the door once, without the room address or a display name', async ({
    room,
  }) => {
    const { seats, slug } = await room(1, { names: ['Dana Marker'] })
    const [dana] = seats
    if (dana === undefined) throw new Error('one seat')
    await dana.page.getByTestId('feedback-title').fill('The card is small on a phone')
    await dana.page.getByTestId('feedback-text').fill('Tiles overlap below 360 px')
    await dana.page.getByTestId('feedback-send').click()
    await expect(dana.page.getByTestId('feedback-sent')).toBeVisible()

    await expect.poll(received).toHaveLength(1)
    const [sent] = await received()
    if (sent === undefined) throw new Error('the door got no message')
    expect(sent.path).toBe('/feedback/free-planning-poker')
    expect(sent.authorization).toBe('Bearer e2e-door-token')
    expect(sent.body).not.toContain(slug)
    expect(sent.body).not.toContain('Dana Marker')
    expect(JSON.parse(sent.body)).toEqual({
      title: 'The card is small on a phone',
      text: 'Tiles overlap below 360 px',
      version: expect.any(String),
      route: '/room',
    })
  })
})
