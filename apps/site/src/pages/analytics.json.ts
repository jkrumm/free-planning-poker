import type { APIRoute } from 'astro'
import { buildSnapshot } from '../lib/stats-snapshot.ts'

/** The snapshot `/analytics` was built from, so the next build can fall back to it when the API is away. */
export const GET: APIRoute = async () => Response.json((await buildSnapshot()).stats)
