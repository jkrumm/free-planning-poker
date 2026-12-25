import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  batches,
  changedUrls,
  indexNowBatchSize,
  indexNowBody,
  indexNowEndpoint,
  sitemapEntries,
} from '../src/lib/indexnow.ts'
import { siteOrigin } from '../src/lib/site.ts'
import { target } from '../src/lib/target.ts'

// Pings IndexNow with the production URLs that are new or changed since the last deploy: the diff of this build's
// sitemap and the live one as it was before the deploy. --snapshot <file> saves that one before the deploy, --since <file>
// reads it after; without --since the live one is fetched now. --dry-run prints the list and sends nothing.

function fail(message: string): never {
  console.error(`indexnow: ${message}`)
  process.exit(1)
}

if (target === 'beta') {
  console.log('indexnow: skipped on the beta target; the beta host is noindex and submits nothing')
  process.exit(0)
}

const option = (name: string): string | undefined => {
  const at = process.argv.indexOf(name)
  return at === -1 ? undefined : (process.argv[at + 1] ?? fail(`${name} names no file`))
}

/** The sitemap the apex serves now, empty when it has none. */
async function liveSitemap(): Promise<string> {
  // Bounded: an apex that accepts and never answers would hold the deploy until the job's timeout.
  const live = await fetch(`${siteOrigin}/sitemap-0.xml`, { signal: AbortSignal.timeout(30_000) })
  if (!live.ok && live.status !== 404) throw new Error(`the live sitemap answered ${live.status}`)
  return live.ok ? live.text() : ''
}

const snapshot = option('--snapshot')
if (snapshot !== undefined) {
  // Never holds a deploy, which may be the fix for an apex that does not answer: an empty baseline sends every URL.
  const saved = await liveSitemap().catch((error: unknown) => {
    console.warn(`indexnow: ${String(error)}; saved an empty baseline, every URL will be sent`)
    return ''
  })
  await writeFile(snapshot, saved)
  console.log(`indexnow: saved the live sitemap to ${snapshot}`)
  process.exit(0)
}

const built = join(import.meta.dir, '..', 'dist', 'production', 'sitemap-0.xml')
const current = sitemapEntries(
  await readFile(built, 'utf8').catch(() =>
    fail(`no production sitemap at ${built}: run make site first`),
  ),
)

const since = option('--since')
const previous = sitemapEntries(
  since === undefined
    ? await liveSitemap().catch((error: unknown) => fail(`${String(error)}; nothing sent`))
    : await readFile(since, 'utf8'),
)

const urls = changedUrls(previous, current)
if (urls.length === 0) {
  console.log('indexnow: no URL is new or changed since the last deploy')
  process.exit(0)
}

if (process.argv.includes('--dry-run')) {
  console.log(`indexnow: dry run, ${urls.length} URLs would be sent, none sent:`)
  for (const url of urls) console.log(url)
  process.exit(0)
}

for (const batch of batches(urls, indexNowBatchSize)) {
  const response = await fetch(indexNowEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: indexNowBody(batch),
    signal: AbortSignal.timeout(30_000),
  }).catch((error: unknown) => fail(`${String(error)} for ${batch.length} URLs`))
  if (!response.ok) fail(`IndexNow answered ${response.status} for ${batch.length} URLs`)
  console.log(`indexnow: sent ${batch.length} URLs, answered ${response.status}`)
}
