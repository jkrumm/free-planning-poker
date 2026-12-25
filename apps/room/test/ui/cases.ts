/**
 * The room's named states and the cases the interface harness runs them in (docs/development.md, Interface tests).
 * Data only: the page (main.tsx) mounts a state by name, the Playwright files (*.ui.ts) list their tests from here.
 * A row that builds a screen adds its states and the cases it wants a screenshot of; nothing else changes.
 */
import { SCENARIOS } from '@fpp/table/scenarios'

const WIDTHS = [360, 1280, 1920] as const
/** The tablets of the owner's second verdict (docs/v9/evidence/room-verdict-2.md): 768 by 1024 upright, 1024 by 768 and 1180 by 820 on their side. */
export const TABLET_WIDTHS = [768, 1024, 1180] as const
/** The rest of the layout matrix (docs/v9/evidence/room-layout.md): a tall phone, a phone on its side, an iPad upright, a 1440 laptop. */
const MATRIX_WIDTHS = [390, 820, 844, 1440] as const
export type Width =
  | (typeof WIDTHS)[number]
  | (typeof TABLET_WIDTHS)[number]
  | (typeof MATRIX_WIDTHS)[number]
/** The containers of the arena's scenarios (`@fpp/table/scenarios`, CONTAINERS), by width; a tablet's are its screen's. */
export const HEIGHTS: Readonly<Record<Width, number>> = {
  360: 640,
  390: 844,
  768: 1024,
  820: 1180,
  844: 390,
  1024: 768,
  1180: 820,
  1280: 800,
  1440: 900,
  1920: 1080,
}

/** The viewports of the layout matrix, narrowest first (docs/v9/evidence/room-layout.md). */
export const MATRIX: readonly Width[] = [360, 390, 844, 768, 1024, 820, 1180, 1280, 1440, 1920]
/** The round's states of the matrix: people vote, the cards are up, the room has decided. */
export const MATRIX_STATES = ['round--voting-9', 'round--revealed', 'round--decided'] as const

/** The room's layout a window of this size gets: a phone held on its side is narrow however wide it is (shell/layout.ts). */
export function layoutFor(width: number, height: number): 'wide' | 'regular' | 'narrow' {
  if (height <= 430 && width > height && width <= 932) return 'narrow'
  return width >= 1100 ? 'wide' : width >= 700 ? 'regular' : 'narrow'
}

export type Theme = 'light' | 'dark'
/** `pseudo` is English lengthened, accented and bracketed (`pseudoMessages`). */
export type Locale = 'en' | 'de' | 'es' | 'fr' | 'zh' | 'pt-BR' | 'pseudo'
/** What every state runs in at 360 px: the translated languages and the longest strings. */
export const SWEPT: readonly Locale[] = ['es', 'fr', 'zh', 'pt-BR', 'pseudo']

export const STATUSES = [
  'connecting',
  'locked',
  'changed-hands',
  'live',
  'reconnecting',
  'draining',
  'reload-required',
  'kicked',
  'gone',
  'no-room',
] as const

/** The groups and sections of the settings sheet, each the state with the sheet open and scrolled to it. */
export const SETTINGS_STATES = [
  { name: 'room', ready: 'open-settings', at: '[data-testid=settings-room]' },
  /** The deck changed over a round with cards in: the line under the deck says it applies from the next round. */
  { name: 'deck-later', ready: 'open-settings', at: '[data-testid=settings-room]' },
  { name: 'profile', ready: 'open-settings', at: '[data-testid=settings-profile]' },
  { name: 'device', ready: 'open-settings', at: '[data-testid=settings-device]' },
  {
    name: 'appearance',
    ready: 'open-settings',
    at: '[data-testid=settings-section][data-section=theme]',
  },
  {
    name: 'language',
    ready: 'open-settings',
    at: '[data-testid=settings-section][data-section=language]',
  },
] as const

