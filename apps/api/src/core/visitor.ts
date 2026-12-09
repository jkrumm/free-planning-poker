import { createHmac } from 'node:crypto'

/** The calendar day (UTC) of an instant, as `YYYY-MM-DD`. */
export const utcDay = (when: Date): string => when.toISOString().slice(0, 10)

/**
 * The one function that turns a device id into what `visitor_day` stores: HMAC-SHA256 under a server secret,
 * truncated to 16 bytes. A copy of the database cannot be matched to a browser without the key.
 */
export function hashVisitor(args: {
  readonly key: string | Uint8Array
  readonly deviceId: string
}): Uint8Array {
  const digest = createHmac('sha256', args.key).update(args.deviceId).digest()
  return new Uint8Array(digest.subarray(0, 16))
}
