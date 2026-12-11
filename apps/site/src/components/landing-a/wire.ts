/**
 * The messages beside challenger A's table: what one seat received in a local room of the API (src/data/reveal-capture.json,
 * the round of the landing page's `roundScript`), from the first vote to the reveal, each with the frame of the table's
 * round it arrives with. The round id is cut to its first eight characters and the reveal's result record to an
 * ellipsis, so a line fits the log; nothing else changes. Build time only: the island gets the lines as props.
 */
import { capture, cardsIn } from '../../lib/reveal-capture.ts'

export type WireLine = {
  readonly key: string
  readonly kind: 'vote' | 'ack' | 'reveal'
  /** The frame of the round (frames.ts, `reveal`) the line arrives with: the nth vote with frame n. */
  readonly at: number
  /** The message as the socket carried it. */
  readonly text: string
  /** How many cards it carries. */
  readonly cards: number
}

const shortRound = (text: string) =>
  text.replace(/"round":"([0-9a-f]{8})[0-9a-f-]+"/, '"round":"$1…"')

export function wireLines(): WireLine[] {
  const lines: WireLine[] = []
  let votes = 0
  for (const frame of capture.before) {
    if (frame.frame === 'evt' && frame.type === 'poker.voted') {
      votes += 1
      lines.push({
        key: `evt-${frame.seq}`,
        kind: 'vote',
        at: votes,
        text: shortRound(JSON.stringify(frame)),
        cards: cardsIn(frame).length,
      })
    }
    // The acknowledgement of the viewer's own vote: by id, without the card it sent.
    if (frame.frame === 'ack' && votes > 0)
      lines.push({
        key: `ack-${frame.id}`,
        kind: 'ack',
        at: votes,
        text: JSON.stringify(frame),
        cards: cardsIn(frame).length,
      })
  }
  const { reveal } = capture
  if (reveal.frame !== 'evt' || reveal.type !== 'poker.revealed')
    throw new Error('the capture holds no reveal')
  lines.push({
    key: `evt-${reveal.seq}`,
    kind: 'reveal',
    at: votes + 1,
    text: shortRound(JSON.stringify({ ...reveal, payload: { ...reveal.payload, result: '…' } })),
    cards: cardsIn(reveal).length,
  })
  return lines
}