export type State = {
  /** The directory under src/features the screen belongs to; `room` is the shell's frame. */
  readonly feature:
    | 'access'
    | 'address'
    | 'home'
    | 'insights'
    | 'lobby'
    | 'phone'
    | 'rail'
    | 'room'
    | 'round'
    | 'settings'
    | 'summary'
    | 'topics'
  readonly name: string
  /** The test id that says the screen is there. */
  readonly ready: string
  /** A test id the harness clicks after mounting, for a screen one click away. */
  readonly click?: string
  /**
   * The English name of a button the harness presses, for a part that carries no test id. Such a state is a wide
   * box's alone, so no sweep at 360 px runs it.
   */
  readonly press?: string
  /** A keyboard key the harness presses once the hand is drawn, for what only the keyboard in use shows. */
  readonly key?: string
  /**
   * Below 700 px, where the room is the phone frame: what says the screen is there and what is clicked to it, where it
   * differs. `null`: the screen is a wide box's alone, as the room switcher is.
   */
  readonly phone?: Pick<State, 'ready' | 'click'> | null
}

/**
 * The round bar's states: an arena scenario, and what the fixture changes on it (`after`: this long since the round
 * started; `timer`: a round timer with this many seconds left; `watching`: the own seat is a spectator;
 * `turned`: the round's cards are up, though the scenario ends before its reveal).
 */
export const ROUND_STATES: Readonly<
  Record<
    string,
    {
      readonly scenario: string
      readonly after?: number
      readonly timer?: number
      readonly watching?: boolean
      readonly turned?: boolean
    }
  >
> = {
  'voting-2': { scenario: '2-voting' },
  'voting-9': { scenario: '9-voting' },
  'voting-30': { scenario: '30-voting' },
  /** A spectator while people vote: "Become a player" stands where the cards would; a player's switch is in every voting state. */
  spectating: { scenario: '9-voting', watching: true },
  keys: { scenario: '9-voting' },
  missing: { scenario: '9-voting', after: 25_000 },
  confirm: { scenario: '9-voting' },
  'auto-reveal': { scenario: '9-countdown' },
  timer: { scenario: '9-voting', timer: 42 },
  revealed: { scenario: '9-split-reveal' },
  /** The split round decided on 8. */
  decided: { scenario: '9-settled' },
  /** A second vote on the topic, revealed: the result names the round before. */
  'second-revealed': { scenario: '9-second-vote', turned: true },
  'revealed-expanded': { scenario: '9-split-reveal' },
  'decide-other': { scenario: '9-split-reveal' },
}

const ROUND_READY: Readonly<
  Record<string, Pick<State, 'ready' | 'click' | 'press' | 'key' | 'phone'>>
> = {
  spectating: { ready: 'hand-role' },
  // The key badges are a keyboard's, so a wide box's.
  keys: { ready: 'key-hint', key: 'ArrowRight', phone: null },
  // On a phone who is missing stands above the people, and the votes open from the strip's outcome.
  missing: { ready: 'missing', phone: { click: 'phone-people', ready: 'missing' } },
  // The felt's button; on a phone the dock's.
  confirm: {
    ready: 'confirm-reveal',
    click: 'centre-reveal',
    phone: { ready: 'confirm-reveal', click: 'reveal' },
  },
  'auto-reveal': { ready: 'countdown' },
  timer: { ready: 'timer' },
  revealed: { ready: 'result', phone: { ready: 'phone-outcome' } },
  decided: { ready: 'final-value-result', phone: { ready: 'phone-outcome' } },
  'second-revealed': { ready: 'result', phone: { ready: 'phone-outcome' } },
  'revealed-expanded': { ready: 'result', press: 'Expand the result' },
  // The rest of the deck, in the menu behind "Other…"; on a phone the dock's.
  'decide-other': { ready: 'decide-card', click: 'decide-other' },
}

