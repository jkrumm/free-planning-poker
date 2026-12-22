/**
 * What sends the two messages (docs/v9/ARCHITECTURE.md, HTTP API): the contact form's mail goes to the mail gateway at
 * `<gateway>/fpp` with a bearer secret and a 7 s timeout, the feedback to the factory's door with a bearer token and a
 * 5 s timeout, as v1 did, on basalt-server's resilient HTTP client (no retry: a send that failed after the upstream
 * took it would arrive twice). A route whose upstream is not configured answers `unavailable`, the default of a
 * self-hosted install. Both routes share one kind of limit (`rate-limit.ts`), each with its own window: v1's contact
 * form had none and an open endpoint that writes to the owner's inbox is the one to fill it.
 */
import { ResilientHttpClient } from 'basalt-server/effect'
import * as Data from 'effect/Data'
import * as Effect from 'effect/Effect'
import * as HttpClientRequest from 'effect/http/HttpClientRequest'
import type { Upstream } from '../env.ts'
import type { ContactInput, FeedbackInput, MessagesApi, SendResult } from '../http/messages.ts'
import { FEEDBACK_LIMITS } from '../http/messages.ts'
import { createRateLimit } from './rate-limit.ts'

export const GATEWAY_TIMEOUT_MS = 7_000
export const DOOR_TIMEOUT_MS = 5_000

export type MessagesOptions = {
  /** `EMAIL_GATEWAY_URL` and its secret; `url` is the gateway's base, the route appends `/fpp`. */
  readonly gateway: Upstream | undefined
  /** `FACTORY_FEEDBACK_URL` (the full door URL, app included) and its token. */
  readonly door: Upstream | undefined
  readonly now: () => number
  /** An upstream that failed, once, for the telemetry boundary: never given the message, address or subject. */
  readonly failed: (error: unknown, at: { component: string; action: string }) => void
  readonly timeouts?: { readonly gateway?: number; readonly door?: number }
  readonly limits?: {
    readonly perClient?: number
    readonly overall?: number
    readonly windowMs?: number
  }
}

/** The upstream answered, with a status that is no success; the status is all it says. */
class UpstreamRefused extends Data.TaggedError('UpstreamRefused')<{ readonly status: number }> {}

/** The upstream did not answer within its timeout. */
class UpstreamTimeout extends Data.TaggedError('UpstreamTimeout')<{ readonly afterMs: number }> {}

/** The messages API as the routes take it, on the HTTP client of the layer it is built in. */
export const makeMessages = (options: MessagesOptions) =>
  Effect.gen(function* () {
    const client = yield* ResilientHttpClient
    const contactLimit = createRateLimit({ now: options.now, ...options.limits })
    const feedbackLimit = createRateLimit({ now: options.now, ...options.limits })

    const post = (input: {
      readonly to: string
      readonly secret: string
      readonly body: unknown
      readonly timeoutMs: number
      readonly at: { component: string; action: string }
    }) =>
      client
        .execute(
          HttpClientRequest.post(input.to).pipe(
            HttpClientRequest.bearerToken(input.secret),
            HttpClientRequest.bodyJsonUnsafe(input.body),
          ),
        )
        .pipe(
          // The answer's body is never read: nothing it says is ours to relay or log.
          Effect.flatMap((response) =>
            response.status >= 200 && response.status < 300
              ? Effect.void
              : Effect.fail(new UpstreamRefused({ status: response.status })),
          ),
          Effect.timeoutOrElse({
            duration: input.timeoutMs,
            orElse: () => Effect.fail(new UpstreamTimeout({ afterMs: input.timeoutMs })),
          }),
          Effect.match({
            onSuccess: (): SendResult => ({ ok: true }),
            onFailure: (error): SendResult => {
              options.failed(error, input.at)
              return { ok: false, error: 'upstream_failed' }
            },
          }),
        )

    const contact = (input: ContactInput, from: string | null) => {
      if (options.gateway === undefined)
        return Effect.succeed<SendResult>({ ok: false, error: 'unavailable' })
      const wait = contactLimit.take(from)
      if (wait !== undefined)
        return Effect.succeed<SendResult>({ ok: false, error: 'rate_limited', retryAfter: wait })
      return post({
        to: `${options.gateway.url}/fpp`,
        secret: options.gateway.secret,
        body: {
          name: input.name,
          email: input.email,
          subject: input.subject,
          message: input.message,
        },
        timeoutMs: options.timeouts?.gateway ?? GATEWAY_TIMEOUT_MS,
        at: { component: 'contact', action: 'send' },
      })
    }

    const feedback = (input: FeedbackInput, from: string | null) => {
      if (options.door === undefined)
        return Effect.succeed<SendResult>({ ok: false, error: 'unavailable' })
      const wait = feedbackLimit.take(from)
      if (wait !== undefined)
        return Effect.succeed<SendResult>({ ok: false, error: 'rate_limited', retryAfter: wait })
      const text = input.text?.trim()
      return post({
        to: options.door.url,
        secret: options.door.secret,
        body: {
          title: input.title.trim().slice(0, FEEDBACK_LIMITS.title.max),
          ...(text ? { text: text.slice(0, FEEDBACK_LIMITS.text.max) } : {}),
          version: input.version,
          route: input.route,
        },
        timeoutMs: options.timeouts?.door ?? DOOR_TIMEOUT_MS,
        at: { component: 'feedback', action: 'send' },
      })
    }

    const run = Effect.runPromiseWith(yield* Effect.context())
    const api: MessagesApi = {
      contact: (input, from) => run(contact(input, from)),
      feedback: (input, from) => run(feedback(input, from)),
    }
    return api
  })
