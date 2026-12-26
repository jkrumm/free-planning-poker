# v9 architecture

The technical contract of the rewrite that ships as release 9.0.0. It binds everything on `master` from the moment v1 is frozen: the current app moves to the branch `v1` and stays in production from there until the cutover, and `master` holds v9 only (`ENGINEERING.md`, "Where v1 lives"). `UX.md` says what the product does and `ENGINEERING.md` how code is written, checked and run. Why each choice was made, and what was rejected: `STRATEGY.md`. Evidence: `research/`.

## Invariants

These cannot be retrofitted. A change to one is a plan change with the owner's verdict, never a side effect of a row.

1. **One origin.** Marketing pages, the room app, the API and the WebSocket are served under `https://free-planning-poker.com`. Storage is per origin, so a second origin would split settings, seat tokens and the service worker.
2. **Room URLs are `/room/<slug>`**, as in v1. Shared links and bookmarks keep working without a redirect. The access code of a locked room rides in the URL fragment, never in the path or the query.
3. **The server is the only writer of room state.** Clients send commands; one pure reducer on the server decides.
4. **A vote value leaves the server only after the reveal**, and before it only to the seat that cast it. This holds for every message, snapshot, log line, span and analytics event. One function builds each seat's view; nothing writes to a socket around it.
5. **A seat is proven by a server-minted secret**, scoped to one room. It is the only credential a participant has. The anonymous device id that v1 already keeps is carried on for counting only: it reaches Postgres as a keyed hash in `visitor_day`, is never stored with a room, a round or a vote, never sent to another seat and never used to authorise anything.
6. **Every server event carries the room's `seq`**; every command carries a client message id. Reconnect is "send my last `seq`, receive a snapshot".
7. **The protocol version is negotiated at connect.** Changes are additive; clients ignore unknown fields and event types. A breaking change raises the version and old clients are told to reload.
8. **Durable state and ephemeral events are separate classes.** Reactions and typing-like signals are never stored and never get a `seq`.
9. **The reducer is pure.** Time, randomness and ids come in through its context argument. Nothing in `packages/room-core` reads a clock, a socket or the network, and it imports no runtime library: no Effect, no framework.
10. **Measurement sets no cookie and shows no banner.** Umami's cookieless script runs in the browser by the owner's ruling of 2026-11-19 and receives no identifier from us. Apart from the device id of invariant 5, nothing is stored on the device that the user did not ask for.
11. **Telemetry carries no vote value, display name, room name, topic title, tracker key or access code.** A room appears as its numeric id; a seat as its index.
12. **One process owns a room at a time**, enforced by an epoch column in Postgres, not by routing.
13. **The topic is the unit of estimation.** A round is one attempt at a topic, and the agreed value belongs to the topic. Topics and rounds carry ids minted by the reducer (UUID v7), so an event is published before it is stored and can be referenced from outside.
14. **Access is decided when a seat is minted.** A locked room checks its access code there, once; afterwards the seat secret is the credential. The code keeps strangers out and is no secret among members: every seat sees it and every invite link carries it. Nothing in a room belongs to one seat: there is no owner, no admin and no key (owner ruling of 2026-11-20).
15. **One result contract.** A revealed round and a decided topic each have one JSON shape, defined in `packages/room-core`. History rows, exports, embed messages and later webhooks carry that shape and no other.
16. **Activities are namespaced.** Estimating is one activity, `poker`, and its commands, events and its part of the view carry that name. Seats, roles, presence, access and the topic queue belong to the room. A second activity adds a module and changes none of these.
17. **One namespace for addresses.** Every number and every name that leads to a room is one row of one table, keyed by the address. Finding one, claiming a free one and taking over a released one are each a single statement.
18. **No visible string lives in a component.** Everything a person reads comes from the message catalogue, numbers and dates go through `Intl`, layout uses logical properties, and a room's URL carries no language. 9.0.0 ships the room in six languages to prove it.

## Topology

![One origin, split at the edge: marketing on a Cloudflare Worker, the room app, API and WebSocket in one container on the VPS](diagrams/topology.svg)

| Path | Served by | Notes |
|-|-|-|
| `/`, `/guide`, `/analytics`, `/roadmap`, `/contact`, `/imprint`, new content pages | Cloudflare Worker with static assets (`apps/site`) | Astro static output, served as static assets. No Worker code runs in front of it. |
| `/room`, `/room/<slug>` | `apps/api` on the VPS | Returns the SPA shell. Hashed assets under `/_room/*`. |
| `/api/*` | `apps/api` | HTTP API, and the WebSocket at `/api/ws/<slug>`. |
| `/api/u/*` | Umami on the VPS, through Traefik | The tracker script and its collect endpoint on our own origin (`TRACKER_SCRIPT_NAME`, `COLLECT_API_ENDPOINT`), so the browser contacts no second host. |

The split is made at the Cloudflare edge: a Worker route on `/*`, and narrower routes with no Worker for `/room*`, `/_room/*` and `/api/*` that fall through to the tunnel and Traefik. Proven on the beta host on 2026-11-23 (row `v9-edge-routing`, `evidence/edge-routing.md`): the routes with no Worker carry `/room*`, `/_room/*`, `/api/*` and the WebSocket, so the fallback (the Worker proxying those paths with `fetch`) is not built. The Alchemy stack (`infra/alchemy.run.ts`) keeps those routes. Until cutover the whole of v9 runs on `https://next.free-planning-poker.com` with `X-Robots-Tag: noindex`.

The API container serves the SPA it was built with, so client and server ship as one image and one version. It holds no docs: a `/docs` or `/docs/*` request that reaches it, as on a self-hosted install, is a 302 to the same path on the public site. The same image with a Postgres container is the self-hosting story and the system under test in E2E.

## Repo map

The table of modules, what each holds and what it may import is root `AGENTS.md`, "Repo map"; `boundaries.toml` holds it as data, and `make check-fast` fails on an undrawn arrow or an unlisted module. Effect is allowed in `apps/api`'s `src/app`, `src/db` and `src/jobs` only, and in the API's tests (outside the modules of that table, `infra`'s Alchemy stack uses it too).

Database access lives in `apps/api/src/db` and is not a package: only the API touches Postgres. `@fpp/room-core` is the deep module of the system; every other module is an adapter around it.

## Stack

Versions as read on 2026-11-18; a row that installs one checks it with `agw web package` and pins it exactly.

| Concern | Choice | Version line |
|-|-|-|
| Runtime, package manager, unit test runner | Bun | 1.4.x, one exact pin for local, CI and image |
| HTTP and WebSocket server | Elysia 2 with Eden Treaty for the typed HTTP client | A release candidate, exact, by the owner's ruling of 2026-11-19: 1.4 takes security fixes only, and a later move would touch every route and hook. The version is the one basalt-server's `versions.json` names (`2.0.0-rc.5` since 2026-12-03); `basalt-server doctor` fails another. Of the official plugins only `@elysia/eden`, at its `rc` tag. See "Server" for how the release candidate is contained |
| Server lifecycle, telemetry bootstrap, test kit, server lint preset | basalt-server, the estate's package for Bun and Elysia servers (owner ruling of 2026-12-02): `createLifecycle` owns signals, boot steps, the drain and `/api/health`; `startTelemetry` owns the OpenTelemetry SDK; `basalt-server/test` gives `freePort`, `until` and `startTestDatabase`; `basalt-server doctor` runs in `make check-fast` | exact, in `apps/api/package.json` |
| I/O that can fail, in the API | Effect, in `apps/api`'s services folders only (`src/app`, `src/db`, `src/jobs`): the Postgres store, jobs, the HTTP client of the messages, startup and drain | 4.2.0 exact (basalt-server's `versions.json`); nothing from `effect/unstable/*` beyond the modules the tsconfig plugin names |
| Validation | Zod 4 for protocol frames in `packages/room-core`, Elysia's `t` (TypeBox 1.x) for HTTP routes. The SPA imports protocol types only and ships no validator | Zod 4.x |
| Languages | a compiled message catalogue shared by the room app and the site: Lingui 6, whose catalogue files become chunks loaded for the language in use (in the room app one per language). Paraglide JS lost the spike of `v9-room-plain`: its message functions hold every language, so no language is a chunk of its own and the entry grew by 18 kB gzip for 150 messages in five languages (`research/r24-i18n.md`) | 6.12.0 exact |
| Database | PostgreSQL on the shared VPS instance, schema `fpp` | 18 |
| ORM and migrations | Drizzle | drizzle-orm 1.0.0-rc.6 on its Effect driver (`drizzle-orm/effect-postgres`) over `@effect/sql-pg`, through basalt-server's `basalt-server/effect/db`; drizzle-kit 1.0.0-rc.6. The release candidate is the version basalt-server pins |
| Room app | React with the React Compiler, Vite, TanStack Router (file routes, client only) | React 19.3, Vite 8, Router 1.170 |
| Design system | basalt-ui, profile `app` in `apps/room`, `site` in `apps/site`, `parts` in `packages/table` (every root: `.basalt/manifest.json`) | 3.x, see "basalt-ui" |
| Marketing site | Astro, static output, MDX content collections | 7.4 |
| Lint, format, types | oxlint, oxfmt and tsconfig from the `basalt-config` base (exact tool pins, compared in `make check-fast`), plus basalt-ui's presets once 3.x is installed | as basalt pins |
| Component tests | `bun test` on happy-dom with basalt-ui/testing; layout, axe and screenshots with Playwright in its pinned image | 1.65 |
| End to end | Playwright | 1.65 |
| Property tests | fast-check | 4.10 |
| Load | k6 with `k6/websockets` | 2.x |