const round = (name: string): State => ({
  feature: 'round',
  name,
  ...(ROUND_READY[name] ?? { ready: 'round' }),
})
const room = (name: string, ready = 'status'): State => ({ feature: 'room', name, ready })
const lobby = (name: string, ready: string): State => ({ feature: 'lobby', name, ready })
const access = (name: string): State => ({ feature: 'access', name, ready: 'status' })
/** `/room` with no room (and the name's field open), with five and with twelve, and the same list behind a room's name. */
const HOME_STATES: readonly State[] = [
  { feature: 'home', name: 'empty', ready: 'recent-empty' },
  { feature: 'home', name: 'naming', ready: 'recent-empty', click: 'create-name-open' },
  { feature: 'home', name: 'list', ready: 'recent-count' },
  { feature: 'home', name: 'many', ready: 'recent-all' },
  { feature: 'home', name: 'switcher', ready: 'status', click: 'switcher', phone: null },
]

/**
 * The join screen before a seat, by what the room's address answers: people inside, thirty of them, nobody, a lock, no
 * room, one nobody visited for long, and no answer at all.
 */
export const DOOR_STATES = [
  'open',
  'crowd',
  'nobody',
  'locked',
  'unknown',
  'released',
  'silent',
] as const

/** The phone frame's menu and the Room sheet's segments (room.ui.ts switches to the last two). */
const PHONE_STATES: readonly State[] = [
  { feature: 'phone', name: 'more', ready: 'phone-reset', click: 'phone-more' },
  { feature: 'phone', name: 'people', ready: 'seats', click: 'phone-people' },
  { feature: 'phone', name: 'result', ready: 'result', click: 'phone-outcome' },
  // The votes while people vote: no outcome strip to tap yet (room.ui.ts opens the sheet's Result segment).
  { feature: 'phone', name: 'votes', ready: 'phone-people' },
  // Another person's plate (room.ui.ts taps it): the seat menu as a drawer.
  { feature: 'phone', name: 'seat', ready: 'phone-people' },
  { feature: 'phone', name: 'topics', ready: 'phone-people' },
  { feature: 'phone', name: 'insights', ready: 'phone-people' },
]

/** Inviting and the lock (room.ui.ts opens the panel or the sheet). */
const ACCESS_STATES = [
  'invite-panel',
  'invite-panel-locked',
  'empty-table',
  'lock-section',
  'locked-wrong',
  'locked-paused',
] as const

/**
 * "Room address" in the settings sheet with a free name typed, a taken one and a booked name (room.ui.ts opens the
 * sheet and types), and the screen of an address that changed hands.
 */
const ADDRESS_STATES = ['free', 'taken', 'booked', 'changed-hands'] as const

/**
 * The topic queue: nothing queued, five topics in every state, one of them open in its editor, 200 topics, and a CSV
 * file's preview (room.ui.ts opens the panel and chooses the file).
 */
const TOPIC_STATES = ['empty', 'five', 'editor', 'many', 'csv'] as const

/** The session summary: three topics (two decided, one open) and a room with none (room.ui.ts opens the panel). */
const SUMMARY_STATES = ['decided', 'none'] as const

/**
 * The Insights panel: no round yet, the seeded history (test/insights-history.json), a read still on its way and a read
 * the API refused (room.ui.ts opens the panel; fixtures.ts answers the route).
 */
const INSIGHTS_STATES = [
  'empty',
  'seeded',
  'seeded-bars',
  'one-session',
  'loading',
  'error',
] as const

/**
 * The panel rail (basalt-ui's PanelRail, shell/use-rail.tsx): closed, as on a new device, and each of its panels open as the device remembers it
 * (fixtures.ts stores the panel). From 1280 px an open panel pushes the table; under 700 px no rail is drawn.
 */
const RAIL_STATES = ['closed', 'people', 'topics', 'insights', 'settings'] as const

/** One object for the state, in the shots and the sweep alike: a case's state is compared by identity. */
const KICK: State = { ...room('kick', 'kick'), phone: { click: 'phone-people', ready: 'kick' } }

