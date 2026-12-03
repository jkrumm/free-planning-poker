import type { GetStaticPaths } from 'astro'
import { figures } from '../lib/data-figures.ts'
import { reportEntry } from '../lib/entries.ts'

// /data.json, the dataset's distribution. It exists exactly where the page does: a draft's figures are not published.
export const getStaticPaths = (async () =>
  (await reportEntry()) ? [{ params: { report: 'data' } }] : []) satisfies GetStaticPaths

export function GET(): Response {
  return new Response(`${JSON.stringify(figures, null, 2)}\n`, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