Not used, with the reason in one clause: Preact (Base UI and Motion run on it only through an unofficial compat path); TanStack Start (the room app has no server rendering to do and the marketing site needs content tooling Astro has); TanStack DB, Zero, ElectricSQL, SpacetimeDB, Yjs (they replicate rows or documents to clients, which is the opposite of invariant 4, or bring a second store); Effect in the core, the protocol or the browser (a pure function gives a runtime nothing to manage, and the client would carry it); Effect's RPC (it sits under `effect/unstable`); Turborepo (the whole fast tier of a repo this size is planned under 60 s without a task graph; revisit when `budgets.fast` is breached); Valkey for room snapshots (Postgres already gives the compare-and-set invariant 12 needs); a Python analytics service (rollup tables in Postgres replace it); `@hyperdx/browser` (it persists a session and offers replay, see "Measurement").

### basalt-ui

npm serves 3.0.0 since 2026-12-02, and the first row of stage 2 installs it. The server side has the same kind of package, basalt-server, which `v9-api-basalt-server` adopted in `apps/api` on 2026-12-03.

basalt covers the chrome: dialogs, sheets, menus, forms, toasts, the settings and insights screens, charts through `basalt-ui/charts`. The game surface in `packages/table` is bespoke: it positions seats and cards from room state, which basalt's `primitive-bypass` lint denies outside its geometry seam. The arena was built before basalt-ui 3: its entries use basalt-ui 3's token names from a token file of the arena's own, and `packages/table/src` passes basalt's lint as a `parts` root listed under `bespoke` in `.basalt/manifest.json`. Colours come from basalt tokens through a small set of game tokens (felt, card face, card back, glow); no colour literal appears in a component.

A gap found in basalt-ui is filed in basalt-ui and fixed there, never patched here. `ENGINEERING.md`, "Working with basalt-ui", points at the rule.

## Room model

A room has an id (bigint), one or two addresses that lead to it (a number, and a name if someone booked one), a display name, settings, an access mode, at most 30 players and at most 20 spectators. A player who finds the table full is offered a spectator seat.

