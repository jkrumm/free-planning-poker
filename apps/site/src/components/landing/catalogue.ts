/**
 * The room's message catalogue as the landing page's islands read it (rule strings.md: one catalogue for the room and
 * the site). The site may not import `@fpp/i18n` (boundaries.toml) and ships no Lingui runtime, so the page reads the
 * committed `.po` files of `packages/i18n/locales` at build time, picks the messages its islands show by their id
 * and hands them to the islands as data; `icu.ts` turns one into text. A message the room renames fails the build
 * and `catalogue.test.ts`, never a silent English fallback. Build time only: it reads files.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

/**
 * The catalogue directory, found upwards from where the process runs: `apps/site` for a build, the repository root for
 * `bun test`. A path from this file would not do: the build runs it from a bundled chunk elsewhere.
 */
function localesDir(): string {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    const candidate = join(dir, 'packages/i18n/locales')
    if (existsSync(candidate)) return candidate
    if (dirname(dir) === dir)
      throw new Error('no packages/i18n/locales above the working directory')
  }
}

/** The messages the islands show, by the name the islands use, each as its id in the room's catalogue. */
export const MESSAGE_IDS = {
  app: {
    table: 'Planning poker table',
    voted: 'voted',
    waiting: 'not voted yet',
    away: 'away',
    reconnecting: 'reconnecting',
    gone: 'left',
    spectator: 'watching',
    revealed: 'revealed',
    seatSelf: '{name} (you), {state}',
    seatOther: '{name}, {state}',
    abstain: 'Abstain',
    break: 'Break',
    cardBack: 'Face-down card',
    hand: 'Your cards',
    voteFor: 'Vote {label}',
    voteForSelected: 'Vote {label}, selected',
    clear: 'Take back my vote',
    reveal: 'Reveal cards',
    cancel: 'Cancel the reveal',
    revote: 'Vote again',
    next: 'Next topic',
    settle: 'Settle on {label}',
    reactAtTable: 'Throw {emoji}',
    reactAt: 'Throw {emoji} at {name}',
    progress:
      '{players, plural, one {{voted} of # player voted} other {{voted} of # players voted}}',
    countdown: '{seconds, plural, one {Revealing in # second} other {Revealing in # seconds}}',
    consensus: 'Consensus on {low}',
    near: 'Near consensus: {low} to {high}',
    split: 'Split: {low} to {high}',
    median: 'Median {value}',
    mostCommon: 'Most common {value}',
    average: 'Average {value}',
    decided: 'Decided: {label}',
    untitledTopic: 'Untitled topic',
    round: 'Round {no}',
    spectators: '{count, plural, one {# spectator} other {# spectators}}',
    tally: '{count} × {label}',
    decide: 'Decide',
    // The result card beside the table (ResultMessages of @fpp/table/contract), as apps/room/src/table-entry.ts says it.
    resultTitle: 'Result',
    resultWaiting: 'Reveal the cards to see who voted what.',
    resultCard: 'Card',
    resultVotes: 'Votes',
    resultNames: 'Voted by',
    resultMedian: 'Median',
    resultAverage: 'Average',
    resultSpread: 'Spread',
    resultAgreement: 'Agreement',
    resultSuggested: 'Suggested',
    resultLowest: 'Lowest',
    resultHighest: 'Highest',
    resultDistribution: 'Distribution',
    resultWhoVotedWhat: 'Who voted what',
    resultRange: '{low} to {high}',
    resultDecided: 'Decided',
    resultSpectators: 'Spectators',
    resultAgreementOn: '{count} of {total} on {label}',
    resultExtremes: '{lowest} voted lowest, {highest} highest',
    resultApart: '{cards, plural, one {# card apart} other {# cards apart}}',
    resultVotesPerCard: 'Votes per card',
    resultPerRound: '{figure} per round',
    resultReads: '{figure}: {value}',
  },
} as const

type Ids = typeof MESSAGE_IDS
export type Feature = keyof Ids
/** The messages of every feature the islands show, as the catalogue's text of one language. */
export type LandingMessages = { readonly [F in Feature]: { readonly [K in keyof Ids[F]]: string } }

/** A `.po` string: its quotes off, its escapes read, a value continued over several lines joined. */
const unquote = (lines: readonly string[]) =>
  lines.map((line) => JSON.parse(line.trim()) as string).join('')

/** Every message of one `.po` file, id to translation. An empty translation reads as absent. */
export function parsePo(text: string): Map<string, string> {
  const messages = new Map<string, string>()
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block.split('\n').filter((line) => line.trim() !== '' && !line.startsWith('#'))
    const idAt = lines.findIndex((line) => line.startsWith('msgid '))
    const strAt = lines.findIndex((line) => line.startsWith('msgstr '))
    if (idAt === -1 || strAt === -1) continue
    const id = unquote([lines[idAt]!.slice(6), ...lines.slice(idAt + 1, strAt)])
    const translation = unquote([lines[strAt]!.slice(7), ...lines.slice(strAt + 1)])
    if (id !== '' && translation !== '') messages.set(id, translation)
  }
  return messages
}

/** The islands' messages in `language`, read from the committed catalogue; throws on a message it does not hold. */
export function landingMessages(language = 'en'): LandingMessages {
  const pick = <F extends Feature>(feature: F) => {
    const catalogue = parsePo(readFileSync(join(localesDir(), feature, `${language}.po`), 'utf8'))
    const ids = MESSAGE_IDS[feature] as Readonly<Record<string, string>>
    return Object.fromEntries(
      Object.entries(ids).map(([key, id]) => {
        const text = catalogue.get(id)
        if (text === undefined)
          throw new Error(`the room's catalogue ${feature}/${language}.po has no message "${id}"`)
        return [key, text]
      }),
    ) as LandingMessages[F]
  }
  return { app: pick('app') }
}
