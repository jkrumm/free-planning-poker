# Live data: freshness, streams and the connection

Procedure for making a page live. The law is the `basalt-state` rule; each prohibition below carries its guard tag, and what nothing guards sits under `not guarded:`.

## Where queries live

Define every query under `src/queries/`, one file per domain: `runsQuery`, or `runQuery(id)` when it takes arguments, each key starting with the domain root that `roots` lists. Components, loaders and mutations import it; a call site's option spreads it (`useQuery({ ...runsQuery, select })`). A polled, pushed, cross-device or static one is `liveQuery` with a class from the ladder, the rest plain `queryOptions()`. [lint:query-home]

## The ladder

Pick the least live class true for the data; each rung costs more than the one above.

- `liveQuery(options, 'static')` for data that changes only when the user changes it: staleTime is `Infinity`, so a global refresh or an explicit invalidate still reaches it; a push reaches only `pushed` queries. [lint:data-primitive]
- `liveQuery(options, 'standard')` for cross-device data: refetch on focus when older than 30 s.
- `{ class: 'ticker', every }` when the server cannot push: `every` counts from the previous result (a number or `(query) => number | false`), the tick pauses while hidden, offline, mutating (`pauseWhileMutating`) or after a 401/403. `external: true` for a third-party source; `background: true` only for a wall display.
- `{ class: 'pushed', fallback, safety }` when a channel carries changes: `fallback` polls while the stream is down, `safety` polls while it is (`false`: never), and it is the only bound on a silent lag. Hidden, the poll pauses and frames only mark; showing the tab reads each marked query once. A query behind the title or a badge polls on with `background: true`.
- Never write `refetchInterval` or `refetchIntervalInBackground`, on a query or as a spread at the call site; the cadence belongs to the class in the query factory. [lint:data-primitive]
- Never write a timer that invalidates or refetches; a plain `setInterval` for a clock is fine. [lint:data-primitive]
- Never write `staleTime: 'static'` inside a `liveQuery` argument: a `'static'` observer makes the query immune to `invalidateQueries`, so a pushed invalidation, a global refresh and a deploy all skip it. [lint:data-primitive]

## Channel, frames, roots

- One channel per client, built once: `createChannel({ url, headers, greeting, resume, schema })`, bound with `bindInvalidation(client, channel, { roots, map })`. Hand the binding to the provider (`<BasaltProvider live={live}>`), which starts it once on the client and stops it on unmount; a tree without that prop calls `useEffect(() => live.start(), [])` in its root. Nothing runs at import.
- `roots` lists every `queryKey[0]` a frame may touch; a `pushed` query outside it can never refresh and is a dev error.
- `map(frame)` returns what that frame alters: `'all'`, `'none'`, a root, a list of roots or a key predicate. Prefer a lookup table over a switch:

```tsx
// @check
import { bindInvalidation, createChannel, createQueryClient } from 'basalt-ui/data'
import { useEffect } from 'react'

const ROOTS = ['jobs', 'kpis', 'friction'] as const
type Root = (typeof ROOTS)[number]

// event -> the roots it alters; an unknown event refreshes everything, so a new server event is never ignored
const BY_EVENT: Record<string, 'none' | Root | readonly Root[]> = {
  'job.updated': 'jobs',
  'job.finished': ['jobs', 'kpis'],
  'friction.logged': ['friction', 'kpis'],
  heartbeat: 'none',
}

export const client = createQueryClient()
const channel = createChannel({ url: '/v1/stream', greeting: 'hello', beats: ['heartbeat'] })
const live = bindInvalidation(client, channel, {
  roots: ROOTS,
  aggregates: ['kpis', 'friction'],
  greeting: 'hello',
  map: (_frame, { event }) => BY_EVENT[event] ?? 'all',
})

// in the root component: start once, mounted, never at import
export function useLive(): void {
  useEffect(() => live.start(), [])
}
```

- An unparseable frame invalidates every pushed query, at most once a minute (`unreadableEveryMs`); a frame `map` throws on counts as one.
- `aggregates` names the slower tier (2 s) among `roots`; every other root is the list tier (250 ms). Burst frames collapse; a frame never refetches per event.
- `patch(frame, client)` is the explicit `setQueryData` seam, for a frame that carries the whole new value and nothing private; `map` returns `'none'` to skip the invalidation.
- Never open a stream yourself: no `new EventSource`, no `new WebSocket`, no `getReader()` loop. A file that implements a `Transport` is the one place a socket may be constructed; the WebSocket recipe is `node_modules/basalt-ui/docs/recipes/websocket-transport.md`. [lint:data-primitive]
- Never build the client with `new QueryClient()`; use `createQueryClient()`. [lint:data-primitive]

