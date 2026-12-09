/**
 * The table loads its result card lazily (packages/table: a host that passes no words for it never fetches basalt-ui's
 * table and charts). A server render that meets the lazy part before it has loaded writes the fallback in its place,
 * so before the page renders its islands this renders one revealed table, with the card, until the card's code has
 * loaded: from then on every server render of the table draws the card into the HTML. Build time only.
 */
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import type { ScriptFrame } from '@fpp/room-core/sim'
import { Table } from '@fpp/table'
import type { TableMessages } from '@fpp/table/contract'
import { SIZES } from './stage.tsx'

const TRIES = 50
const WAIT_MS = 10

/** React's mark of a boundary that a server render left to the browser. */
const LEFT_TO_THE_BROWSER = '<!--$!-->'

export async function warmTable(revealed: ScriptFrame, messages: TableMessages): Promise<void> {
  const table = createElement(Table, {
    view: revealed.view,
    now: revealed.now,
    size: SIZES.wide,
    preferences: { calm: true, reducedMotion: true, sound: false, theme: 'light' },
    messages,
    onIntent: () => {},
    effects: [],
  })
  for (let attempt = 0; attempt < TRIES; attempt += 1) {
    if (!renderToString(table).includes(LEFT_TO_THE_BROWSER)) return
    await new Promise((resolve) => setTimeout(resolve, WAIT_MS))
  }
  throw new Error(
    "the table's result card did not load at build time (components/landing/warm.tsx)",
  )
}