/**
 * A line that fails (fixtures.ts): slow to connect at all; lost, with a vote that waits and a refusal over the banner;
 * and back, with the vote refused because the cards were up before it came.
 */
export const LINE_STATES = ['slow', 'lost-line', 'late-vote'] as const

const LINE: readonly State[] = [
  room('slow', 'reload'),
  {
    ...room('lost-line', 'notice'),
    click: 'hand-role',
    phone: { ready: 'notice', click: 'hand-role' },
  },
  { ...room('late-vote', 'notice'), press: 'Vote 5' },
]

export const STATES: readonly State[] = [
  /** The name field a device without a name sees. */
  room('name', 'name-input'),
  /** The feedback panel: empty, filled, and refused by the API (room.ui.ts fills it; fixtures.ts answers 429). */
  room('feedback-empty'),
  room('feedback-filled'),
  room('feedback-refused'),
  /** The removal question, opened from the people list's first remove button (room.ui.ts openKick). */
  KICK,
  /** The help button's tip under a resting pointer (room.ui.ts openBarTip); below 700 px there is no help button. */
  room('bar-tip'),
  /** The room in every connection status of `@fpp/room-client`, with the view of `9-voting` where the status keeps one. */
  ...STATUSES.map((status) => room(`status-${status}`)),
  ...LINE,
  /** The seat list of every scenario of the arena, live. */
  ...SCENARIOS.map((scenario) => room(scenario.id)),
  ...Object.keys(ROUND_STATES).map(round),
  ...HOME_STATES,
  ...DOOR_STATES.map((name) => lobby(name, name === 'unknown' ? 'no-room-create' : 'name-input')),
  lobby('new-creating', 'new-creating'),
  lobby('new-failed', 'new-failed'),
  lobby('not-found', 'back-to-rooms'),
  ...ACCESS_STATES.map((name) => access(name)),
  // A phone's settings button is an item of the dock's menu.
  ...SETTINGS_STATES.map(({ name, ready }): State => ({
    feature: 'settings',
    name,
    ready,
    phone: { ready: 'phone-more' },
  })),
  ...ADDRESS_STATES.map((name): State => ({ feature: 'address', name, ready: 'status' })),
  ...TOPIC_STATES.map((name): State => ({ feature: 'topics', name, ready: 'status' })),
  ...SUMMARY_STATES.map((name): State => ({ feature: 'summary', name, ready: 'status' })),
  ...INSIGHTS_STATES.map((name): State => ({ feature: 'insights', name, ready: 'status' })),
  ...RAIL_STATES.map((name): State => ({ feature: 'rail', name, ready: 'status' })),
  ...PHONE_STATES,
]

export type Case = {
  readonly state: State
  readonly width: Width
  readonly theme: Theme
  readonly locale: Locale
  /** `prefers-contrast: more`, the setting under which the app's tokens change; unset, the person asked for nothing. */
  readonly contrast?: 'more'
  /** A screenshot with a committed baseline; without it the PNG is written by `ui-shots` and compared with nothing. */
  readonly shot: boolean
}

/** `<feature>--<state>--<width>--<theme>[--<locale>][--contrast]`: the test's name and the PNG's. */
export const nameOf = (item: Omit<Case, 'shot'>): string =>
  [
    item.state.feature,
    item.state.name,
    item.width,
    item.theme,
    ...(item.locale === 'en' ? [] : [item.locale]),
    ...(item.contrast === undefined ? [] : ['contrast']),
  ].join('--')

const stateOf = (id: string): State => {
  const found = STATES.find((state) => `${state.feature}--${state.name}` === id)
  if (found === undefined) throw new Error(`no state ${id}`)
  return found
}

const shot = (id: string, width: Width, theme: Theme, locale: Locale): Case => ({
  state: stateOf(id),
  width,
  theme,
  locale,
  shot: true,
})

const THEMES: readonly Theme[] = ['light', 'dark']
const STATUS_STATES = STATUSES.map((status) => `status-${status}`)