| Term | Meaning |
|-|-|
| Seat | One participant in one room: index, display name, avatar seed, role, presence, and in the current round either no vote, a hidden vote or a revealed value |
| Role | `player` or `spectator`. There is no other rank |
| Presence | `active`, `away` (tab hidden for 30 s), `reconnecting` (socket lost 3 s or more ago, seat held), `gone` (120 s after the socket was lost; the seat leaves the table but its token stays valid until the room's live state expires) |
| Topic | What is being estimated: a title, an optional link, an optional reference into a tracker (source, id, key, site), a place in the room's queue, a state (`queued`, `active`, `done`, `skipped`) and, once decided, the final value |
| Round | One attempt at the active topic: `voting` → `revealed`. A re-vote starts the topic's next round; the next topic starts its own first round. A room that never names a topic still has one, untitled, per estimate |
| Final value | The card the team settles on for a topic: a label and its number. A reveal of two or more people on one estimate sets it by itself; otherwise a player picks it from the result. It can be corrected for as long as the room is live |
| Deck | Data, not code: an id and ordered cards, each with a label and a number or none (`?`, break). T-shirt sizes map onto the Fibonacci numbers (XS 1, S 2, M 3, L 5, XL 8, XXL 13), so the results of every deck compare |
| Settings | deck, auto reveal, reveal countdown, timer, reactions (on unless switched off; off drops `seat.react` for everyone) |
| Access | `open` or `locked`. A locked room has an access code, which the interface calls the room's password: typed by whoever locks the room, or generated. It is shown to every seat and carried in the fragment of every invite link, and it is checked when a seat is minted |
| Address | What stands in the URL after `/room/`. Either a number (six digits, drawn for every new room) or a name (3 to 30 characters of `a-z`, `0-9` and `-` with at least one letter, booked by the team; `new` is reserved, it is the address that creates a room) |
| Activity | What the room is doing. 9.0.0 has one, `poker`. Seats, roles, presence, access and the topic queue belong to the room and outlive any activity |

Rules the reducer enforces:

- A vote counts for the round id it names and is rejected for any other. It can change until the reveal and never after.
- A reveal needs one vote. Auto reveal fires when every `active` player has voted and waits out the countdown, which any seat can cancel.
- Every seat may reveal, settle, move on, edit the queue, kick, change a role and change settings (v1's behaviour, extended to what is new), a spectator's included: the person running the meeting usually sits out. A spectator holds no card, so it may not vote, and it counts neither for the voted meter nor for auto reveal. Locking and naming go over HTTP, which asks for any seat of the room.
- `poker.settle` is accepted for a topic whose latest round is revealed and produces `topic.decided`. A reveal of two or more people on one estimate carries the decision in the same step; a lone vote does not.
- Moving on marks an undecided topic `done` without a value, or `skipped` if it never had a reveal. The queue holds at most 200 open topics. A live room keeps its latest 500 closed ones: past that, the closed topic that stands first in the queue leaves the state with its rounds, while its row stays in Postgres and history still lists it. An untitled topic without a reveal is dropped when the room moves on, and not stored.

**Nobody owns a room.** The owner ruled on 2026-11-20 that a room has no owner: whoever sits at the table runs it, a spectator included, and its lock and its name take any seat of the room. So there is no owner's key, no admin and no facilitator flag, and nothing to recover when the person who opened the room is on holiday. The price is that any seat can lock a room or rename it; both are visible to everyone at once, announced in the room, and undone by any other seat. What needs a credential that outlives a meeting (an automation that fills the queue, a webhook) gets a token that any player mints and any player revokes, when those features are built.

**A lost seat is taken back by name.** A cleared browser loses the seat secret. Joining with the name of a seat that is `reconnecting` or `gone`, or `active` within its 3 s grace with no socket, gets that seat's place back: its index and its name. It does not get the seat's hidden vote of the running round, and it receives a new secret. The seat secret stays the only proof of who someone is (invariant 5); a name returns a place at the table and nothing that was private.

**The lock keeps strangers out; it is not a vault.** The owner ruled on 2026-11-20 that a protected room must be effortless to share and need not withstand an attacker. Hence:

- Whoever locks the room types a password or takes a generated one: six characters from 31 letters and digits that cannot be mistaken for each other (about 30 bits), the same in every language. A typed one has 2 to 32 characters of any kind, trimmed of surrounding white space. Upper and lower case count as the same (both sides are compared after Unicode NFKC normalisation and case folding), so a password read out loud works.
- It is stored readable and shown to everyone seated, so the field says so before anyone types a password they use elsewhere.
- Every copied link carries it as its fragment, percent-encoded: `/room/482913#k7m2qx`, and `#caf%C3%A9%20au%20lait` for a typed "café au lait". Percent-encoding is what a fragment allows; the client writes it with `encodeURIComponent` and reads it with `decodeURIComponent`. Base64 would add nothing but an unreadable link. The browser never sends a fragment to a server, so the password is in no access log and no referrer, and a test asserts that no analytics event carries it. The client sends it in `hello`.
- A device that got in once keeps the password with the room in its storage. A bookmark without the fragment then opens the room without a question. A browser that blocks site data keeps neither: the room runs on a store in memory, says once that a reload loses the seat, and asks for the link again.
- A link without the fragment on a new device opens the table behind one field. After sixty wrong attempts within a minute on one room, or five from one client, further attempts are refused for a minute. A client is an IPv4 address or an IPv6 /64; a proxy that names none is no client (HTTP API).
- Any seat can change the password or remove the lock, and chooses whether the people already seated stay.

**A room is reached by a number, and by a name if someone books one.** v1 gives every room a number, six digits where it drew it itself, and lets a team name it, and never takes either back. v9 keeps both kinds and adds the way back into the pool.

| | A number | A name |
|-|-|-|
| What it is | six digits, `482913` | chosen by the team, `team-alpha` |
| Who gets one | every new room, drawn at random | a room whose team books one, at creation or later |
| Good for | reading aloud in any language, typing on a phone | a room a team comes back to |
| Held | three months after the room's last visit | six months after the room's last visit; a name from v1 at least twelve months from the import |
| When a name is booked | the number stays valid for 30 days, then is released | |
| When a name is changed | | the old name stays valid for 30 days, then is released |

Digits and not words for the default, because a number reads the same to a team in Madrid, Shenzhen and Munich (owner ruling of 2026-11-20). Six digits give 900,000 numbers. With a three-month hold the pool runs out only if 900,000 rooms are opened within three months. Should more than half ever be held, new rooms draw eight digits; the six-digit numbers stay valid. The code does not switch by itself: raise `NUMBER_DIGITS` (`apps/api/src/core/holds.ts`) to eight.

v1 also kept numbers of other lengths and names of digits only. Such an address is looked up like any number (`parseSlug` takes 1 to 15 digits), but the generator never draws one and nobody can book one.

A hold is renewed by every visit, so a team that meets every sprint keeps its number for as long as it wants it. A team that meets less often books a name, and the room says so when a hold is about to end.

Released does not mean deleted:

- Until another room is given the address, the room opens as before, and opening it holds the address again.
- The generator hands out numbers that were never used first. Among released ones it takes the one unused for longest. A released number is therefore reused only when the unused ones run short.
- When an address does go to a new room, the old room loses it and keeps its rows. Its rounds stay in the statistics, and it stays reachable by its other address if it has one.
- A device that remembers a room also remembers when that room was created. If the address now leads to a different room, it shows a notice before seating anyone at a stranger's table.

The server needs no pool of free numbers. `room_slug` is keyed by the address, so one lookup says free, held or released. The generator draws eight candidates and asks once; the claim is one statement, so two teams never get the same number:

```sql
-- which of these drawn numbers can be taken right now?
-- never used first, then the one released longest ago
SELECT c.slug
FROM unnest($1::text[]) AS c(slug)
LEFT JOIN fpp.room_slug s ON s.slug = c.slug
WHERE s.slug IS NULL OR s.release_at < now()
ORDER BY s.release_at NULLS FIRST
LIMIT 1;

-- take it: a free address is inserted, a released one changes hands,
-- a held one returns no row
INSERT INTO fpp.room_slug (slug, room_id, kind, is_primary, release_at)
VALUES ($1, $2, 'number', true, now() + interval '3 months')
ON CONFLICT (slug) DO UPDATE
  SET room_id = EXCLUDED.room_id, kind = EXCLUDED.kind,
      is_primary = true, release_at = EXCLUDED.release_at
  WHERE fpp.room_slug.release_at < now()
RETURNING slug;
```

With 100,000 numbers held, one random candidate is taken 11 % of the time and eight in a row practically never. Booking a name is the second statement with `kind = 'name'` and six months. The row that builds this proves the claim under concurrent requests (`research/r22-invite-links-room-names.md`).

## How a change happens

The room is one aggregate in the sense of domain-driven design: one consistency boundary, one writer, one step at a time. The vocabulary carries over; the building blocks are functions and plain data, not classes.

| Domain-driven design | Here |
|-|-|
| Aggregate | the room: seats, the topic queue, the running round. Nothing outside it changes in the same step |
| Command (use case) | an intent from one seat: `poker.vote`, `topic.add`. Its shape is validated at the edge; whether it may happen is judged against the room's state |
| Domain event | a fact in the past tense: `poker.voted`, `poker.revealed`, `topic.decided`. Nothing else is published |
| Invariant | enforced twice. `decide` refuses a command that would break a rule. `check(state)` asserts the whole state after every step in the tests and the simulator |
| Value object | a branded type whose parser is its only constructor: `Slug`, `SeatIndex`, `Card`, `Deck`, `TopicRef`, `AccessCode`. Immutable, compared by value |
| DTO | two shapes leave the server: the event, the same for every seat, and the view, built per seat. Between state and wire there is no mapping layer |
| Repository | the room store port: claim, snapshot, release |

Three pure functions in `packages/room-core` carry it:

```ts
decide(state, command, ctx): Event[] | Rejection // may this happen, and what follows?
evolve(state, event): State                      // the only place the room changes
project(state, seat): View                       // what this seat may see
```

`step(state, command, ctx)` runs one command through `decide` and `evolve` and adds the command's id to the room's log of accepted ids, a command that changed nothing included, so a repeat is acknowledged and never applied twice; that log is the one thing `step` writes itself. The client runs a fourth, `evolveView(view, event): View`. It applies the same events to its own view and needs a full view only at `welcome`.

- **No classes**, because state is copied as it is into the snapshot and into the simulator's trace, and one function projects it onto the wire. Instances would need a mapper at each of those borders, and a mapper is where a hidden vote leaks. A branded type gives the guarantee that matters without the mapping: a `Card` enters the core only through its parser.
- **Not on the client**, because a client that holds the room's state holds the hidden votes. The server decides everything. The client runs what needs no secret: the view, the layout, and optimism for its own vote.
- **Shared and not shared** is decided by the package's entry points (`exports` in `packages/room-core/package.json`): five are in the table below, and `/themed-decks`, `/http` (types only) and `/rules` are the others; only the page `/how-it-is-built` runs `/rules` in a browser:

| Entry point | Holds | Runs in |
|-|-|-|
| `/protocol` | Zod schemas, types, decks | the server, where a frame enters |
| `/types` | types, names, decks and value-object parsers, no Zod | every browser bundle |
| `/view` | `evolveView`, selectors, `distribution`, `isConsensus`, the paste parser | the room app, the arena, the landing demo |
| `/server` | `step`, `project`, the runtime | the API, tests |
| `/sim` | the simulator, bots, scenarios | tests, the arena and the landing demo, which play a room without a server |

![One vote and one reveal, from the tap to every screen](diagrams/command-flow.svg)

**Latency.** The seat that votes sees its card at once: the client marks it pending, settles it on `ack`, and takes it back on `nack` with the reason. Nothing else is optimistic. A reveal, a decision or a kick appears when its event arrives, so every screen changes in the same fan-out. The target is 100 ms from command to fan-out at the 99th percentile.

**Races.** The room loop is synchronous: one command runs through `decide` and `evolve` to the end before the next starts. Commands can therefore only arrive in an order, and the rules say what each order means.

| Situation | Outcome |
|-|-|
| A vote arrives after the reveal | `nack round_closed`: every command names its round |
| Two people reveal at once | the first reveals; the second is acknowledged and changes nothing |
| A vote changes during the countdown | accepted; the countdown runs on |
| "Decide" and "vote again" cross | the first wins; the second names a round that has moved on and is refused |
| A command is sent twice after a reconnect | the same `id` is answered again and applied once |
| An event is missed | the client sees a gap in `seq`, reconnects, and gets a fresh view in `welcome` |
| Two server versions run during a deploy | one owns the room, by the epoch in Postgres (invariant 12) |

**Failures** come in three kinds and are never mixed.

- **A refusal is a value.** A command the rules reject returns `nack` with a reason from a closed list, and the interface says what happened. Nothing is logged as an error.
- **A bug is an exception at the command boundary.** `evolve` returns a new state and the old one is replaced only on success, so a command that throws leaves the room as it was. It is recorded once and its sender gets `nack internal`.
- **An outage is waited out.** With Postgres away, rooms play on from memory. Snapshot and history writes are retried with backoff; health reports degraded and the alert fires; new rooms are refused until it returns. A process that dies during the outage loses what it had not written. That is the stated limit.

## Protocol

`protocol.md` is the protocol's one description: the transport, every frame, command, event, rejection reason, close code and limit, with a fixture of each frame, command and event under `packages/room-core/fixtures/v<version>/`. What this document leans on:

- JSON text frames over one WebSocket at `/api/ws/<slug>`. The version travels in `hello` (invariant 7), and the fixtures of the last released version keep passing forever (rule `protocol.md`).
- Every event is identical for all seats, so one publish serves the room. A seat reads its own hidden vote only from its `welcome` view, its own command or an `own` frame; a full view is sent only in `welcome`.
- The lock and a room's addresses are not commands: they are I/O, go through the HTTP API and reach the room as an event. A join, a lost connection and a timer are server commands, never accepted in a `cmd` frame, so they too change the room only through events.
- The API answers the room shell with `Referrer-Policy: no-referrer` (`apps/api/src/http/spa.ts`), because a room's address is its path; the proxy's router for `/room` must not replace it.
- The limits from the first version are in `protocol.md`. Outside it: the proxy limits requests per client address (the `vps` repo), and a client reconnects with full jitter, base 500 ms, cap 30 s (`packages/room-client/src/backoff.ts`).

## Server

`apps/api` is built as ports and adapters, so the room logic runs unchanged against real and fake infrastructure.

| Port | Production adapter | Test adapter |
|-|-|-|
| Transport (accept, send, publish to room, close) | `Bun.serve`'s native WebSocket handler (`apps/api/src/ws/bun.transport.ts`), the winner of the bake-off below; one pub/sub topic per room | in-memory transport from `@fpp/room-core/sim` |
| Room store (claim, snapshot, release) | Postgres | in-memory map |
| History (topics, rounds, estimating days, rollups) | Postgres | in-memory |
| Clock, id source | system | seeded |
| Telemetry | OpenTelemetry through `@fpp/telemetry`'s facade, on the providers basalt-server's `startTelemetry` registers | recorder; basalt-server's `recordingTelemetry` |

**`Bun.serve`'s native handler carries the rooms**, with Elysia serving every HTTP route through its fetch. It was chosen by measurement on 2026-11-22 (row `v9-api-ws`) over Elysia 2's `.ws`, the owner's preference, which would have won a tie, and Effect's socket server. Bun's handler had the lowest 99th percentile from command to last fan-out; Elysia was outside the 10 % that would have kept it, and Effect was three to seven times slower. The method and the numbers: `evidence/transport.md`.

One clock timer drives the runtime. Bun's payload ceiling is 64 KB because Bun ends a larger frame without a close code, and the runtime closes anything above 16 KB with 1009. The room server keys a connection by its own id, encodes outgoing frames itself (checked by types and the contract suite, not at run time), takes the room's address from the path, and keeps every framework import in `apps/api/src/http` and `apps/api/src/ws`. The runtime is Bun and the HTTP framework is Elysia 2 (owner ruling of 2026-11-20), a release candidate pinned exactly: a version bump reruns the contract suite before it merges, and nothing installs by tag, because `latest` on npm is the 1.4 line and tags have moved before.

**Effect, where I/O fails.** The API's adapters and its composition root are written with Effect 4:

- the Postgres store: debounced snapshot writes, retries with backoff, the wait during an outage
- the jobs: sweeps, rollups, the sample of the open tables and the daily read of Umami on a schedule
- startup and the drain: one layer of services in one runtime (`bootRuntime` of basalt-server), built as a boot step and disposed as a drain step, which releases what the layer acquired in reverse: the jobs stop, the writes still in flight land, the pool closes; telemetry shuts down last, so it still exports what those steps recorded

The ports stay plain interfaces that return promises, so the runtime, the simulator and every test double never see Effect. The room loop stays synchronous TypeScript, and so does the core: a pure function gives a runtime nothing to manage. Effect 4.0 has been stable since 2026-09-30; it is pinned exactly at the version of basalt-server's `versions.json`, and nothing is imported from `effect/unstable/*` in the API's own code: the unstable modules basalt-server's parts stand on are named in `tsconfig.json` (`allowedUnstableApis`). `apps/api/package.json` declares the layout `basalt-server doctor` checks: `src/http` and `src/ws` are the edge, `src/app`, `src/db` and `src/jobs` the services (a repository is an Effect on the pool's `Db`; a promise-shaped port is a facade that runs an effect on the runtime's services), `src/core` the plain TypeScript (types, parsing, the importer's dump reader and plan, the serial queue) that imports neither Effect nor Elysia. The pool reconnects by itself after an outage; the retry schedules (`src/db/resilience.ts`) decide what waits.

**Ownership and handoff.** A room is loaded on first join with `INSERT INTO room_snapshot … ON CONFLICT (room_id) DO UPDATE SET epoch = epoch + 1, owner = $me … RETURNING`; every later snapshot write is conditional on that epoch. A write that finds the row gone (swept after 6 idle hours, or truncated with the unlogged table by an unclean restart of Postgres) puts it back with its epoch; one that finds a row it does not own means another process owns the room: this process closes that room's sockets with 4002 and forgets it. Snapshots are written debounced (250 ms) after each event and flushed on drain. RollHook starts the new container, waits for health, then stops the old one with SIGTERM and the 30 s grace period the compose file sets, so two processes overlap on every deploy. On SIGTERM basalt-server's lifecycle turns `/api/health` to 503, then runs the steps `main.ts` registers, in order: `rooms` (stop claiming rooms, flush snapshots, close sockets with 4002), `sockets` (wait until none is left) and `listener` (the HTTP server stops, in the image not before 7 s after the signal, `DRAIN_LINGER_MS`, so Traefik's 5 s health check has dropped the container first), within 13 s; then the runtime is disposed (the jobs stop, the last writes get 5 s, the pool closes), then `telemetry`, the one step registered last. The process exits 0 when they are done and 1 at 20 s, naming the step that hung; clients reconnect, the new process claims the room, and `welcome` restores each seat. `server.stop` is always raced against a timeout.

![A round survives a deploy: drain, resume and epoch fencing between the old and the new API container](diagrams/handoff.svg)

**Expiry.** A room's live snapshot expires after 6 hours without an event (v1's rule). The room, its settings, its open topics and its history stay, so a room opened again starts from them. Rounds and votes are never deleted by age: they hold no name, they are small, and the insights and the statistics are made of them. What ends is a room's hold on its addresses, under "Room model". 9.0.0 deletes no room: its history holds no name of a person, and its addresses return to the pool by themselves. A job in the API process sweeps hourly.

**Scale target.** One process, 500 concurrent rooms, 5,000 sockets, p99 command-to-fan-out under 100 ms on the VPS. Horizontal scale is out of scope and invariant 12 is what would make it possible later.

## Data model

Schema `fpp` in the shared Postgres, migrations by drizzle-kit, journal in the same schema.

![The v9 data model: room and its names, topic, round and vote, and the two tables behind the numbers](diagrams/datamodel.svg)

| Table | Columns that matter | Purpose |
|-|-|-|
| `room` | `id`, `name`, `settings` jsonb, `access`, `access_code`, `access_epoch`, `origin`, `created_at`, `last_active_at` | everything about a room that outlives a session |
| `room_slug` | `slug` pk, `room_id`, `kind` (`number` or `name`), `is_primary`, `release_at` | the namespace: which address leads to which room, which one the room shows, and from when the address can be claimed |
| `room_snapshot` (UNLOGGED) | `room_id` pk, `state` jsonb, `seq`, `epoch`, `owner`, `updated_at`, `expires_at` | live state for restore and handoff; holds hidden votes and seat-token hashes, never read by anything but the owner process |
| `topic` | `id` (UUID v7), `room_id`, `position`, `title`, `url`, `source`, `external_id`, `external_key`, `external_site`, `state`, `final_label`, `final_value`, `decided_by`, `decided_at`, `created_at` | the queue and the agreed values. Unique on room, source, site and the tracker's id (its key where no id is known), so the same import can run twice |
| `round` | `id` (UUID v7), `room_id`, `topic_id`, `no` (per room), `attempt` (per topic), `deck` jsonb, `started_at`, `revealed_at`, `players`, `spectators`, `distribution` jsonb, `consensus`, `auto_reveal`, `summary` jsonb | one row per reveal; source of insights and exports. `summary` is null for a round played in v9; a round imported from v1 holds there what v1 kept (`average`, `lowest`, `highest`, `count`), with `distribution` `[]`, `deck` `{"id":"fibonacci"}` and `consensus` true when lowest equals highest |
| `round_vote` | `round_id`, `seat` (index in the room), `label`, `value` | per-seat result for the room's own history; no name, no key that crosses rooms |
| `visitor_day` | `day`, `visitor` (keyed hash of the device id) | one row per device per day with a vote. Gives daily, weekly and monthly estimators, new against returning, and retention. Rows older than 13 months are deleted |
| `stat_daily` | `day`, `metric`, `dimension`, `value` | rollups behind the public statistics page, continuous with v1's history |

What the shape decides:

- **Topics are written through.** Queue changes, reveals and decisions are stored when they happen, one transaction per event. A backlog prepared on Friday is there on Monday although the live snapshot has expired: a cold room starts from `room` and its open topics, and its round numbers continue from the rounds stored. A topic removed from the queue is deleted, which only an open topic no round names can be: a queued one a seat removed, or an untitled one nobody revealed. A closed topic the room let go of keeps its row.
- **A value is a label and a number.** `round_vote.value` and `topic.final_value` hold the card's number, null for `?` and break; the label is what was shown. Statistics use the number, screens the label, and a tracker gets whichever its field takes.
- **A tracker reference is complete from the first row:** the provider (`source`), the tracker's stable id, the display key (which changes when an issue moves) and the site or workspace. A pasted line such as "SHOP-123 Checkout redesign" fills the key; a tracker link also fills the provider and the site. The stable id arrives when a host, the topics route or a browser-held connection supplies it.
- **An address is a row, not a column.** A room has one primary address (its name if it has one, else its number); any other row of the room redirects to it. `release_at` moves forward when someone takes a seat at the address, at most once a day (a lookup or an upgrade alone renews nothing), so a lookup needs no second table.
- **Rounds are kept.** No job deletes a round or a vote by age. A room that lost its name to a new room keeps its rows and counts in the statistics.
- **The access code is stored readable.** It is shown to every seat, the interface says so where it is typed, and it guards nothing that the same row does not already hold.
- **No participant names in history.** History names a seat by its index. Who sat there is live state and expires with it.
- **The device id never meets a room.** `visitor_day` holds a keyed hash and a date. The key is a server secret, so a copy of the database cannot be matched to a browser.
- **Rollups are rebuilt from the tables, per day.** `stat_daily` rows are keyed by (UTC day, metric, dimension); every metric, its dimension and its unit is named in `apps/api/src/core/stat-metrics.ts`. The job in `apps/api/src/jobs/rollup.ts` replaces a day's rows in one transaction, so a rerun changes nothing; it runs hourly for today, once more for yesterday on the first tick after midnight UTC, and catches up after a stop. Under an advisory lock, one of two overlapping containers works. A round counts on the UTC day of its reveal, an hour is `[hh:00, hh+1:00)`, a value is a whole number in a double, and a rate is never stored. A custom deck's card labels are typed by people, so they are never rolled up by name (`card_votes` has `custom/` only). The metrics `page_views` and `events` are reserved for the importer's rows, which the job never touches. One figure cannot be rebuilt, because no table holds it: `tables_open_peak`, the day's highest count of open tables, which `apps/api/src/jobs/tables-open.ts` raises every five minutes from the rooms its process runs.
- **No table for tracker connections**, now or later: their tokens stay in the browser ("Built for what comes next"). Webhooks get their tables from the row that builds them.

There is no user table, no page-view table and no event table: visits are measured in Umami, product numbers come from the tables above.

**What comes over from v1.** The importer (stage 3) carries:

- every room with its number, of whatever length, and, where it has one, its custom name as a booked name (a name of digits only as a second number address), so each existing link keeps working (`origin = 'v1'`)
- `release_at`, computed from v1's `last_used_at`. Most v1 rooms were opened once, so their numbers arrive released: still open for anyone who comes back, and back in the pool. A v1 name, of digits only or not, is held for twelve months from the import where its own hold ends earlier (`V1_NAME_HOLD`, the plan of 2026-12-23): a v1 visitor's browser holds no v9 record of the room, so a stranger who booked it would seat them without a notice. A team that changes its name in v9 gives that floor up: the old one stays 30 days, as for any room
- one untitled `topic` and one `round` per v1 `votes` row, with what v1 recorded of it
- the days on which each v1 user id voted, as `visitor_day` rows under the same hash a returning browser will produce
- daily aggregates of v1's traffic and event tables in `stat_daily`, and its visits per day (a device's page views with no 30 minutes between two) by country, device class and source group, counted from `fpp_users` and `fpp_page_views` and stored as counts only
- the number of v1's users (the rows of `fpp_users`, one per device that opened the app), one `stat_daily` row; only the count

