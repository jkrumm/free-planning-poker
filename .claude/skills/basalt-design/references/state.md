# State

Where a value lives, decided in this order. Props are in the generated docs: [defineControls](node_modules/basalt-ui/docs/define-controls.md), [persisted](node_modules/basalt-ui/docs/persisted.md), [createSyncedState](node_modules/basalt-ui/docs/create-synced-state.md), [externalField](node_modules/basalt-ui/docs/external-field.md); the lane law is `basalt-state.md`.

## Where the value lives

One home per kind of state; the first line that fits wins.

- A link reproduces it (a filter, a tab): a `defineControls` URL field; the link carries it.
- This device keeps it (the rail, a draft): `persisted`; other tabs follow.
- The person keeps it (a unit, a language): `createSyncedState`; other tabs and devices follow.
- Records the server owns: a `liveQuery` and a mutation; every reader refetches.

- Live client state another module owns (a timer, a selection) binds through `externalField`; the recipe is [memory-state](node_modules/basalt-ui/docs/recipes/memory-state.md). A save shown before the server answers is [optimistic](node_modules/basalt-ui/docs/recipes/optimistic.md).
- Server data and a draft of it stay separate.
- A synced page shows `status`; `error` means the fields rolled back, so it offers Retry bound to `retry()`.
- Sign-out sets `owner()` to `null`, then `persisted.clearOwner(id)` and `queryClient.clear()`.
- A changed stored shape bumps `version` and passes `migrate`; without it the old value is dropped.
- `persisted.setStorage` swaps every store's backend and has no rev or retry: never the home of a value that follows the person.

## Page state against global memory

- Page state belongs to the page store and resets when the page is left. Global memory is a device preference that outlives the page; it is a preference, not a link.
- A remembered value rides on the nav target and resolves at click time, so Back never re-applies today's preference and a deep link wins. The recipe is `docs/recipes/remembered-values.md`.
- An override on a card names its source: the cue and the reset action come from the renderer, so a local value shows itself.

## Persisted or URL

- Ask "would I send this to a colleague?" Yes is the URL; no is `persisted`.
- A control reads and writes through its handle only, so one field can move lane without a rewrite. An external store handle has no lane and never reaches the URL or storage.

## Server rendering

- The server renders `initial`; a stored value shows after hydration. Create a store per request and keep it in router context, with the store off the module scope.

not guarded:

- Never write `localStorage` or `window.location` directly; a raw key escapes the envelope, the version and `clearOwner`.
- Never read storage inside `validateSearch`; a link must stay reproducible.
- Never keep a filter in `useState`; a reload loses it and a link cannot carry it.