const SHOTS: readonly Case[] = [
  /** Every connection status of the room's shell, in both themes, at every width. */
  ...STATUS_STATES.flatMap((name) =>
    WIDTHS.flatMap((width) => THEMES.map((theme) => shot(`room--${name}`, width, theme, 'en'))),
  ),
  ...['name', ...STATUS_STATES].map((name) => shot(`room--${name}`, 360, 'light', 'pseudo')),
  /** What a person reads of a failing line, on a phone and on a laptop. */
  ...LINE_STATES.flatMap((name) =>
    ([390, 1280] as const).map((width) => shot(`room--${name}`, width, 'light', 'en')),
  ),
  shot('room--name', 360, 'light', 'en'),
  shot('room--name', 1280, 'dark', 'en'),
  /** The removal question, asked of the seat that removes, beside the people list (kick-confirm.tsx). */
  ...([360, 1280] as const).flatMap((width) =>
    THEMES.map((theme): Case => ({ state: KICK, width, theme, locale: 'en', shot: true })),
  ),
  ...THEMES.map((theme) => shot('room--bar-tip', 1280, theme, 'en')),
  /** The feedback panel empty, filled and refused, at both widths and in both themes. */
  ...['feedback-empty', 'feedback-filled', 'feedback-refused'].flatMap((name) =>
    ([360, 1280] as const).flatMap((width) =>
      THEMES.map((theme) => shot(`room--${name}`, width, theme, 'en')),
    ),
  ),
  ...ACCESS_STATES.flatMap((name) =>
    ([360, 1280] as const).flatMap((width) =>
      THEMES.map((theme) => shot(`access--${name}`, width, theme, 'en')),
    ),
  ),
  ...ADDRESS_STATES.flatMap((name) =>
    ([360, 1280] as const).flatMap((width) =>
      THEMES.map((theme) => shot(`address--${name}`, width, theme, 'en')),
    ),
  ),
  ...TOPIC_STATES.flatMap((name) =>
    ([360, 1280] as const).flatMap((width) =>
      THEMES.map((theme) => shot(`topics--${name}`, width, theme, 'en')),
    ),
  ),
  ...SUMMARY_STATES.flatMap((name) =>
    ([360, 1280] as const).flatMap((width) =>
      THEMES.map((theme) => shot(`summary--${name}`, width, theme, 'en')),
    ),
  ),
  /** The Insights panel with no round, with a seeded history (from its top, and scrolled to the bars) and with one session, at both widths and in both themes. */
  ...(['empty', 'seeded', 'seeded-bars', 'one-session'] as const).flatMap((name) =>
    ([360, 1280] as const).flatMap((width) =>
      THEMES.map((theme) => shot(`insights--${name}`, width, theme, 'en')),
    ),
  ),
  ...[2, 5, 16, 30].map((seats) => shot(`room--${seats}-voting`, 360, 'light', 'pseudo')),
  shot('room--9-split-reveal', 360, 'light', 'de'),
  shot('room--9-split-reveal', 1280, 'light', 'en'),
  shot('room--9-split-reveal', 1920, 'dark', 'en'),
  shot('room--9-settled', 360, 'dark', 'en'),
  /** The table with higher contrast, where the light scheme's darker inks once met the felt. */
  { ...shot('room--9-split-reveal', 1280, 'light', 'en'), contrast: 'more' as const },
  /** The open menu with the rest of the deck, under the felt and in a phone's dock: light says it. */
  shot('round--decide-other', 360, 'light', 'en'),
  shot('round--decide-other', 1280, 'light', 'en'),
  /** The result card widened over the felt: a wide box only. */
  shot('round--revealed-expanded', 1280, 'light', 'en'),
  /** A wall screen: the table grows with the window and the round bar stays compact and centred under it. */
  ...['round--voting-9', 'round--revealed'].map((name) => shot(name, 1920, 'light', 'en')),
  /** The hand with its key badges: a keyboard is a wide box's, and one shot says where they stand. */
  shot('round--keys', 1280, 'light', 'en'),
  /**
   * A tablet, upright and on its side: the nine voting, the result beside the felt and a panel open. Where the table
   * stands side by side and where the round bar stands are the shots' to show (shell/layout.ts).
   */
  ...TABLET_WIDTHS.flatMap((width) =>
    ['round--voting-9', 'round--voting-30', 'round--revealed', 'rail--people'].map((name) =>
      shot(name, width, 'light', 'en'),
    ),
  ),
  /** The layout matrix: every viewport in every state of the round, as the evidence shows them (layout.ui.ts). */
  ...MATRIX.flatMap((width) =>
    MATRIX_STATES.filter(
      (name) =>
        !(
          (name !== 'round--decided' && [360, 768, 1024, 1180, 1280, 1920].includes(width)) ||
          (name === 'round--decided' && (width === 360 || width === 1280))
        ),
    ).map((name) => shot(name, width, 'light', 'en')),
  ),
  /** A person alone at the table: the invitation stands over the lone seat, which the felt keeps room for. */
  shot('access--empty-table', 1024, 'light', 'en'),
  ...Object.keys(ROUND_STATES)
    .filter(
      (name) =>
        ROUND_READY[name]?.press === undefined &&
        !['keys', 'decide-other', 'spectating', 'second-revealed'].includes(name),
    )
    .flatMap((name) =>
      ([360, 1280] as const).flatMap((width) =>
        THEMES.map((theme) => shot(`round--${name}`, width, theme, 'en')),
      ),
    ),
  /** The round before in the result card's foot: once, for a phone says it in the sheet and the set is full. */
  shot('round--second-revealed', 1280, 'light', 'en'),
  /** A spectator's "Become a player" where the cards would be: one theme a width, as the pull request's set is full. */
  ...([360, 1280] as const).map((width) => shot('round--spectating', width, 'light', 'en')),
  ...['new-creating', 'new-failed', 'not-found'].map((name) =>
    shot(`lobby--${name}`, 360, 'light', 'pseudo'),
  ),
  shot('lobby--not-found', 1280, 'dark', 'en'),
  /** The join screen: what most people meet first, in both themes; its rarer answers once each. */
  ...([360, 1280] as const).flatMap((width) =>
    THEMES.map((theme) => shot('lobby--open', width, theme, 'en')),
  ),
  shot('lobby--open', 360, 'light', 'pseudo'),
  shot('lobby--locked', 360, 'light', 'en'),
  shot('lobby--locked', 1280, 'dark', 'en'),
  ...(['crowd', 'unknown', 'silent'] as const).map((name) =>
    shot(`lobby--${name}`, 1280, 'dark', 'en'),
  ),
  /** The home page and the switcher at both widths and in both themes, and with the longest strings. */
  ...HOME_STATES.filter(({ name }) => name !== 'naming' && name !== 'many').flatMap(({ name }) => [
    ...([360, 1280] as const).flatMap((width) =>
      THEMES.map((theme) => shot(`home--${name}`, width, theme, 'en')),
    ),
    shot(`home--${name}`, 360, 'light', 'pseudo'),
  ]),
  shot('home--naming', 360, 'light', 'en'),
  shot('home--naming', 1280, 'dark', 'en'),
  shot('home--many', 360, 'dark', 'en'),
  shot('home--many', 1280, 'light', 'en'),
  /** Every section of the settings sheet in German and the pseudo-locale, and Spanish's line for a better word. */
  ...SETTINGS_STATES.filter(({ name }) => name !== 'deck-later').flatMap(({ name }) =>
    ([360, 1280] as const).flatMap((width) =>
      THEMES.flatMap((theme) =>
        (['de', 'pseudo'] as const).map((locale) =>
          shot(`settings--${name}`, width, theme, locale),
        ),
      ),
    ),
  ),
  shot('settings--language', 360, 'light', 'es'),
  /** The note under the deck: one picture a width. */
  shot('settings--deck-later', 360, 'light', 'de'),
  shot('settings--deck-later', 1280, 'light', 'de'),
  /** The rail closed and each panel open, at both wide widths; at 360 px the room as it was, with no rail. */
  ...RAIL_STATES.flatMap((name) => [
    shot(`rail--${name}`, 1280, 'light', 'en'),
    shot(`rail--${name}`, 1280, 'dark', 'en'),
    shot(`rail--${name}`, 1920, 'light', 'en'),
  ]),
  shot('rail--people', 360, 'light', 'en'),
  /**
   * The phone frame's menu and sheets; its dark colours are the status and settled shots'. The Topics and Insights
   * segments get none of their own: the topics and insights states at 360 px picture those bodies in the same sheet.
   * Nor do the votes while people vote, which the nightly sweep checks: the pull request's set is full.
   */
  ...PHONE_STATES.filter(({ name }) => !['topics', 'insights', 'votes'].includes(name)).map(
    ({ name }) => shot(`phone--${name}`, 360, 'light', 'en'),
  ),
].filter((item) => item.width !== 360 || item.state.phone !== null)

