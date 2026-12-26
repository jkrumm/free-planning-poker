# v9 room protocol

The exact reference of the room protocol, version 1. The schemas are in `packages/room-core/src/protocol/schema.ts` (Zod, entry `@fpp/room-core/protocol`), the same shapes as TypeScript types without Zod in `src/protocol/types.ts` (entry `@fpp/room-core/types`), and every frame, command and event has a fixture under `packages/room-core/fixtures/v1/`. A change to any of them follows `.claude/rules/protocol.md`; `packages/room-core/test/protocol.test.ts` fails when the names here, in the schemas and in the fixtures differ.

## Transport

- JSON text frames over one WebSocket at `/api/ws/<slug>`. Every frame is a JSON object with a field `frame` that names it; `cmd`, `evt` and `fx` also carry `type` and `payload`.
- The client opens with `hello`; the server answers with `welcome` or closes with a close code. Then the client sends `cmd`, the server answers each with `ack` or `nack` and publishes `evt` to every seat.
- Every `evt` carries the room's `seq`, one higher than the last. A client that sees a gap reconnects with `lastSeq` and gets a fresh `welcome`, which always holds the full view.
- `welcome` mints a seat token once, 32 random bytes as base64url; the room keeps its SHA-256 only. A `hello` with the token resumes the seat and its `welcome` echoes the token; an unknown token is closed with 4004. A token minted before the room's access epoch was raised belongs to a removed seat: it is closed with 4005 (no close reason) in a locked room and 4004 in an open one, and the `code` beside a token is never read, so it counts as no wrong attempt. Raising the epoch closes the connected sockets of those seats the same way, before `room.accessChanged` is published: they never receive the new password. One seat may hold several sockets (two tabs share a token); it stays `active` for 3 s after its last socket is lost (a socket back within that publishes nothing), turns `reconnecting` at 3 s and `gone` 120 s after the loss.
- A `hello` without a token whose `name` equals a seat that is `reconnecting` or `gone`, or `active` within its 3 s grace with no socket, takes that seat back: its index and name, presence `active`, a new token (the old one is closed with 4004), and without its hidden vote of the running round (`poker.voteCleared`).
- In a locked room a `hello` without a token needs `code`. Sixty wrong codes within a minute on one room, or five from one client (an IPv4 address or an IPv6 /64; a proxy that names none is no client, `ARCHITECTURE.md`, HTTP API), pause new seats there for a minute, and a `hello` during the pause is closed with 4005 without a comparison. While a pause runs on the room or the address, a 4005 that refuses a `hello` without a token carries the close reason `paused:<seconds>`, the whole seconds left (rounded up), the refusal that starts the pause included; any other 4005 has no reason.
- Every `cmd` carries a client message id. A repeated id of an accepted command, one that changed nothing included, is answered with `ack` again and applied once; the room remembers the latest 256.
- Every event is identical for all seats and never carries a hidden vote. A seat reads its own hidden card only from its own `welcome` view, its own command, or an `own` frame to its other sockets.
- `fx` frames carry no `seq` and are never stored. A slow consumer's socket is closed, whatever the frame.
- Unknown fields are ignored by both sides, and a client ignores unknown types. The server answers a `cmd` of an unknown type `nack invalid` and counts it, like an unknown frame or `fx` type, as a refused frame. Times are milliseconds since the epoch on the server's clock, except `at` in a result, which is ISO 8601; `welcome` says what that clock reads (`serverNow`). Ids of topics, rounds and results are UUID v7, minted by the server.
- Maximum payload 16 KB, per-message deflate off, `Origin` checked before the upgrade, application heartbeat every 25 s: the server pings every seated socket and closes any socket that sent nothing for 60 s. A socket that has not said `hello` 10 s after it opened is closed with 1008. The client pings its welcomed socket every 15 s and replaces it when no frame at all arrives within 8 s of a ping.
- Each seated socket has a token bucket of 10 frames refilled at 5 per second, every frame counted. A `cmd` over it is answered `nack rate_limited`, an `fx` within 2 s of the seat's last one is dropped, and the tenth refused frame within 10 s closes the socket with 4008.

## Frames

### `hello`

Client to server, first frame. `v` (protocol version, 1), `build`, `name` (a seat name, see Names), `avatar` (seed), and optionally `seatToken` (resume a seat), `lastSeq`, `code` (a locked room's password, from the link's fragment), `device` (anonymous device id, counted only), `embed` (the host that frames the room). Example: [`frames/hello.json`](../../packages/room-core/fixtures/v1/frames/hello.json).

