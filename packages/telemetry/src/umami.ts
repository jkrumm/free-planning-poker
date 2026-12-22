/**
 * The registry of Umami's events (docs/v9/ARCHITECTURE.md, Measurement): the names and the properties each carries.
 * A property is a boolean or one of a closed list of values, never a free string, so no vote value, display name, room
 * name, slug or access code can ride in one. An event from inside a room names its activity. Pure data; the browser
 * facade `track` sends them.
 */

/** The activities a room runs; a second one adds a value here and renames no event. */
export const ACTIVITIES = ['poker'] as const

/** The count of seats or votes in a round, as a bucket: a number would be an identifier of a small room. */
export const COUNT_BUCKETS = ['1', '2-4', '5-9', '10+'] as const

/** A property is a boolean, or an enum: the values it may take. */
export type Property = 'boolean' | readonly string[]

/** The kinds of article page a reader can leave for the app: the guide and its pages count as one. */
export const PAGE_TYPES = ['guide', 'glossary', 'vs', 'blog', 'docs'] as const

const ACTIVITY = ACTIVITIES

export const UMAMI = {
  // Where the click was, and which way in it took: start a room, join one by its address, or go back to a recent one.
  landing_cta: {
    location: ['hero', 'header', 'features', 'footer'],
    way: ['start', 'join', 'back'],
  },
  // The playable round on the landing page or in the guide, its cards turned; Umami's page address tells them apart.
  demo_round_done: {},
  // A link from an article into the app, the header's action included.
  article_cta: { page_type: PAGE_TYPES },
  room_created: { activity: ACTIVITY },
  room_joined: { activity: ACTIVITY, seats: COUNT_BUCKETS },
  // The seat that arrived alone, when a second one sits down: company came.
  table_filled: { activity: ACTIVITY },
  invite_copied: { activity: ACTIVITY },
  vote_cast: { activity: ACTIVITY },
  // Every seat that voted, when its view shows the result: its own first, second or a later one since the page opened.
  round_finished: {
    activity: ACTIVITY,
    nth: ['first', 'second', 'later'],
    votes: COUNT_BUCKETS,
    consensus: 'boolean',
  },
  summary_exported: { activity: ACTIVITY, format: ['copy', 'download'] },
} as const satisfies Record<string, Record<string, Property>>

export type UmamiEvent = keyof typeof UMAMI

/** The event names as constants, so no other package writes one as a literal (`test/names.test.ts`). */
export const UMAMI_EVENT = {
  landingCta: 'landing_cta',
  demoRoundDone: 'demo_round_done',
  articleCta: 'article_cta',
  roomCreated: 'room_created',
  roomJoined: 'room_joined',
  tableFilled: 'table_filled',
  inviteCopied: 'invite_copied',
  voteCast: 'vote_cast',
  roundFinished: 'round_finished',
  summaryExported: 'summary_exported',
} as const satisfies Record<string, UmamiEvent>

/** The data of one event: every property it lists, with a value from its list. */
export type UmamiData<E extends UmamiEvent> = {
  readonly [K in keyof (typeof UMAMI)[E]]: (typeof UMAMI)[E][K] extends 'boolean'
    ? boolean
    : (typeof UMAMI)[E][K] extends readonly (infer V)[]
      ? V
      : never
}

/** The bucket of a count. */
export function bucketOf(count: number): (typeof COUNT_BUCKETS)[number] {
  if (count <= 1) return '1'
  if (count <= 4) return '2-4'
  if (count <= 9) return '5-9'
  return '10+'
}
