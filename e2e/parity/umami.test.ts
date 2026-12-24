import { expect, test } from 'bun:test'
import { countSteps, markParityRequest, originOf, sessionActivity, STEPS } from './umami.ts'

const umami = { url: 'https://umami.example.com/', apiKey: 'k', websiteId: 'w' }

test('counts the page view of / and each event, and nothing else', () => {
  const counts = countSteps([
    { urlPath: '/', eventName: '' },
    { urlPath: '/', eventName: 'landing_cta' },
    { urlPath: '/room/:slug' },
    { urlPath: '/room/:slug', eventName: 'vote_cast' },
  ])
  expect(STEPS.map((step) => counts[step])).toEqual([1, 1, 0, 0, 0, 0, 1, 0])
})

test('reads the activity of the session with that screen', async () => {
  const asked: string[] = []
  const activity = await sessionActivity(umami, '1301x901', 1000, (url) => {
    asked.push(new URL(url).pathname)
    return Promise.resolve(
      Response.json(
        url.includes('/activity')
          ? [{ eventName: 'vote_cast' }]
          : {
              data: [
                { id: 'other', screen: '1x1' },
                { id: 's1', screen: '1301x901' },
              ],
            },
      ),
    )
  })
  expect(activity).toEqual([{ eventName: 'vote_cast' }])
  expect(asked).toEqual(['/api/websites/w/sessions', '/api/websites/w/sessions/s1/activity'])
})

test('a bare host becomes an https origin', () => {
  expect(originOf('umami.example.com')).toBe('https://umami.example.com')
  expect(originOf('http://127.0.0.1:3000/')).toBe('http://127.0.0.1:3000')
})

test('a refusal names the status only', async () => {
  await expect(
    sessionActivity(umami, '1x1', 0, () => Promise.resolve(new Response('', { status: 401 }))),
  ).rejects.toThrow("Umami's API answered 401")
})

test('marks a funnel request as parity traffic and changes nothing else', () => {
  const body = JSON.stringify({
    type: 'event',
    payload: {
      website: 'w',
      hostname: 'next.example.com',
      url: '/room/1',
      name: 'room_created',
      tag: 'v9',
      screen: '1301x901',
    },
  })
  expect(JSON.parse(markParityRequest(body))).toEqual({
    type: 'event',
    payload: {
      website: 'w',
      hostname: 'parity.test',
      url: '/room/1',
      name: 'room_created',
      tag: 'parity',
      screen: '1301x901',
    },
  })
})

test('a page view without a tag is marked too', () => {
  const body = JSON.stringify({
    type: 'pageview',
    payload: { website: 'w', hostname: 'next.example.com', url: '/' },
  })
  expect(JSON.parse(markParityRequest(body)).payload).toEqual({
    website: 'w',
    hostname: 'parity.test',
    url: '/',
    tag: 'parity',
  })
})