## Indicator and age on every live surface

- A page with a `ticker` or `pushed` query mounts `ConnectionIndicator` from `basalt-ui/page` (`connection={useConnection()}`) or a `RefreshButton` (`scope="global" {...useFreshness().button}`); a live page with neither shows data of no stated age.
- `ConnectionIndicator` takes `connection` as a required prop, so an unwired indicator fails the type check instead of rendering nothing. [type:ConnectionView]
- A refresh control takes its props from `useFreshness()`; `onSync` invalidates the keys and `error` is the failing query's message. `source` also returns `sourceAt`; `button.dataAt` and `button.dataStale` make the button print the data's age and mark it stale; a page whose data is a third party's passes `source` and `sourceMaxAge`. [type:FreshnessView]
- A page scope (a server job with its own last-run time) passes the job's own `lastCompletedAt` and message to `RefreshButton`, never the global ones.
- Paused without data is Offline copy, not Loading; stale data stays visible with its age.

## Server checklist

- Every frame has a monotonic `id:`, and the stream honours `Last-Event-ID` (or the cursor param named in `resume`); without ids the app is cursorless (below).
- First event after connect is the `greeting` (`hello`), so "stream up" is not inferred from a proxy's first byte.
- A heartbeat (comment or named event, listed in `beats`) at least every 15 s: the watchdog trips at three times `heartbeatMs`.
- A refused token answers 401 or 403 (WebSocket: close 4401) and never 200 then close: a terminal status stops the retry.
- A lost cursor answers 410; the channel then delivers `reset: 'expired'` and restarts without one.
- A finite stream ends with a named `end` event (`end: 'end'` or `end: '[DONE]'`), then the channel is `done` and does not reconnect.
- A receiver that falls behind gets a `lagged` frame or a close, not silence; turn off proxy buffering for the stream route.

## Cursorless mode

- No `resume` and no ids: every reconnect after the stream was live is a `reset: 'gap'`, and `onGap` decides what that invalidates (default `'all'`; pass a predicate to spare an expensive root).
- `pushed.safety` is mandatory here and the only bound on silent loss; set it to the longest age the page may show, never `false`.
- Two optional server changes make that bound a detected gap: an `id:` per event and a `lagged` signal.

## Offline semantics

- `ConnectionView.state` is `live` (stream up), `polling` (no stream, ticks running) or `offline`; it never flips `onlineManager`.
- Offline is three consecutive classified network failures (a fetch `TypeError` or the network error the shared fetch throws) with 5 s hysteresis; any HTTP response resets the count.
- A schema error, a shape error, `unwrap`'s null-data throw and a failed `external` poll are not network failures and never take the page offline.

## SSR and privacy

- Under SSR nothing starts: no timer, no fetch, no socket; `useConnection` and `ConnectionIndicator` render the idle state and hydrate without a mismatch.
- Start the channel in a mount effect: a module body, a loader or a component body would run it on the server.
- A frame names what changed; the data comes through the authorized query, so authorization stays on the fetch. Use `patch` only for a frame you would also show to every subscriber.
- Send the token in `headers` (read on every reconnect); a socket cannot, so its URL carries a short-lived ticket and stream URLs stay out of access logs.

## Settle, reload, persist, multi-tab

- Settle: a synced value adopts the server's copy only after its own write window (2 s) has passed; `createSyncedState` owns the gate, `pauseWhileMutating` covers just the PUT in flight.
- Reload: `channel.frames()` throws on a `reset` (`name` `'ChannelReset'`); a loop catches it and reloads the list once. A page that cannot trust its list reloads on `reset: 'gap'` too.
- Persist: a user preference is `createSyncedState`; `persisted.setStorage` is per device (no rev). Snapshot: `PersistQueryClientProvider`, build-id `buster`, `gcTime >= maxAge`, `shouldDehydrateQuery` allowlist, `onSuccess` invalidates all.
- Multi-tab: each tab owns its channel (closes 1 s after last use, at once if hidden). No leader election; cross-tab preference changes ride the storage event.

not guarded:

- Every live page mounts an indicator or a refresh control; nothing checks it.
- Never put a long-lived token in a stream URL, and never start a channel at import, in a loader or in a component body.
- Never log frame payloads; log the event name and id.
- Never treat a `reset` as a change frame; it means frames may be missing.
