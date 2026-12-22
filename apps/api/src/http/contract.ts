/** The API's contract check: its OpenAPI document against the committed apps/api/openapi.json (basalt-server's checkContract). The test and `make spec` call it; it lives here because Elysia's tooling is imported in this folder only. */
import { checkContract } from 'basalt-server/elysia'
import type { AnyElysia } from 'elysia'

const CONTRACT = {
  file: new URL('../../openapi.json', import.meta.url).pathname,
  title: 'Free Planning Poker API',
  version: '9.0.0',
  auth: 'none',
  /** Answers of the shape `{ error }` (and the draining health document), which no route changes to a problem document. */
  nonProblem: [
    'GET /api/health 503',
    'POST /api/rooms 400',
    'POST /api/rooms 409',
    'POST /api/rooms 429',
    'POST /api/rooms 503',
    'GET /api/rooms/{slug} 400',
    'GET /api/rooms/{slug} 429',
    'GET /api/rooms/{slug} 503',
    'PUT /api/rooms/{slug}/access 400',
    'PUT /api/rooms/{slug}/access 403',
    'PUT /api/rooms/{slug}/access 404',
    'PUT /api/rooms/{slug}/access 503',
    'PUT /api/rooms/{slug}/name 400',
    'PUT /api/rooms/{slug}/name 403',
    'PUT /api/rooms/{slug}/name 404',
    'PUT /api/rooms/{slug}/name 409',
    'PUT /api/rooms/{slug}/name 429',
    'PUT /api/rooms/{slug}/name 503',
    'GET /api/rooms/{slug}/topics 400',
    'GET /api/rooms/{slug}/topics 403',
    'GET /api/rooms/{slug}/topics 404',
    'GET /api/rooms/{slug}/topics 429',
    'GET /api/rooms/{slug}/topics 503',
    'GET /api/rooms/{slug}/summary 400',
    'GET /api/rooms/{slug}/summary 403',
    'GET /api/rooms/{slug}/summary 404',
    'GET /api/rooms/{slug}/summary 429',
    'GET /api/rooms/{slug}/summary 503',
    'GET /api/stats 503',
    'GET /api/stats/history 503',
    'GET /api/stats/traffic 503',
    'POST /api/contact 400',
    'POST /api/contact 403',
    'POST /api/contact 429',
    'POST /api/contact 502',
    'POST /api/contact 503',
    'POST /api/feedback 400',
    'POST /api/feedback 403',
    'POST /api/feedback 429',
    'POST /api/feedback 502',
    'POST /api/feedback 503',
  ],
} as const

/** What is wrong with the file or the routes, or an empty list; `write` rewrites the file instead of comparing. */
export function checkApiContract({
  app,
  write,
}: {
  readonly app: AnyElysia
  readonly write?: boolean
}) {
  return checkContract({ ...CONTRACT, app, ...(write ? { write } : {}) })
}
