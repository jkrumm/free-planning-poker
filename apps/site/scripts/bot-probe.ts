// Probes /guide as the three crawlers the edge must never block (r29 section 10): Googlebot, OAI-SearchBot and ClaudeBot,
// each must answer 200. `bun apps/site/scripts/bot-probe.ts <origin>` runs it; `make site-bot-probe` runs it against the
// beta host after the deploy (.github/workflows/deploy-site.yml). The beta host's X-Robots-Tag: noindex is expected and
// is not judged here. A redirect is a failure: the crawler got no 200 for the address it asked.
import { siteOrigin } from '../src/lib/site.ts'

export const probedCrawlers = ['Googlebot', 'OAI-SearchBot', 'ClaudeBot'] as const
export const probedPath = '/guide'

export type Probe = { bot: string; url: string; userAgent: string }
export type Answer = { bot: string; url: string; status?: number; error?: string }
/** Fetches one URL with the user agent, without following redirects, and resolves the status it answered. */
export type Fetcher = (url: string, userAgent: string) => Promise<number>

/** One request per crawler, for the path of the origin; each user agent names its crawler's token. */
export function probes(origin: string, bots: readonly string[] = probedCrawlers): Probe[] {
  const url = `${origin.replace(/\/+$/, '')}${probedPath}`
  return bots.map((bot) => ({
    bot,
    url,
    userAgent: `Mozilla/5.0 (compatible; ${bot}/1.0; +${siteOrigin})`,
  }))
}

/** Sends each probe and keeps its status, or the error it raised: a failed request is an answer, not a throw. */
export async function probe(origin: string, fetcher: Fetcher): Promise<Answer[]> {
  return Promise.all(
    probes(origin).map(async ({ bot, url, userAgent }): Promise<Answer> => {
      try {
        return { bot, url, status: await fetcher(url, userAgent) }
      } catch (error) {
        return { bot, url, error: error instanceof Error ? error.message : String(error) }
      }
    }),
  )
}

/** One line per answer that is not 200, naming the crawler and what it got. */
export function failures(answers: readonly Answer[]): string[] {
  return answers
    .filter((answer) => answer.status !== 200)
    .map((answer) => {
      const got =
        answer.error === undefined ? `answered ${answer.status}` : `failed (${answer.error})`
      return `${answer.bot} ${got} for ${answer.url}, not 200`
    })
}

if (import.meta.main) {
  const origin = process.argv[2]
  if (origin === undefined) {
    console.error('usage: bun apps/site/scripts/bot-probe.ts <origin>')
    process.exit(2)
  }
  const answers = await probe(origin, async (url, userAgent) => {
    const response = await fetch(url, {
      headers: { 'User-Agent': userAgent },
      redirect: 'manual',
      signal: AbortSignal.timeout(30_000),
    })
    return response.status
  })
  for (const answer of answers)
    console.log(`${answer.bot.padEnd(14)} ${answer.status ?? 'error'}  ${answer.url}`)
  const problems = failures(answers)
  for (const problem of problems) console.error(`bot-probe: ${problem}`)
  if (problems.length > 0) process.exit(1)
  console.log(`bot-probe: ${answers.length} crawlers get 200 for ${probedPath}`)
}
