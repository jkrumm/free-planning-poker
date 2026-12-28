---
source: basalt-ui
description: Where state lives — search and local fields, queries, streams, storage and routes.
paths:
  - 'apps/room/src/**'
  - 'arena/entries/table-fable/**'
  - 'arena/entries/table-fable-chart/**'
  - 'arena/entries/table-fable-dash/**'
  - 'packages/table/src/**'
---

# Basalt State

State a control reads or writes is a field handle. A field has one lane, the URL or the device; it reads its lane and falls back to its declared fallback (a URL field with `remember` reads the last pick first).

## Fields

- A filter, tab, range or view is a `field` handle from `basalt-ui/router`, never `useState`. [type:ControlHandle]
- Read a handle (a field, a `persisted` store, a synced state) with `useControl(handle)` from `basalt-ui`, never by calling its hook as a method, which the React Compiler caches; its `clear()` unsets and never writes the fallback. [type:ValueHandle] [type:ControlHandle]
- A value another store owns binds through `externalField`, with no lane of its own. [type:FieldLike]
- Table view state persists through a `ViewStore`. [type:ViewStore]

## Queries and freshness

- A query is a named `queryOptions()` or `liveQuery()` definition under `src/queries/` that a component imports; never a query key or a fetch written in the component. [lint:query-home]
- Declare freshness with `liveQuery(queryOptions, class)`, which does not compile without a class; never `refetchInterval` or a timer that invalidates. [type:Freshness] [lint:data-primitive]
- Build the one client with `createQueryClient()`; use `queryClient.query()`, never `ensureQueryData`, `prefetchQuery` or `fetchQuery`. [lint:data-primitive]
- Open a stream with `createChannel` through the Transport seam; never an `EventSource`, a `WebSocket` or a reader loop of your own. [lint:data-primitive]
- Pass a chart the query state and the real data; a fallback array paints an empty chart as loaded. [lint:data-primitive]
- Connection, freshness and channel state reach the UI as `ConnectionView`, `FreshnessView` (fed by `useConnection` and `useFreshness`) and `ChannelStatus`. [type:ConnectionView] [type:FreshnessView] [type:ChannelStatus]

## Storage

- Persist through `persisted` or a store field; never write `localStorage` directly. [lint:data-primitive] [type:StorageLike]
- A storage backend is synchronous; an async backend preloads before the first render. [type:StorageLike]

## Routes

- Read search state through the store's hook; never `useSearch({ from: '<literal>' })`, and link a store-backed route by reference. [lint:router-search]
- Never wrap the route outlet in a view transition; a route validator is pure. [lint:router-search]
- A link prop takes a `LinkHref`: a route is `navTarget(...)` and an outside URL a literal or `externalHref(url)`, a runtime in-app path with no router installed `inAppHref(path)`; a bare path does not compile. [type:LinkHref]

not guarded:

- Under SSR a field reads URL then fallback until hydration commits; never read a stored value in a server loader.
- Wrap every API-client call in `unwrap()` so an error branch throws.
- Keep `ai` and `@ai-sdk/*` on one major across packages; `doctor` checks it at install, the editor does not.
- A text box that commits on Enter skips the key while `event.nativeEvent.isComposing` is true; an Enter handler without that check breaks IME input.
- A frame declares the same slots in every phase and fills none before ready: no pill, dash or delta outside the ready phase.