### `welcome`

Server to client. `v`, `build`, `seat` (this seat's index), `seatToken`, `seq` (the room's current), `view` (the full view for this seat, see The view), and optionally `serverNow` (the server's clock as it sends the frame; a server older than the field omits it) and `cleared` (`true` where this seat's card of the current round was taken back, by a clear, a turn to spectator or a reclaim by name, and it has not voted since; absent otherwise, and from a server older than the field). A client that sent a vote the view lacks sends it again only without `cleared`: the vote was then lost, not taken back. A client counts every deadline of the view on that clock: its offset is `serverNow` minus the middle of the time it sent `hello` and the time the `welcome` arrived, and `0` without the field. Example: [`frames/welcome.json`](../../packages/room-core/fixtures/v1/frames/welcome.json).

### `cmd`

Client to server. `id` (client message id, 1 to 64 characters), `type`, `payload` (see Commands), optional `traceparent` (W3C, at most 64 characters). Example: [`frames/cmd.json`](../../packages/room-core/fixtures/v1/frames/cmd.json).

### `ack`

Server to client: the command `id` was applied, or was a repeat, or changed nothing. Example: [`frames/ack.json`](../../packages/room-core/fixtures/v1/frames/ack.json).

### `nack`

Server to client: the command `id` was refused for `reason` (see Rejection reasons). Nothing changed. Example: [`frames/nack.json`](../../packages/room-core/fixtures/v1/frames/nack.json).

### `evt`

Server to every seat. `seq`, `type`, `payload` (see Events). Example: [`frames/evt.json`](../../packages/room-core/fixtures/v1/frames/evt.json).

### `own`

Server to one socket of a seat, never to another seat: what the room holds as the seat's vote. `round`, `card` (the card's label, `null` where the seat holds none). No `seq`, never stored. After an applied `poker.vote` it goes to the seat's other sockets, never to the sender, and follows the `poker.voted` event. After a repeated `poker.vote` of the current voting round it goes to the sender alone, after the `ack`, because a newer vote may have replaced it. A refused or unchanged vote sends none, and a cleared vote needs none (`poker.voteCleared`). A client that does not know the frame ignores it. Example: [`frames/own.json`](../../packages/room-core/fixtures/v1/frames/own.json).

### `fx`

Both ways, ephemeral. `type`, `payload` (see Fx), and from the server `seat`, the sender. At most one per 2 s per seat. Example: [`frames/fx.json`](../../packages/room-core/fixtures/v1/frames/fx.json).

### `ping`

Both ways, no fields; answered with `pong`. Example: [`frames/ping.json`](../../packages/room-core/fixtures/v1/frames/ping.json).

### `pong`

Both ways, no fields. Example: [`frames/pong.json`](../../packages/room-core/fixtures/v1/frames/pong.json).

## Commands

A seat sends these in a `cmd` frame. Each type starts with its owner: `poker` (the activity), `topic`, `seat`, `room` (the room kernel). Every seat runs the room, a spectator's included; a spectator holds no card, so its `poker.vote` and `poker.clearVote` are refused (`forbidden`), and it counts neither for the voted meter nor for auto reveal. A command that names a round is refused when that round has moved on. A command that would change nothing is acknowledged and publishes nothing.

### `poker.vote`

`{ round, card }`: play the card with this label in the current round; a vote can change until the reveal. Refused: `round_unknown`, `round_closed` (revealed or not current), `card_unknown`. Publishes `poker.voted`, and when auto reveal is on and every active player has voted, `poker.countdownStarted` (or the reveal at once with a countdown of 0). Example: [`commands/poker.vote.json`](../../packages/room-core/fixtures/v1/commands/poker.vote.json).

### `poker.clearVote`

`{ round }`: take the own card back. Publishes `poker.voteCleared`; a running countdown whose condition no longer holds is cancelled, or replaced where the round timer already ran out (`poker.countdownCancelled`). Example: [`commands/poker.clearVote.json`](../../packages/room-core/fixtures/v1/commands/poker.clearVote.json).

### `poker.reveal`