/**
 * Screens the site's documentation pictures need and no baseline holds (apps/site/scripts/docs-pictures.ts). With no
 * baseline they are not compared, but `make ui-shots` writes their PNG like every case's.
 */
const DOCS_CASES: readonly Case[] = (
  [
    ['settings--room', 360],
    ['settings--appearance', 360],
    ['settings--appearance', 1280],
  ] as const
).flatMap(([name, width]) =>
  THEMES.map((theme): Case => ({ ...shot(name, width, theme, 'en'), shot: false })),
)

const taken = new Set([...SHOTS, ...DOCS_CASES].map(nameOf))

/** Every shot, then every state in every swept language on the narrowest container, for the overflow check. */
export const ALL_CASES: readonly Case[] = [
  ...SHOTS,
  ...DOCS_CASES,
  ...STATES.filter((state) => state.press === undefined && state.phone !== null)
    .flatMap((state) =>
      SWEPT.map((locale): Case => ({ state, width: 360, theme: 'light', locale, shot: false })),
    )
    .filter((item) => !taken.has(nameOf(item))),
]

/**
 * The states whose translated sweep a pull request runs. Every other state's sweep, and the pseudo-locale's, is the
 * nightly's (`UI_SWEEP=full`).
 */
export const PR_LANGUAGE_STATES: readonly string[] = [
  'room--9-voting',
  'round--revealed',
  'topics--five',
  'access--invite-panel',
  'summary--decided',
]

