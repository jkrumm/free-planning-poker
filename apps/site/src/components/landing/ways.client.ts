/**
 * The ways in, wired in the browser (docs/v9/UX.md, The marketing site): the join field opens the room it names or
 * says what to type, "Back to" lists this device's last rooms, and every way in counts one `landing_cta` through the
 * telemetry facade with where it was clicked and which way it took (no slug, no password); the way past the game's
 * round also counts `demo_skip_to_room`. Without JavaScript the join
 * form goes to `/room`, where the room's own join field is, and the "Back to" block stays hidden.
 * Astro emits it as a module file the page loads at first paint, sharing the room's value parsers with the islands;
 * it is no island (test/script-allowlist.ts lists it).
 */
import { track } from '@fpp/telemetry/browser'
import { UMAMI_EVENT } from '@fpp/telemetry/umami'
import { strings } from '../../strings.en.ts'
import { joinHref, parseJoin, RECENT_KEY, recentRooms } from './ways.ts'

type Where = 'hero' | 'header' | 'features' | 'footer'

/** The header, the close, the hero (its ways in and the demo), or the page's sections below them. */
const whereOf = (element: Element): Where =>
  element.closest('header') !== null
    ? 'header'
    : element.closest('[data-cta="footer"]') !== null
      ? 'footer'
      : element.closest('[data-ways], [data-hero]') !== null
        ? 'hero'
        : 'features'

/** A browser in private mode may refuse storage: then this device has no rooms to show. */
function stored(): string | null {
  try {
    return window.localStorage.getItem(RECENT_KEY)
  } catch {
    return null
  }
}

/**
 * One listener for every start link, so the one the game shows after its round counts too. The game's way past its
 * round counts `demo_skip_to_room` besides: here, because a tap can follow it before the game's island is awake.
 */
function wireStart(page: Document) {
  page.addEventListener('click', (event) => {
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>(`a[href="${strings.start.href}"]`)
        : null
    if (link === null) return
    track(UMAMI_EVENT.landingCta, { location: whereOf(link), way: 'start' })
    if (link.hasAttribute('data-demo-skip')) track(UMAMI_EVENT.demoSkipToRoom, {})
  })
}

function wireJoin(page: Document) {
  const form = page.querySelector<HTMLFormElement>('[data-join] form')
  const input = form?.querySelector<HTMLInputElement>('input[name="join"]')
  const error = page.querySelector<HTMLElement>('[data-join-error]')
  if (!form || !input || !error) return
  const clear = () => {
    error.hidden = true
    input.removeAttribute('aria-invalid')
    input.setAttribute('aria-describedby', input.dataset['describedby'] ?? '')
  }
  input.dataset['describedby'] = input.getAttribute('aria-describedby') ?? ''
  input.addEventListener('input', clear)
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const target = parseJoin(input.value)
    if (target === undefined) {
      error.hidden = false
      input.setAttribute('aria-invalid', 'true')
      input.setAttribute(
        'aria-describedby',
        `${error.id} ${input.dataset['describedby'] ?? ''}`.trim(),
      )
      input.focus()
      return
    }
    track(UMAMI_EVENT.landingCta, { location: 'hero', way: 'join' })
    window.location.assign(joinHref(target))
  })
}

/**
 * "Back to …", its rooms and the link to all of them show only on a device that has rooms; a first visit and a page
 * without JavaScript show none of the block.
 */
function wireBack(page: Document) {
  const list = page.querySelector<HTMLElement>('[data-back-list]')
  if (!list) return
  const rooms = recentRooms(stored(), Date.now())
  if (rooms.length === 0) return
  for (const room of rooms) {
    const item = page.createElement('li')
    const link = page.createElement('a')
    link.href = room.href
    link.textContent = room.name
    link.addEventListener('click', () =>
      track(UMAMI_EVENT.landingCta, { location: 'hero', way: 'back' }),
    )
    item.append(link)
    list.append(item)
  }
  for (const shown of page.querySelectorAll<HTMLElement>('[data-back-rooms]')) shown.hidden = false
}

/**
 * The pause control under the bento: a click sets `data-motion="reduced"` on the page's `main`, which stops every CSS
 * loop of the page (WCAG 2.2.2). It stores nothing and stays hidden until this script runs, so a page without JavaScript shows none.
 */
function wireMotion(page: Document) {
  const toggle = page.querySelector<HTMLButtonElement>('[data-motion-toggle]')
  const main = page.querySelector('main')
  if (!toggle || !main) return
  const pause = toggle.textContent ?? ''
  const play = toggle.dataset['play'] ?? ''
  toggle.hidden = false
  toggle.addEventListener('click', () => {
    const paused = toggle.getAttribute('aria-pressed') !== 'true'
    if (paused) main.setAttribute('data-motion', 'reduced')
    else main.removeAttribute('data-motion')
    toggle.setAttribute('aria-pressed', String(paused))
    toggle.textContent = paused ? play : pause
  })
}

wireStart(document)
wireJoin(document)
wireBack(document)
wireMotion(document)