`{ round }`: reveal now. Needs one vote (`no_votes`). A second reveal of a revealed round is acknowledged and changes nothing. Publishes `poker.revealed`, and `topic.decided` (decided by `agreed`) when two or more people voted and every vote is the same estimate card. Example: [`commands/poker.reveal.json`](../../packages/room-core/fixtures/v1/commands/poker.reveal.json).

### `poker.cancelReveal`

`{ round }`: stop the running countdown; auto reveal stays off for this round. Publishes `poker.countdownCancelled` with `armed: false`. Example: [`commands/poker.cancelReveal.json`](../../packages/room-core/fixtures/v1/commands/poker.cancelReveal.json).

### `poker.revote`

`{ round }`: vote again on the same topic; the round must be the current one and revealed (`not_revealed`). Refused with `topic_decided` when the topic was decided on this round, by a unanimous reveal or by `poker.settle`: the decision wins, and a player corrects it with `poker.settle`. Publishes `poker.roundStarted` with the next attempt. Example: [`commands/poker.revote.json`](../../packages/room-core/fixtures/v1/commands/poker.revote.json).

### `poker.reset`

`{ round }`: start the round again on the same topic with every vote of the round cleared. Any seat may send it, a spectator included, while the round is voting or revealed. The round must be the current one (`round_closed`). Refused with `topic_decided` when the topic was decided on this round, as `poker.revote` is. Publishes `poker.roundStarted` with the next attempt. Example: [`commands/poker.reset.json`](../../packages/room-core/fixtures/v1/commands/poker.reset.json).

### `poker.settle`

`{ round, card }`: set the topic's final value to an estimate card of the round's deck. The round must be its topic's latest and revealed (`not_revealed`, `round_closed`); the topic may already be done. A later settle corrects the value. Publishes `topic.decided` (decided by `settled`). Example: [`commands/poker.settle.json`](../../packages/room-core/fixtures/v1/commands/poker.settle.json).

### `topic.add`

