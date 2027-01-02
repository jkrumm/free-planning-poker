import { beforeEach, describe, expect, test } from 'bun:test'
import {
  BEFORE_SEND_GLOBAL,
  beforeSend,
  beforeSendScript,
  umamiScriptTags,
  type SendPayload,
} from '../src/umami-script.ts'

const ID = '123e4567-e89b-42d3-a456-426614174000'

/** The hook as the page runs it: the inline script's text, evaluated alone. */
function shipped(): (type: string, payload: SendPayload) => SendPayload | false {
  const host: Record<string, unknown> = {}
  // oxlint-disable-next-line typescript/no-implied-eval -- the script under test is a string by design
  new Function('window', beforeSendScript())(host)
  return host[BEFORE_SEND_GLOBAL] as (type: string, payload: SendPayload) => SendPayload | false
}

describe.each([
  ['the function', beforeSend],
  ['the script as shipped', shipped()],
])('before-send, %s', (_name, hook) => {
  beforeEach(() => {
    delete (globalThis as { fppLastView?: unknown }).fppLastView
  })
  /** Every call has its own address, so no call is a repeat unless the test says so. */
  let n = 0
  const send = (url: string, extra: SendPayload = {}) => {
    const sent = hook('event', { url, referrer: `https://from.example/${++n}`, ...extra })
    return sent === false ? false : sent.url
  }
  const view = (url: string, referrer?: string) => hook('event', { url, referrer })

  test('a room path is /room/:slug, with no query and no fragment', () => {
    expect(send('/room/team-alpha#code')).toBe('/room/:slug')
    expect(send('/room/123456?x=1')).toBe('/room/:slug')
    expect(send('/room/team-alpha?x=1#blue%20sky')).toBe('/room/:slug')
    expect(send('/room/team-alpha/anything')).toBe('/room/:slug')
    expect(send('https://next.example/room/123456#code')).toBe('https://next.example/room/:slug')
  })

  test('a page that is no room keeps its path and loses its query and fragment', () => {
    expect(send('/')).toBe('/')
    expect(send('/guide?utm=x#top')).toBe('/guide')
    expect(send('/guide#top?utm_source=x')).toBe('/guide')
    expect(send('/room')).toBe('/room')
    expect(send('/room/new')).toBe('/room/new')
    expect(send('/roommate/x')).toBe('/roommate/x')
    expect(send('/rooms/x')).toBe('/rooms/x')
  })

  test('the three campaign fields are kept, in one order, and nothing else of the query', () => {
    expect(
      send('/?utm_campaign=spring-1&x=1&utm_medium=cpc&gclid=Cj0abc&utm_source=google_ads#top'),
    ).toBe('/?utm_source=google_ads&utm_medium=cpc&utm_campaign=spring-1')
    expect(send('https://next.example/guide?utm_medium=cpc&utm_term=poker')).toBe(
      'https://next.example/guide?utm_medium=cpc',
    )
  })

  test("v1's ?source= arrives as utm_source, unless utm_source is there", () => {
    expect(send('/?source=google_ads')).toBe('/?utm_source=google_ads')
    expect(send('/?source=google_ads&utm_source=newsletter')).toBe('/?utm_source=newsletter')
    expect(send('/?source=google_ads&utm_source=Not+Valid')).toBe('/')
  })

  test('a source may be a host name, which is how ChatGPT tags its visitors', () => {
    expect(send('/?utm_source=chatgpt.com')).toBe('/?utm_source=chatgpt.com')
    expect(send('/?source=news.example.co')).toBe('/?utm_source=news.example.co')
    const longest = `${'a'.repeat(36)}.com`
    expect(send(`/?utm_source=${longest}`)).toBe(`/?utm_source=${longest}`)
    expect(send(`/?utm_source=a${longest}`)).toBe('/')
  })

  test('a dotted value that is no plain host name leaves nothing, and only a source takes a dot', () => {
    for (const value of [
      'ChatGPT.com',
      'chatgpt.com/path',
      'chatgpt.com%2Fpath',
      'chatgpt.com%25',
      'someone.else%40example.com',
      '.com',
      'chatgpt.',
      'chatgpt..com',
      // an address made of numbers is no host name
      [9, 9, 9, 9].join('.'),
    ])
      expect(send(`/?utm_source=${value}`)).toBe('/')
    expect(send('/?utm_medium=chatgpt.com&utm_campaign=chatgpt.com')).toBe('/')
  })

  test('a gclid, an e-mail address, an upper-case or a long value leave nothing', () => {
    expect(send('/?gclid=Cj0abc')).toBe('/')
    expect(send('/?utm_source=someone@example.com')).toBe('/')
    expect(send('/?source=someone%40example.com')).toBe('/')
    expect(send('/?utm_campaign=Spring')).toBe('/')
    expect(send(`/?utm_medium=${'a'.repeat(41)}`)).toBe('/')
    expect(send(`/?utm_medium=${'a'.repeat(40)}`)).toBe(`/?utm_medium=${'a'.repeat(40)}`)
    expect(send('/?utm_source=')).toBe('/')
  })

  test('no room address keeps a query', () => {
    for (const path of ['/room', '/room/new']) {
      expect(send(`${path}?utm_source=google_ads`)).toBe(path)
      expect(send(`https://next.example${path}?source=google_ads`)).toBe(
        `https://next.example${path}`,
      )
    }
    expect(send('/room/team-alpha?utm_source=google_ads#code')).toBe('/room/:slug')
    expect(send('/Room/team-alpha?utm_source=google_ads')).toBe('/room/:slug')
  })

  test('a performance payload is cleaned like a view, and never cancelled', () => {
    const payload = () => ({ url: '/room/team-alpha#code', title: 'Team Alpha', lcp: 900 })
    for (let i = 0; i < 2; i++)
      expect(hook('performance', payload())).toMatchObject({
        url: '/room/:slug',
        title: 'Room',
        lcp: 900,
      })
  })

  test('a page view that repeats the last one with the same referrer is cancelled; an event never is', () => {
    expect(view('/room/new')).toMatchObject({ url: '/room/new' })
    expect(view('/room/team-alpha#code')).toMatchObject({ url: '/room/:slug' })
    expect(view('/room/team-alpha')).toBe(false)
    expect(view('/room/other', 'https://x.example/room/team-alpha')).toMatchObject({
      url: '/room/:slug',
    })
    expect(view('/room/other', 'https://x.example/room/team-alpha')).toBe(false)
    expect(view('/room/other', '/room/new')).toMatchObject({ url: '/room/:slug' })
    expect(hook('error', { url: '/room/other', referrer: '/room/new' })).toMatchObject({
      url: '/room/:slug',
    })
    expect(hook('error', { url: '/room/other', referrer: '/room/new' })).toMatchObject({
      url: '/room/:slug',
    })
    expect(hook('event', { url: '/room/other', name: 'vote_cast' })).toMatchObject({
      name: 'vote_cast',
    })
    expect(hook('event', { url: '/room/other', name: 'vote_cast' })).toMatchObject({
      name: 'vote_cast',
    })
  })

  test('the referrer is cleaned the same way', () => {
    expect(hook('event', { referrer: 'https://x.example/room/team-alpha#code' })).toMatchObject({
      referrer: 'https://x.example/room/:slug',
    })
    expect(hook('event', { referrer: 'https://search.example/?q=a#b' })).toMatchObject({
      referrer: 'https://search.example/',
    })
  })

  test('the title of a room, which is its name, becomes Room; another title stays', () => {
    expect(send('/room/team-alpha', { title: 'Team Alpha' })).toBe('/room/:slug')
    expect(
      hook('event', { url: '/room/team-alpha', title: 'Team Alpha', name: 'x' }),
    ).toMatchObject({ title: 'Room' })
    expect(hook('event', { url: '/guide', title: 'Guide' })).toMatchObject({ title: 'Guide' })
  })

  test('the payload is returned, with what the hook does not read untouched', () => {
    const payload = { url: '/room/x', name: 'room_created', data: { activity: 'poker' } }
    expect(hook('event', payload)).toEqual({
      url: '/room/:slug',
      referrer: undefined,
      title: 'Room',
      name: 'room_created',
      data: { activity: 'poker' },
    })
    expect(hook('identify', { data: { a: 1 } } as SendPayload)).toMatchObject({ url: undefined })
  })
})