v1's per-visitor rows with location and device are not imported: of them only those counts are kept. The final MariaDB dump is archived together with its Parquet export. The importer reads v1's schema from the branch `v1`, and reads the dump file itself. A v1 name outside the name rule is mapped by `parseV1Address` (`@fpp/room-core/types`), the one function the room shell is to apply to a v1 link that `parseSlug` refuses. The importer's report counts the v1 addresses without a v9 room and lists each by v1 id and reason. What could not be carried, and the run on a production dump: `docs/v9/evidence/import-rehearsal.md`.

## HTTP API

Routes under `/api`, typed end to end with Eden.

| Route | Does | Proof |
|-|-|-|
| `POST /rooms` | creates a room under a drawn number, and books a name with it if one is asked for and free or released | none |
| `GET /rooms/:slug` | whether the address is free, held or released; the access mode and when the room was created; display name and seat count only for an open room | none |
| `PUT /rooms/:slug/access` | locks with a typed or a generated code, unlocks or replaces the code; on request raises `access_epoch`, which voids every seat | any seat in that room |
| `PUT /rooms/:slug/name` | books a name for the room or changes it; the address it replaces stays valid for 30 days | any seat in that room |
| `GET /rooms/:slug/topics`, `/summary` | history and results as JSON, CSV and Markdown (`?format=json\|csv\|markdown`, JSON by default) | a seat of that room, a spectator's included |
| `GET /stats` | public rollups, cached in the process and for 60 s by `Cache-Control: public, max-age=60, stale-while-revalidate=300` | none |
| `GET /stats/history` | the daily series from the first day with a rounds row to today, columnar (`days`; `weeks` and `months` from their own `from`), cached in the process for 60 s and by `Cache-Control: public, max-age=3600, stale-while-revalidate=300`: the series change hourly; a day rolled before the retention rows (`docs/v9/evidence/stats-rollups.md`) reads 0 for them | none |
| `GET /stats/traffic?days=30\|90\|365\|all` | who visits: page views and visits per day and ranked countries, devices, sources and page groups, cached like `/stats/history` | none |
| `POST /contact`, `POST /feedback` | the mail gateway at `<EMAIL_GATEWAY_URL>/fpp` (7 s timeout); the factory's door at `FACTORY_FEEDBACK_URL` (5 s), with v1's fields and limits | none; the request's `Origin` is in `ALLOWED_ORIGINS` |
| `POST /otel` | the browser telemetry of the room and the site (OTLP/HTTP JSON logs), forwarded as `fpp-room` or `fpp-site` to `<OTEL_EXPORTER_OTLP_ENDPOINT>/v1/logs`; dropped with no endpoint | none; the request's `Origin` is in `ALLOWED_ORIGINS` |
| `GET /health`, `GET /version` | liveness as basalt-server's report `{ status, version, reasons }` (`ok` or `degraded` with the reason `postgres_unreachable` answer 200, `draining` 503); the running build | none |