`{ topics: [{ title, url, ref }] }`: 1 to 200 topics at the end of the queue, so a pasted list is one command (a frame holds at most 16 KiB, so a client splits a longer list into several commands, as the room app's topic panel does). `title` is 1 to 300 characters or `null` (untitled), `url` an http(s) link or `null`, `ref` a tracker reference `{ source, id, key, site }` or `null`. Refused with `queue_full` beyond 200 open topics. Publishes `topic.added`. Example: [`commands/topic.add.json`](../../packages/room-core/fixtures/v1/commands/topic.add.json).

### `topic.update`

`{ topic, title, url, ref }`: replace a topic's title, link and reference, in any state. Publishes `topic.updated`. Example: [`commands/topic.update.json`](../../packages/room-core/fixtures/v1/commands/topic.update.json).

### `topic.move`

`{ topic, index }`: move a topic to a place in the list (clamped to the end). Publishes `topic.moved`. Example: [`commands/topic.move.json`](../../packages/room-core/fixtures/v1/commands/topic.move.json).

### `topic.remove`

`{ topic }`: remove a queued topic (`topic_not_queued` otherwise). Publishes `topic.removed`. Example: [`commands/topic.remove.json`](../../packages/room-core/fixtures/v1/commands/topic.remove.json).

### `topic.next`

`{ round, to? }`: move on from the current round's topic to `to` (a queued topic), or to the first queued one, or to a new untitled topic when the queue is empty. Publishes `topic.closed` (`done` if the topic had a reveal or holds a final value, else `skipped`), `topic.added` for an untitled one, `topic.activated` and `poker.roundStarted`, then `topic.removed` for each topic that leaves the room: the closed one if it has no title, link or reference and no reveal, and the closed topics past 500, those standing first in the queue. Example: [`commands/topic.next.json`](../../packages/room-core/fixtures/v1/commands/topic.next.json).

### `seat.rename`

`{ name }`: rename the own seat; a seat name (see Names), refused with `invalid` otherwise. Publishes `seat.renamed`. Example: [`commands/seat.rename.json`](../../packages/room-core/fixtures/v1/commands/seat.rename.json).

### `seat.setRole`

`{ seat, role }`: `player` or `spectator`, for any seat, by any seat. Refused with `players_full` or `spectators_full`. A player who becomes a spectator loses a hidden vote. Publishes `seat.roleChanged`. Example: [`commands/seat.setRole.json`](../../packages/room-core/fixtures/v1/commands/seat.setRole.json).

### `seat.setPresence`

`{ presence }`: `active` or `away` for the own seat; a socket says `away` once its tab has been hidden for 30 s and `active` when it returns, and the seat is away only while every one of its sockets says so (a newly connected one does not). Away seats never block auto reveal. A `gone` seat that is brought back this way needs room in its role, as with `seat.setConnection`: refused with `players_full` or `spectators_full`. Publishes `seat.presenceChanged`. Example: [`commands/seat.setPresence.json`](../../packages/room-core/fixtures/v1/commands/seat.setPresence.json).

### `seat.kick`

`{ seat }`: remove a seat; the server closes its socket with 4003. A seat may not remove itself: refused with `forbidden`. Publishes `seat.kicked`. Example: [`commands/seat.kick.json`](../../packages/room-core/fixtures/v1/commands/seat.kick.json).

### `seat.leave`

`{}`: leave the room. Publishes `seat.left`. Example: [`commands/seat.leave.json`](../../packages/room-core/fixtures/v1/commands/seat.leave.json).

### `room.setSettings`

`{ deck?, autoReveal?, revealCountdown?, timer?, reactions? }`: change some settings. `deck` is a built-in deck exactly as defined or `{ id: "custom", cards }` with 1 to 20 ascending numbered cards; it applies to the current round only while that round has no vote. `revealCountdown` is 0 to 10 seconds, `timer` 0, 30, 60 or 120 seconds and applies from the next round. `reactions: false` switches `seat.react` off for everyone: the server drops the frame without answer. Publishes `room.settingsChanged` with all settings. Example: [`commands/room.setSettings.json`](../../packages/room-core/fixtures/v1/commands/room.setSettings.json).

### `room.setTitle`

`{ name }`: the room's display name (see Names), refused with `invalid` otherwise. Publishes `room.titleChanged`. Example: [`commands/room.setTitle.json`](../../packages/room-core/fixtures/v1/commands/room.setTitle.json).

## Server commands

The server issues these to the reducer itself; they never arrive in a `cmd` frame. They exist so that every change of a room is an event.

### `seat.join`

`{ name, avatar, role }` at `hello` (`name` is the hello's, already a seat name): mint a seat at the next index (indices are never reused while the room is live). Refused with `players_full` (the runtime then seats the newcomer as a spectator) or `spectators_full`. Publishes `seat.joined`. Example: [`server-commands/seat.join.json`](../../packages/room-core/fixtures/v1/server-commands/seat.join.json).

### `seat.setConnection`

`{ seat, presence }`: `reconnecting` 3 s after the last socket is lost, `gone` 120 s after the loss, `active` when it is back. A gone seat leaves the table and counts against no limit; coming back is refused when the table is full. Publishes `seat.presenceChanged`. Example: [`server-commands/seat.setConnection.json`](../../packages/room-core/fixtures/v1/server-commands/seat.setConnection.json).

### `room.setAccess`

`{ access, code }` after `PUT /api/rooms/:slug/access`. Publishes `room.accessChanged`. Example: [`server-commands/room.setAccess.json`](../../packages/room-core/fixtures/v1/server-commands/room.setAccess.json).

### `room.setSlug`

`{ slug }` after `PUT /api/rooms/:slug/name`: the room's primary address. Publishes `room.slugChanged`. Example: [`server-commands/room.setSlug.json`](../../packages/room-core/fixtures/v1/server-commands/room.setSlug.json).

### `poker.countdownElapsed`

`{ round }` when a countdown's time is up: reveals the round. A stale one changes nothing. Example: [`server-commands/poker.countdownElapsed.json`](../../packages/room-core/fixtures/v1/server-commands/poker.countdownElapsed.json).

### `poker.timerElapsed`

`{ round }` when the round timer runs out: with auto reveal on and armed and one vote cast, starts the countdown (cause `timer`); otherwise nothing happens. While a countdown of cause `votes` runs it changes nothing either, but where that countdown then stops holding, one of cause `timer` takes its place if auto reveal is still on and armed and a vote is left. Nothing else starts a timer that ran out again. Example: [`server-commands/poker.timerElapsed.json`](../../packages/room-core/fixtures/v1/server-commands/poker.timerElapsed.json).

## Events

Published in an `evt` frame, the same for every seat.

### `poker.roundStarted`

`{ round: { id, topic, no, attempt, deck, startedAt, timerEndsAt } }`: a new round on the active topic; `no` counts the room's rounds, `attempt` the topic's. Example: [`events/poker.roundStarted.json`](../../packages/room-core/fixtures/v1/events/poker.roundStarted.json).

### `poker.voted`

`{ round, seat }`: that seat has a card in the round. Never the card. Example: [`events/poker.voted.json`](../../packages/room-core/fixtures/v1/events/poker.voted.json).

### `poker.voteCleared`

`{ round, seat }`. Example: [`events/poker.voteCleared.json`](../../packages/room-core/fixtures/v1/events/poker.voteCleared.json).

### `poker.countdownStarted`

`{ round, endsAt, cause }`: auto reveal fires at `endsAt`; `cause` is `votes` (every active player voted) or `timer`. Example: [`events/poker.countdownStarted.json`](../../packages/room-core/fixtures/v1/events/poker.countdownStarted.json).

### `poker.countdownCancelled`

`{ round, armed }`: `armed: false` when a seat cancelled it, so auto reveal stays off for the round; `true` when its condition stopped holding. A countdown of cause `votes` that stops holding after the round timer ran out is not cancelled while auto reveal is on and armed and a vote is left: `poker.countdownStarted` with cause `timer` replaces it (or the reveal at once with a countdown of 0). Example: [`events/poker.countdownCancelled.json`](../../packages/room-core/fixtures/v1/events/poker.countdownCancelled.json).

### `poker.revealed`

`{ round, at, by, votes: [{ seat, card }], result }`: every card of the round, `by` the seat that revealed or `null` for an automatic reveal, `result` the result contract. Example: [`events/poker.revealed.json`](../../packages/room-core/fixtures/v1/events/poker.revealed.json).

### `topic.added`

`{ topics }`: topics appended to the list, each `{ id, title, url, ref, state, final }`. Example: [`events/topic.added.json`](../../packages/room-core/fixtures/v1/events/topic.added.json).

### `topic.updated`

`{ topic, title, url, ref }`. Example: [`events/topic.updated.json`](../../packages/room-core/fixtures/v1/events/topic.updated.json).

### `topic.moved`

`{ topic, index }`: the topic's new place in the list. Example: [`events/topic.moved.json`](../../packages/room-core/fixtures/v1/events/topic.moved.json).

### `topic.removed`

`{ topic }`. Example: [`events/topic.removed.json`](../../packages/room-core/fixtures/v1/events/topic.removed.json).

### `topic.activated`

`{ topic }`: the topic the room now estimates. Example: [`events/topic.activated.json`](../../packages/room-core/fixtures/v1/events/topic.activated.json).

### `topic.closed`

`{ topic, state }`: `done` or `skipped`. Example: [`events/topic.closed.json`](../../packages/room-core/fixtures/v1/events/topic.closed.json).

### `topic.decided`

`{ result }`: the topic's final value, as the result contract with `final`. Example: [`events/topic.decided.json`](../../packages/room-core/fixtures/v1/events/topic.decided.json).

### `seat.joined`

`{ seat: { index, name, avatar, role, presence } }`. Example: [`events/seat.joined.json`](../../packages/room-core/fixtures/v1/events/seat.joined.json).

### `seat.renamed`

`{ seat, name }`. Example: [`events/seat.renamed.json`](../../packages/room-core/fixtures/v1/events/seat.renamed.json).

### `seat.roleChanged`

`{ seat, role }`. Example: [`events/seat.roleChanged.json`](../../packages/room-core/fixtures/v1/events/seat.roleChanged.json).

### `seat.presenceChanged`

`{ seat, presence }`: `active`, `away`, `reconnecting` or `gone`. Example: [`events/seat.presenceChanged.json`](../../packages/room-core/fixtures/v1/events/seat.presenceChanged.json).

### `seat.left`

`{ seat }`. Example: [`events/seat.left.json`](../../packages/room-core/fixtures/v1/events/seat.left.json).

### `seat.kicked`

`{ seat, by }`. Example: [`events/seat.kicked.json`](../../packages/room-core/fixtures/v1/events/seat.kicked.json).

### `room.settingsChanged`

`{ settings: { deck, autoReveal, revealCountdown, timer, reactions? } }`. An absent `reactions` means they are on. Example: [`events/room.settingsChanged.json`](../../packages/room-core/fixtures/v1/events/room.settingsChanged.json).

### `room.titleChanged`

`{ name }`. Example: [`events/room.titleChanged.json`](../../packages/room-core/fixtures/v1/events/room.titleChanged.json).

### `room.accessChanged`

`{ access, code }`: the password is shown to every seat (`ARCHITECTURE.md`, Room model: the lock is not a vault). Example: [`events/room.accessChanged.json`](../../packages/room-core/fixtures/v1/events/room.accessChanged.json).

### `room.slugChanged`

`{ slug }`. Example: [`events/room.slugChanged.json`](../../packages/room-core/fixtures/v1/events/room.slugChanged.json).

## Fx

Any seat may send either, a spectator's included. The server names the sender and relays the frame to every seat, the sender's included; one fx per seat in 2 s, whatever its type.

### `seat.react`

`{ emoji, to }`: `emoji` is one of the picker's list (👍 🎉 🤔 ☕ 🔥; anything else is a broken frame); it is thrown at a seat, or at the table when `to` is `null`. Dropped while the room's `reactions` setting is `false`. Example: [`fx/seat.react.json`](../../packages/room-core/fixtures/v1/fx/seat.react.json).

### `seat.poke`

`{ to }`: a nudge to the seat that has not voted yet. Only the poked seat's interface answers it; the room's state knows nothing of it. Additive in version 1: a server that does not know the type drops the frame, a client ignores it. Example: [`fx/seat.poke.json`](../../packages/room-core/fixtures/v1/fx/seat.poke.json).

## Rejection reasons

| Reason | Meaning |
|-|-|
| `invalid` | the frame or its payload does not match its schema |
| `not_seated` | the sender holds no seat in this room |
| `forbidden` | a spectator tried to vote or to take back a vote; a seat tried to remove itself |
| `seat_unknown` | the named seat is not in the room |
| `players_full` | 30 players are seated |
| `spectators_full` | 20 spectators are seated |
| `round_unknown` | the named round is not in the room |
| `round_closed` | the named round is revealed or has moved on |
| `not_revealed` | the named round is still voting |
| `no_votes` | a reveal without a vote |
| `card_unknown` | the round's deck has no such card, or a settle named a card without a number |
| `topic_unknown` | the named topic is not in the room |
| `topic_not_queued` | only a queued topic can be removed or moved on to |
| `topic_decided` | a vote again on a round the topic was decided on |
| `queue_full` | more than 200 open topics |
| `rate_limited` | the connection's token bucket is empty (burst 10, 5 per second) |
| `internal` | a bug: the room is unchanged |

## Close codes

| Code | Name | Meaning | Client does |
|-|-|-|-|
| 4001 | `version_unsupported` | protocol version not supported | prompt a reload |
| 4002 | `draining` | server draining, room moves | reconnect after a uniform 0 to 2 s delay |
| 4003 | `kicked` | kicked | show the notice, do not reconnect |
| 4004 | `expired` | live state expired or seat token unknown | rejoin as a new seat |
| 4005 | `access_required` | access code required or wrong, or the seat was removed by a new password; with the reason `paused:<seconds>`, a pause after wrong codes is running | forget a held seat and its code, ask for the code, connect again with it, after the pause where the reason names one |
| 4008 | `rate_limited` | rate limit exceeded | back off, reconnect |

The runtime (`packages/room-core/src/runtime`) also closes with codes of the socket protocol itself (RFC 6455): 1000 after a `seat.leave`, 1001 for a socket silent for 60 s, 1008 when the first frame is not a valid `hello` or none came within 10 s, 1009 for a frame above 16 KB (up to 64 KB: Bun ends a larger one without a close frame, which the client reads as 1006, as it does for a socket closed at the 256 KB backpressure limit), 1011 for a bug while handling a frame, and 1013 when the table is full in both roles, the store did not answer, or a release of the room was still unwritten 3 s into a `hello`'s wait for it. The client treats each as a lost connection and reconnects with backoff; it stops on a 1000 only after its own leave (its `seat.leave`, or its seat's `seat.left` event from another tab).

## The view

`project(state, seat)` on the server builds it; `evolveView(view, event)` on the client keeps it current, and `withOwnVote(view, round, card)` adds the own card from the own `poker.vote`, or from an `own` frame when another socket of the seat voted.

- `self`: this seat's index.
- `room`: `slug`, `name`, `access`, `code`, `settings`.
- `seats`: every seat with `index`, `name`, `avatar`, `role`, `presence`.
- `topics`: the list in order, each with `state` (`queued`, `active`, `done`, `skipped`) and `final` (`{ label, value, decidedBy, round }` or `null`).
- `activity`: `{ kind: "poker", current, rounds }`. `rounds` holds the latest revealed round of each topic and the current round, each with `id`, `topic`, `no`, `attempt`, `deck`, `state`, `startedAt`, `revealedAt`, `timerEndsAt`, `countdown` (`{ endsAt, cause }` or `null`), `armed` and `votes` (`{ seat, card }`). In a voting round `card` is `null` for every seat but this one.

## The result contract

One shape for history, exports, embed messages and webhooks, built by `buildRevealedResult` and `buildDecidedResult` in `packages/room-core/src/result.ts`. It never names a participant or a seat.

| Field | Meaning |
|-|-|
| `type` | `poker.revealed` or `topic.decided` |
| `v` | 1 |
| `id` | UUID v7, the same on every retry |
| `at` | ISO 8601 |
| `room` | `{ slug, name }` |
| `topic` | `{ id, title, url, source, externalId, externalKey, externalSite }` |
| `round` | `{ id, no, attempt, deck, voters, consensus, distribution: [{ label, value, count }] }`, the distribution in deck order, special cards last |
| `final` | `topic.decided` only: `{ label, value, decidedBy }`, `decidedBy` `agreed` (a unanimous reveal) or `settled` (a player chose) |

Examples: the `result` of [`events/poker.revealed.json`](../../packages/room-core/fixtures/v1/events/poker.revealed.json) and [`events/topic.decided.json`](../../packages/room-core/fixtures/v1/events/topic.decided.json).

## Names

A seat name (`hello.name`, `seat.rename`) and a display name (`room.setTitle`) are parsed where the frame enters the server (`parseSeatName`, `parseDisplayName` in `packages/room-core/src/names.ts`, entry `@fpp/room-core/types`; the forms hold a typed name against the same functions). Both are tidied first: the ends trimmed, a run of space one space. Then:

- Allowed: letters of any script, combining marks, digits, space, apostrophe (`'` or `’`), hyphen and dot, starting with a letter or a digit. Anything else is refused, control, zero-width (`U+200B`, `U+200D`, `U+FEFF`) and bidirectional-override or isolate characters (`U+202A` to `U+202E`, `U+2066` to `U+2069`) included, because they break rendering.
- Length, in characters as people count them (code points): a seat name 1 to 24, a display name 1 to 60.
- A seat name takes a capital first letter (`ann lee` is `Ann lee`); a display name keeps its case.
- A `hello` with a refused name is closed with 1008 and seats nobody; a `cmd` is answered `nack invalid`.
- Names the room stored before these rules are never refused: the view (`welcome`'s `view`) shows them tidied, with the characters above removed and a capital first letter on a seat, and a `hello` takes a lost seat back by that form. Events and results carry names as the room holds them.

The protocol version stays 1: the change narrows what a client may send and adds no field, and a client that sends a refused name is told so by the close or the `nack` it already handles.

## Text the store refuses

Postgres stores neither NUL (`U+0000`) nor an unpaired surrogate, and one of them anywhere in a room fails every write of its snapshot. So a `cmd` with one in its `id`, in a topic's `title` or `url`, in a part of its `ref` or in the label of a custom card is answered `nack invalid`, and a `hello` with one in its `avatar` is closed with 1008. A password with one is no password: `hello.code` counts as a wrong one, and setting it is refused. Names never held either (see Names). A title, a link, an avatar and a message id are read without this check in what the server sends; a reference, a password and a card's label have one parser for both ways, and the server can hold no such text in them. The protocol version stays 1: the change is a refusal only.

## Limits

30 players and 20 spectators at the table (a `gone` seat does not count), 200 open topics, 500 closed topics kept, a reveal countdown of 0 to 10 s, 256 remembered command ids per room for repeats.

Before a socket opens, per client (an IPv4 address or an IPv6 /64; a proxy that names none is no client): 200 open sockets, and 100 different addresses asked for within 10 minutes, lookups and upgrades counted together. An address asked for within the 10 minutes is free to ask for again and stays counted from the last time. An upgrade over either is answered 429, over the addresses with `retry-after`.