describe('the script tags', () => {
  test('no website id, no tag', () => {
    expect(umamiScriptTags({ websiteId: undefined, domains: 'a.example' })).toBe('')
    expect(umamiScriptTags({ websiteId: ' ', domains: undefined })).toBe('')
  })

  test('the hook comes first, the tracker is deferred and names it, from our own origin', () => {
    const tags = umamiScriptTags({ websiteId: ID, domains: 'next.example, www.example' })
    expect(tags.startsWith(`<script>window.${BEFORE_SEND_GLOBAL}=`)).toBe(true)
    expect(tags).toContain(
      `<script defer src="/api/u/p.js" data-website-id="${ID}" data-tag="v9" data-domains="next.example,www.example" data-exclude-hash="true" data-performance="true" data-before-send="${BEFORE_SEND_GLOBAL}"></script>`,
    )
    expect(tags.indexOf('window.')).toBeLessThan(tags.indexOf('defer'))
    expect(tags).not.toContain('</script><script></script>')
  })

  test('a domain list is optional', () => {
    expect(umamiScriptTags({ websiteId: ID, domains: undefined })).not.toContain('data-domains')
  })

  test('a malformed id or domain list stops the build', () => {
    expect(() => umamiScriptTags({ websiteId: 'x" onload="y', domains: undefined })).toThrow()
    expect(() => umamiScriptTags({ websiteId: ID, domains: 'a.example"><script>' })).toThrow()
  })
})