`GET /stats` answers version 1: `computedAt`, `totals` (rounds, votes, rooms created, consensus rounds (of the rounds two or more voted in, custom decks left out), `estimates` (everybody at the table in a revealed round: `votes` plus the spectators, `spectator_seats`; the figure the start page and `/analytics` show all time, while every rate, average and chart keeps `votes`), and `users`: v1's count plus the new estimators of the days after the import's last one, where a device back after 13 months counts again; absent until an import has stored the count), `consensusRate` (`consensusRounds` over the rounds two or more voted in), `agreement` (over all history, the same rounds: `byVoters` with the rounds and the agreed ones per table size `2`, `3-4`, `5-6`, `7-9`, `10+`, and `bySpread` with the rounds per deck positions between the lowest and highest card, `0`, `1`, `2`, `more`), `last7` (the last seven complete UTC days and the seven before, `current`, `previous` and `change` as in `weekOverWeek`), `weeks` (the last 52, Monday UTC, rounds and consensus rounds), `cards` (votes per card of the built-in decks), `heatmap` (always 168 cells, weekday 1 to 7 by UTC hour, over the same 52 weeks), `tablesOpen`, `tablesOpenByDay` (`day` and the sampled `peak` of open tables, the last 30 UTC days, oldest first, an unsampled day left out), `activationByDay` (`day`, the rooms `created` on it and those `activated`, with a round two or more voted in within seven days, the creation day included; the last 56 UTC days, oldest first, a day not rolled left out, the last seven still filling) and `weekOverWeek`, whose figures are rounds, votes, rooms created and new estimators. The week-over-week figures compare the current week up to today with the previous week over the same number of working days, Monday to Friday in UTC (a Wednesday compares Monday to Wednesday; from Saturday on, all five), with no regard for public holidays; today's day is the hourly rollup's, so it is a little behind. A field is added without a new version; changing or removing one raises it. Correcting what a figure counts, with its name and shape kept, is no new version (the consensus rate leaving one-voter rounds out, the series ending at the last rolled day): a reader that refused the answer would show an older, wrong figure. `tablesOpen` is the rooms running on the process that answers: a room has one owner at a time, so it is never counted twice, and during a handoff a room still on the old process is missed until it moves (the old process answers 503 on health, so traffic is already on the new one). `GET /stats/history` answers the daily series up to the last day the job has rolled, so a day it has not reached is absent and never a zero. While Postgres is away the process serves its last answer, whose `computedAt` says how old it is, and 503 when it has none.

Seat secrets travel in the `Authorization` header (`Bearer <seat token>`), proven against the room live in the process. Business errors are typed responses, `{ error }` with a fixed reason: 400 for a broken name, code or address, 403 `not_seated`, 404 for a malformed address on the two PUT routes, 409 `name_held`, 503 `unavailable` while Postgres is away or no number could be drawn; nothing below a route throws for a user mistake. `GET /rooms/:slug` adds `primary` when the address asked for is not the room's primary one, so the client can correct the URL. A locked room's lookup answers `state`, `access` and `createdAt` only, because its primary address may be its booked name. Eden's type is `App` from `@fpp/api/app`. A module that may not import the API takes the answers' types from `@fpp/room-core/http` (create, lookup, both statistics answers, the JSON summary), which `apps/api/test/answers.test.ts` holds equal to the schemas.

**History routes.** Both read the stored rounds and never a vote: no participant name and no single seat's card leaves, only the counts per card the result contract carries. A seat of any role proves itself, because every seat already sees each result at the reveal; a room that is not live has no seat to prove, so it answers 403 `not_seated` as the PUT routes do. On these four routes an address that leads nowhere answers 403 `not_seated` too, so only the limited lookup and upgrade say whether an address leads to a room; while Postgres is away a token that proves no seat gets 503 `unavailable` for every address. Besides the errors above, an unknown `format` is 400 `invalid_format`. Answers carry `Cache-Control: no-store`.