/**
 * The connection statuses at 1920 px (20 shots), the higher-contrast table and a failing line (the shell's
 * tests hold what it says): the nightly compares them, so that the pull request's job keeps its time.
 */
const nightlyShot = (item: Case): boolean =>
  item.contrast !== undefined ||
  (item.width === 1920 && item.state.name.startsWith('status-')) ||
  LINE.includes(item.state)

/** Every other screenshot case, and `PR_LANGUAGE_STATES` in the translated languages. */
export function pullRequestCases(all: readonly Case[]): readonly Case[] {
  return all.filter((item) =>
    item.shot
      ? !nightlyShot(item)
      : item.locale !== 'pseudo' &&
        PR_LANGUAGE_STATES.includes(`${item.state.feature}--${item.state.name}`),
  )
}

/** `STATES=<pattern>`: a part of a case's name, or a glob with `*` over the whole name. */
export function matchesStates(name: string, pattern: string): boolean {
  if (pattern === '') return true
  const glob = new RegExp(
    `^${pattern
      .split('*')
      .map((part) => part.replaceAll(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('.*')}$`,
  )
  return pattern.includes('*') ? glob.test(name) : name.includes(pattern)
}

export function selectCases(cases: readonly Case[], pattern: string | undefined): readonly Case[] {
  if (pattern === undefined || pattern === '') return cases
  return cases.filter((item) => matchesStates(nameOf(item), pattern))
}