- **`/topics`** lists every topic in queue order: the topic's reference, `position` (its place in that list, which a closed topic the room let go of keeps), `state`, `decided` (the contract's `topic.decided` with the round that carried it, `id` the topic's, null while open) and `rounds`. A round is `{ result, startedAt, spectators, autoReveal, figures, summary? }`: `result` is the contract's `poker.revealed` (`id` the round's), assembled by `buildRevealedFromCounts` from the stored counts, so a custom deck's cards, which a round never stored, are not needed. `figures` is the lowest, highest and mean of the numeric cards. A round imported from v1 has `summary` and an empty `distribution`, with `voters` and `consensus` as v1 kept them.
- **`/summary`** has one entry per topic: `final`, `open`, `leading` (the most played card of the latest round, an estimate before a special card on a tie), `spread` (lowest and highest numeric card of that round), `rounds` and `durationSeconds` (the sum of each round's time from start to reveal); then `totals` (topics, decided, rounds, `durationSeconds`, `points` as the sum of the final values).
- **CSV** is RFC 4180 (CRLF, a field with a comma, a quote or a line break in quotes, a quote doubled) with a header. `/topics` has one line per round, so a topic nobody has voted on has none: `topic_id, topic_title, topic_url, topic_source, topic_external_id, topic_external_key, topic_external_site, topic_state, final_label, final_value, decided_by, round_id, round_no, attempt, deck, started_at, revealed_at, voters, spectators, consensus, auto_reveal, lowest, highest, average, distribution` (`distribution` is the contract's array as JSON in one cell). `/summary` has one line per topic: `topic_id, topic_title, topic_url, topic_state, final_label, final_value, decided_by, open, leading_label, leading_value, leading_count, lowest, highest, rounds, duration_seconds`. A text cell that starts with `=`, `+`, `-`, `@`, a tab or a carriage return gets a leading apostrophe so a spreadsheet does not run it; numbers are left alone.
- **Markdown** is one table: a line per topic and a totals line for `/summary`, a line per round for `/topics`. A cell's `|`, `\`, `<`, `>`, `[`, `]`, backtick, `*` and `_` are escaped and its line breaks become spaces, so a title cannot add a column, a link or an image to the pasted table.
- **Format by query parameter, not by `Accept`**: Eden types a call by its arguments, a link or a script names its format in the address, and a cache never has to vary on a header. A spectator may read for the reason above. A seat has 30 history reads a minute, `/topics` and `/summary` together, then 429 `rate_limited` with `retry-after`. No paging: 200 topics with 1,000 rounds answer in about 50 ms as JSON (670 KiB) and in under 10 ms as CSV, Markdown or the summary, measured in `apps/api/test/history.server.test.ts` on a private Postgres.

`GET /stats/traffic` answers version 1: `computedAt`, `days` (`from` and the columns `pageViews` and `visits`, one entry per UTC day, `from` null before the first figure), `switchedOn`, `countries`, `devices`, `sources` and `pages` (each `{ name, value }`, largest first). `days` is `365` unless asked for otherwise and ends at the latest day holding a figure. v1's figures, imported, reach its last imported day; Umami's count from that day, which both counted (v1 until the switch, Umami after it), and Umami's earlier days, the beta's, are left out. `switchedOn` names that day, null until Umami holds a day from it. A source is `search`, `ads`, `chat` (teams and chat tools), `sites` (other sites) or `direct` (direct or unknown). An entry under ten visits in the window (views for `pages`) folds into `other`, which comes last. Never a city, a referrer hostname or a room. The counters differ (Umami counted 77 % of v1's figure on the same days), so the seam is named and never smoothed.

`POST /rooms` and `PUT /rooms/:slug/name` share one allowance, because each takes an address out of the pool for months: 20 per client (an office shares one address) and 600 over all within 10 minutes, then 429 `rate_limited` with `retry-after`. A naming counts once its seat is proven, so a stranger's requests spend nothing; a lookup and the socket are not limited by it.

`GET /rooms/:slug` and the socket's upgrade share another count, so nobody walks through the numbers: a client may ask for 100 different addresses within 10 minutes, whether they lead to a room or not, then 429 `rate_limited` with `retry-after`; an address it has asked for within that time stays free. The room app takes the 429 as no answer yet. A client also holds at most 200 open sockets. Both are counted in the memory of the process (`apps/api/src/app/rate-limit.ts`, `apps/api/src/ws/edge.ts`).

`POST /contact` and `POST /feedback` send a message out of the origin. Site and room share it, so there is no CORS: a request whose `Origin` is missing or not in `ALLOWED_ORIGINS` (the list the socket checks; unset it holds the development hosts, a deployment lists exactly its own) is 403 `forbidden_origin`. A field over its limit is 400 `invalid_<field>` (`invalid_body` for a body that is no JSON object); a client's fourth submission within 10 minutes, or the 31st overall, is 429 `rate_limited` with `retry-after` (v1's limits; contact has them too, since v1's form sat behind a feature flag and v9's has none); an upstream that refuses, times out or cannot be reached is 502 `upstream_failed`, recorded with component and action and never with the message, the address or the subject; a route whose two variables are not both set is 503 `unavailable`, which is the default of a self-hosted install. Every limit per client (these, `/otel`'s and the pause after wrong access codes) takes its client from one function, `clientIp` in `apps/api/src/ws/edge.ts`: the header `CLIENT_IP_HEADER` names, else the peer; an IPv6 address counts as its /64. A request without that header from a loopback, private or link-local peer (a proxy) has no client and meets only the overall caps (for wrong codes, the room's). A request body is read up to 64 KB.

`POST /otel` answers 204. A body over 32 KiB is 413, one that is no OTLP logs JSON 400, a client's 121st request within 10 minutes (3,000 over all) 429, a foreign `Origin` 403. The forwarded payload is rebuilt: the resource is the server's (`service.version` is the sending tab's build, a 7 to 12 digit commit hash, never the server's; the record's browser family and major version are read from the request's `User-Agent`), a record keeps the attributes of `BROWSER_ATTRS` (`@fpp/telemetry/otlp`), each only in the shape the client writes (a closed set, a short identifier, a UUID, a whole number, stack frames), its body is made from them, and a time more than ten minutes from the server's becomes the server's. An error is its type and stack frames, never its message; the view holds no numeric room id, so a browser record names no room, and a seat only on a connection record. A collector that refuses is recorded by the API and the browser still gets 204.

## Client

`@fpp/room-client` exposes one object per room: `state` (a store with the seat's view, connection status and pending commands), `send(command)`, `dispose()`. Status is one of `connecting`, `locked` (the room wants its access code), `changed-hands` (the address now leads to a different room than this device remembers), `live`, `reconnecting`, `draining`, `reload-required`, `kicked`, `gone`, `no-room` (the address holds no room: the page says so and offers to make one, under that address where it is a name, else under a drawn number). It reconnects on `online` and on `visibilitychange`, shows `reconnecting` only after 3 s, or at once on the browser's `offline`, and marks the own vote as pending until acknowledged; no other optimism exists. That optimism ends where the vote cannot have arrived: with no answer for 2 s, or at once while the status is not `live`, the vote is `unsent`, so the voter never counts a card for longer than 2 s that the others do not see. The room then draws it as an outline that says so and leaves it out of every count. A command's events arrive one frame each, so the client applies each at once and tells its subscribers once, when none has followed for 4 ms and at most 16 ms after the first: a command whose frames all arrive is drawn whole, and the protocol carries nothing for it. A connection lost between them shows what arrived until the welcome.

The object also has `submitCode(code)` (from `locked`), `acceptNewRoom()` (from `changed-hands`) and `rejoin()` (from `kicked`, `gone`, or `no-room` once a room was made there); `send` returns the answer of the server (an `ack`, a `nack` reason), `offline` and `lost` where none will come, or `ok` with `unsent` for a vote or clear the client dropped before any socket carried it. The state holds `seq`, `pending`, `ownVote` (the own card as shown, before the view holds it, and whether it is `unsent`), the last close code, `welcomedAt` (the client's clock at the last welcome), `clockOffset` (the server's clock minus the client's, from the `serverNow` of the last welcome; `0` before one, from a server that sends none, and once the seat is forgotten), `slow` (in `connecting`, no answer for 10 s: a network may block WebSockets, and the screen says so) and, in `locked`, `pausedUntil` (the pause after wrong passwords, from the reason on the 4005). Its ports are a WebSocket constructor, storage, timers, window signals, a random source, an optional lookup (`GET /api/rooms/:slug`) and an optional lock (`navigator.locks.request`), so a test runs it under Bun with no DOM. Only a vote or a clear waits for a lost connection and is sent again with its id after the resume; of those no socket has carried only the last of a round is kept, and it is not sent where the room already holds what it asks for, so a card picked and taken back offline never reaches the room; any other command is refused while offline. The room's time is the server's: the table's `now` (`packages/table`, the contract) and every countdown and timer of the room read `ports.timers.now` plus `clockOffset`, through the one hook `useRoomClock` (`apps/room/src/shell`), so a device whose clock is off shows the deadlines in the view as they are. The pause of a locked screen is counted on the client's own clock, where the offset is `0`.

**Tabs share one seat.** The token is one per room in localStorage, so every tab resumes the same seat and nobody is evicted. A vote reaches the other tabs as an `own` frame, and a `welcome` carries the card to a tab that was away. A first visit in two tabs mints one seat: a client without a token sends its `hello` while holding the lock `fpp:v9:seat:<slug>`, reads the stored token again once it has it, and releases at the `welcome` or the close; after 10 s of waiting, or where the browser has no Web Locks, it goes ahead unguarded. A seat's `seat.leave` ends it for every tab (the room closes all its sockets, and another tab reads the `seat.left` and ends in `gone`), so the Home button, which is a deliberate leave, gives the seat up only when no other tab sits in that room: each tab holds a shared lock `fpp:v9:sitting:<slug>:<id>` while its page is open, and Home counts the held ones (`AppEnv.tabs`). With another tab the page just moves on and the seat stays. A reload, a closed tab and the browser's Back send no leave and keep the grace.

![A seat's connection states and the close codes that move between them](diagrams/connection.svg)

The figure's 4004 edge is the socket's: for a seat already at the table, the status and the table stay until the new welcome. A close 1000 is a leave only after the seat's own leave; any other is a lost socket.

What happens before a seat is live has its own figure:

![From opening an address to sitting at the table: lookup, a changed address, a locked room](diagrams/entry.svg)

Storage keys, all under the prefix `fpp:v9:` with a schema version inside each value: `profile` (name, avatar seed), `prefs` (sound, calm mode, haptics, notices, theme, language, the panel; schema version 5; a key the prefs no longer have, such as the retired view, is dropped when the value is next written; the side panel's dragged width is basalt-ui's own key, `basalt:panel:rail:width`), `seat:<slug>` (seat token), `recent` (rooms visited: address, display name, creation time, the access code of a locked room, pinned or not; each removable, an unpinned one dropped after six months without a visit), `device` (the device id). On first run the client reads v1's keys `username`, `isPlaySound`, `isNotificationsEnabled`, `preferCardView`, `recentRoom` and `userId` once and writes them into the new shape: each new key is written only where it is absent, no v1 key is deleted, `isPlaySound` becomes `sound`, and `preferCardView` and `isNotificationsEnabled` are read and dropped because v9 has one layout and sends no push notification. v1's `userId` becomes the device id, so the count of returning estimators continues across the cutover. localStorage stays the store: both apps share one origin, and nothing here is worth a cookie or IndexedDB.

**Languages.** Every string comes from one message catalogue, compiled at build time so a screen ships only the messages it uses. Each person's language is their stored choice, else the browser's, else English. A room URL never carries it, so one link serves a mixed team and each person reads the room in their own language. Counts use ICU plurals, numbers and dates use `Intl`, and layout uses logical properties, so a right-to-left language is a catalogue and not a rewrite. 9.0.0 ships English, German, Spanish, French, Simplified Chinese and Brazilian Portuguese. All six are complete in every change and the missing-key check covers them; the runtime fallback to English stays as a safety net. The fixed terms are in `glossary-i18n.md`. A language no native speaker has read is marked "beta" in the switch. Chinese takes system fonts from basalt-ui's Han stack, no web font; long tokens break (`overflow-wrap: break-word`) and Chinese lines are `line-break: strict`. A pseudo-locale with lengthened strings runs in the screenshot tests to catch clipped labels. The site keeps English at the root and other languages under a prefix (`/de/`), with no fallback configured: a page exists in a language only when it was translated whole, and a missing translation is a 404, not an English page at a translated address (`research/r25-astro7-i18n.md`). A translated entry is `apps/site/src/content/<collection>/<locale>/<slug>.md`; each language has one publish switch for its landing page and one for the rest, and `make site` audits the titles, descriptions, canonicals, hreflang, structured data and sitemap of every build. Guides, glossary, comparisons, blog and documentation are to be translated into the five languages as drafts (the owner's expectation, 2026-12-16); whether translated content is published at launch is open. Today all six are translated and published (`apps/site/src/data/landing-languages.ts`); a page changed in English is changed in all six at once.

**Not built.** 9.0.0 has no service worker and no embed mode (`UX.md`, "Not at launch"), and no page can frame the room (`frame-ancestors 'none'`).

## Measurement

Three channels, each with one job.

| Question | Channel | How |
|-|-|-|
| Is the system healthy? | OpenTelemetry → ClickStack | `apps/api`: a span per socket upgrade (`GET /api/ws/:slug` with the status it was answered with; the address lookup is its child), a span per command, one per job run and one for the flush at shutdown, one per hello (`fpp.hello`: the claim's statements and the load and join events are inside it, so it reads as one trace), one per room release (`fpp.room.release`) and one per seat hold that ends (`fpp.seat.hold`), metrics below, structured logs with trace ids. Service names `fpp-api`, `fpp-room` (browser), `fpp-site`, registered in the vps repo's `observability/services.yaml` in the same change that first emits them |
| What do people do? | Umami, with its own cookieless script | One script of about 4 kB on every page of the site and the room app, served with its collect endpoint under `/api/u/` on our origin. No cookie, no banner, no identifier from us |
| How do rooms behave? | Postgres | `topic`, `round`, `visitor_day` and `stat_daily` |

Server metrics: `fpp.ws.connections.active`, `fpp.room.active`, `fpp.room.seats` (histogram), `fpp.command.duration`, `fpp.fanout.duration`, `fpp.ws.closed` by code, `fpp.ws.resumed`, `fpp.deploy.handoff.duration`, `fpp.command.rejected` by reason. basalt-server's job runner adds `basalt.job.runs` and `basalt.job.duration`, labelled by job and outcome. Labels are fixed enums only.

Seat events are log records, not metrics: `fpp.seat.joined`, `fpp.seat.left`, `fpp.seat.kicked` and `fpp.seat.reconnected`, with no attribute but the event name, so a table's presence is counted with no name, room or seat index (invariant 11).

The API also says when it cannot work and what a day brought. `fpp.health.degraded` (error) and `fpp.health.restored` are recorded once each as `/api/health` turns degraded and back. The rollup's first tick of a UTC day records `fpp.day.closed` for the day before, with its rooms (those with a revealed round), rounds and estimators, and `fpp.day.low` when that day and the working day before it each stayed under 19 estimators or 21 rounds; weekends and the days from 24 December to 3 January are left out.

Four service levels:

| Service level | Target |
|-|-|
| Room open | p95 under 300 ms |
| Vote to fan-out | p99 under 100 ms |
| Back after a deploy | p95 under 5 s |
| Rooms lost to another process | none |

Browser telemetry is errors and connection state only: uncaught exceptions, rejected promises and the connection state changes of `@fpp/room-client`, sent as OTLP logs to `/api/otel` with a session id that lives in memory for one page load. Each record names the tab's build and the route pattern, never the path (`@fpp/telemetry/page`). A browser that software drives (`navigator.webdriver`: a test, a probe) sends none of it, so what arrives is visitors'; a drill that wants a record to arrive redefines that flag in its own browser with an init script. The site reports its script errors the same way, as `fpp-site`: two listeners on every page, the reporter loaded by the first failure. The room's build writes source maps beside its files that no file names (`/_room/assets/<file>.map`), so a frame can be read by hand. Some errors have no frames at all, because the browser gives none: a dynamic `import()` that fails, and most errors a platform API raises asynchronously (a `DOMException` such as `InvalidStateError`). No replay. Performance is held by lab budgets in CI; loading speed of real visitors is Umami's to measure.

**Retention on the host.** Browser error reports are deleted after 30 days. Server logs and traces in ClickStack are deleted after 30 days. Both are the vps repo's `compose.monitoring.yml` (`HYPERDX_OTEL_EXPORTER_LOGS_TTL` and `_TRACES_TTL`). Traefik traces a tenth of the requests, and behind the tunnel neither its traces nor its access log hold a visitor's address; the proxy's access log is capped at 30 MB, three files of 10 MB, not by days (Docker's log options on the host). The mail gateway deletes the mails it rendered after 30 days. Its submission and send records are deleted after 180 days. `/privacy` prints these figures (`apps/site/src/lib/privacy-facts.ts`), so a change on the host changes this paragraph.

**Umami.** Events are named in `@fpp/telemetry` and nowhere else, and sent with `umami.track` by the client that caused them: `landing_cta` (location, way), `demo_round_done` (the cards turned in the playable round on the landing page or in the guide; Umami's page address tells them apart; no property), `article_cta` (page_type: `guide`, `glossary`, `vs`, `blog` or `docs`; any link from an article into the app), `room_created`, `room_joined` (seat bucket), `table_filled` (sent once by a seat that arrived alone, when a second seat appears), `invite_copied`, `vote_cast` (first in room), `round_finished` (nth: `first`, `second` or `later` of this seat since its page opened; votes bucket; consensus), `summary_exported`. `round_finished` is sent by every seat that voted, when its view shows the result, automatic reveals included; a round already over when the page first saw the room is not sent again. `room_joined` carries the seats at the sender's own arrival, so `table_filled` is what says that company came. For the person who creates a room, page views and events come from one browser session, so Umami's own funnel shows landing → room created → invite copied → first vote → first finished round without a join of ours. A person who joins by link enters at `room_joined`. The script tag carries `data-tag="v9"`, because v1 sends to the same website id and will share the hostname. These rules keep it clean:

- A `before-send` hook rewrites room paths to `/room/:slug` and drops fragments and every query parameter but `utm_source`, `utm_medium` and `utm_campaign` (v1's `?source=` arrives as `utm_source`; a `/room` address keeps none), so neither a room name nor an access code reaches Umami.
- `data-performance` makes Umami keep loading speed (Core Web Vitals) from real visitors, through the same hook.
- An event from inside a room names its activity, so a second activity needs no renamed event.
- Event data never holds a vote value, a display name or a slug. A test over the event registry checks it.
- The device id is not given to Umami as a distinct id. Returning estimators are counted in `visitor_day`; Umami keeps its session that rotates monthly.

The hop in front of Umami must hand it the visitor's address (`CLIENT_IP_HEADER`, `TRUSTED_PROXIES`), or every visitor with the same browser merges into one session. That is checked on the beta host before the event names are frozen.

**Traffic.** `apps/api/src/jobs/umami.ts` reads Umami's API once a finished UTC day (up to 30 back) with `UMAMI_URL`, `UMAMI_API_KEY` and `UMAMI_WEBSITE_ID` (the image carries the id), filtered to the tag `v9`: totals, and by page group, country, device class, Umami's channel and referrer (for team and chat tools). It writes the `umami_*` metrics of `stat_daily`; `GET /stats/traffic` joins them to v1's. Without a key the job does not run and says so once in the log.

**History.** Self-hosted Umami has no import, and sessions synthesised from v1's tables would not match live ones (`research/r16-umami-tracker-import.md`), so v1's traffic history is not pushed into Umami. The product numbers come over with the importer ("Data model") and the API counts on in the same tables; nothing else replaces the Python analytics service. Umami's own series starts early instead: its script goes onto v1 as soon as the concept is accepted (row `v9-umami-on-v1`) and continues under the same website id after the cutover.

**The ruling.** The owner ruled on 2026-11-19 that this runs without a consent banner. `research/r08-umami-privacy.md` holds the stricter reading German regulators publish, under which a script that reads screen size and language needs consent even without a cookie. The privacy page says in plain words what is measured. If the ruling ever changes, the script tag is the one thing to remove: no product number depends on Umami.

## Built for what comes next

The room lock and the final value ship with 9.0.0. Webhooks, tracker import, write-back, embedding, installing the room as an app and further activities come after it, and none of them is built. What they need from the model is fixed now, so none of them migrates an existing table or breaks the protocol. Their design: `STRATEGY.md`, "Built to grow" with "Designs kept for later", and `research/` r04 (PWA and embed), r17, r19 and r26 (embedding, webhooks, trackers).

**The result contract** is one versioned shape for every way a result leaves the room:

```json
{
  "type": "topic.decided",
  "v": 1,
  "id": "<uuid v7, the same on every retry>",
  "at": "2026-11-19T10:12:03Z",
  "room": { "slug": "team-alpha", "name": "Team Alpha" },
  "topic": { "id": "<uuid>", "title": "Checkout redesign", "url": "<link>", "source": "jira", "externalId": "10042", "externalKey": "SHOP-123", "externalSite": "<site id>" },
  "round": { "id": "<uuid v7>", "no": 14, "attempt": 2, "deck": "fibonacci", "voters": 7, "consensus": false,
             "distribution": [{ "label": "5", "value": 5, "count": 6 }, { "label": "8", "value": 8, "count": 1 }] },
  "final": { "label": "5", "value": 5, "decidedBy": "agreed" }
}
```

`poker.revealed` is the same without `final`. Neither carries a participant's name or one person's vote.

| Feature | Fixed now |
|-|-|
| Room lock (9.0.0) | invariant 14, the columns `access`, `access_code` and `access_epoch` of `room`, close code 4005 |
| Final value (9.0.0) | invariant 13, `poker.settle`, the `final_*` columns, the result contract |
| Embedding in Jira, Teams, Zoom, Meet or Trello | the result contract, seat reclaim by name, the optional `embed` field of `hello` |
| Webhooks with results | the result contract with a stable event id; any player may configure them, as with everything else in a room |
| Tickets from a tracker | the tracker reference on `topic`, unique per room so an import can run twice, and the paste parser |
| Writing the estimate back | `topic.decided` with the tracker reference |
| More activities: a confidence vote, dot voting on the queue, a wheel that picks who speaks | invariant 16: named commands and events, the activity's part of the view, seats and topics owned by the room; chance and time injected into the reducer |
| Asynchronous rounds | time is injected; a round already has an id and a state |

A tracker's key stays with the person and never rests on our server (owner ruling of 2026-11-21): a connection, when one is built, lives in the browser of the person who made it.

## Testing

| Tier | Runs | Tool | Covers |
|-|-|-|-|
| Core | every `make check-fast` | `bun test`, fast-check | reducer rules, including topics, decisions and access; the projection property "no other seat's value before reveal" over generated command sequences; model-based sequences; frame fixtures, current and last released |
| Simulation | nightly, 10,000 seeds | `@fpp/room-core/sim` | whole rooms with bots over a transport that drops, delays, duplicates and disconnects; invariants checked after every step; a failing seed is printed and replayable |
| Server | `make check` | `bun test` with real sockets and real Postgres | handshake, resume, limits, close codes, epoch fencing, the two-process handoff with a kill mid-round, name claims under concurrent requests |
| Fault | `make check` | `bun test` with a Postgres that is stopped, slowed and restarted | a round played through an outage (5 s here, 60 s nightly, `FPP_OUTAGE_MS`) loses nothing that was acknowledged; a slow consumer is dropped, not buffered |
| Component | behaviour in every `make check-fast`; layout and screens in `make ui-test` (part of `make check`, CI job `ui` on pull requests of lane `ui`) | `bun test` on happy-dom; Playwright in its pinned image with axe, an overflow check, a pseudo-locale and screenshot baselines | the room's screens by named state: every connection status, the seat list of every scenario, reveal, reduced motion, keyboard |
| Arena | on every table entry | Playwright over the scenario matrix | screenshots, a recording of the reveal, frame times, axe, bytes per entry: the scorecard the owner picks from |
| End to end | CI on pull requests that touch the core, the API or the room app | Playwright against the built image plus Postgres | multi-user flows with one browser context per seat, container restart mid-round, phone viewport, axe on the main states |
| Load | nightly and before the cutover | k6 | the scale target above, never against production |
| Budgets | CI | size-limit, Lighthouse CI | room entry JavaScript (the shell's module script and its preloads) at most 180 kB gzip; landing page ships no JavaScript before an island is visible but the analytics script and its ways-in script (the join field, "Back to"), and the hero is the one island visible at first paint, and a site page at most 22 kB gzip of HTML and 12 kB of JavaScript outside islands; lab LCP at most 2.0 s, CLS at most 0.1 and total blocking time at most 200 ms on the landing page, the guide, a content page and the room shell (`evidence/budgets.md`) |

The simulator is also the engine of the landing page's demo table and of the arena the owner picks the table in, so the three never drift apart.

## Checks, CI and deploy

- What `make check-fast` and `make check` run and when: `AGENTS.md`, Validate; budgets and tiers: `../development.md`.
- `make check`: everything a pull request must pass. CI runs it on the pull request head on hosted runners (the repo is public); `project.yaml` declares `checks: { fast: make check-fast, full: make check, ci: true }`.
- CI is one workflow with lanes chosen by changed paths and one required gate job. The pipeline, its timings and the local loop are in `ENGINEERING.md`.
- **v1 is not on `master`.** It deploys from the branch `v1`, by that branch's own workflow and by Vercel. Nothing merged to `master` reaches production before the cutover (`ENGINEERING.md`, "Where v1 lives").
- Every push to `master` that touches what the image holds (lane `app` without its Markdown, tests and `e2e/`, but `e2e/package.json`) builds the API image and rolls it out to the beta host through RollHook; one that touches the site deploys `apps/site` to Cloudflare Workers through Alchemy, and a pull request that touches it gets a preview. `make verify` probes the beta host and, until the cutover, v1 in production.
- Local development: one command per process, `bun run dev` for the API, `bun run dev:site` for the site and `bunx vite` in `apps/room` for the room app. The API uses the mini's Postgres (database `fpp`, declared in dotfiles `config/postgres/cluster.yaml`). One host, `https://fpp-next.test`, splits paths the way production does: `/room*` and `/_room/*` to the Vite dev server on 7739, `/api/*` to the API on 7740, everything else to Astro on 7738. Agents never start dev servers.

## Cutover

One switch on a Saturday (UTC), when no room is in use, by the owner's ruling of 2026-11-19 (a weekend; no round was revealed on a Saturday in the 52 weeks to 2026-12-23). The runbook, with the command, the check and the rollback of every step and the rehearsal's durations, is `CUTOVER.md`. In order:

1. Stop v1's writes: `make fpp-v1-freeze` in `vps` makes MariaDB read-only across restarts and stops v1's server, which stays startable. v1 shows no notice: that would need a push to the branch `v1`, which restarts the frozen server.
2. Run the importer's replace against a fresh production dump (`make fpp-beta-refresh`, which takes the dump itself). It ran on the beta host with a real dump on 2026-12-23 (`evidence/cutover-rehearsal.md`).
3. Make `fpp-api` production: `FPP_BETA` removed, the apex first in `ALLOWED_ORIGINS`, the same `VISITOR_KEY`.
4. Point the apex and `www` at the tunnel and turn the site's apex routes on (`SITE_APEX_ROUTES`).
5. Verify with `make verify-v9` and `make parity` on the apex, every v1 address asked for on it (`make v1-addresses`), and one real round. `make verify` asks v1 and proves nothing about v9.
6. Switch the monitors: Kuma's apex monitor on, v1's off, an alert for `fpp.day.low`.

Live rooms are not carried over, because none is running; rooms, history and counts are. Production is the instance that served the beta host: one service, one schema. The import empties the schema's data in its own transaction, because v1's numbers and names would collide with the beta's test rooms, and the beta hostname stays as a second name of the same service that search engines are told not to index. v1's server (stopped), its read-only MariaDB and its Vercel deployment are kept for 14 days, so rollback is the reverse of the steps done: the site's routes off, DNS back to Vercel, `make fpp-v1-thaw`, the monitors back; Postgres keeps its data for a second attempt. A rollback loses the rooms and rounds made in v9 meanwhile, and no v1 storage key. After 14 days without a rollback v1's containers and the MariaDB instance go, the last behind an owner gate because it deletes data; the Vercel project is removed, and the branch `v1` is kept and tagged `v1-final`.

Until the cutover the beta host holds v1's data, refreshed by the importer's replace mode (`make import-v1 ... REPLACE=1`): in one transaction it empties the schema's data and imports a complete dump, and it runs only where the service has `FPP_BETA=1`. The cutover runs it once more and then removes `FPP_BETA`, so production refuses it (`docs/v9/evidence/import-rehearsal.md`, Replace on the beta host).
