# Cutover rehearsal on the beta host

Row `v9-cutover-runbook` (Issue 5734), 2026-12-23, repository at `7926a26`, beta image `9bc209b` (`/api/version`). One rehearsal of the window's data steps on `https://next.free-planning-poker.com` with a real production dump of v1, then one deliberate break of each kind. The runbook is `../CUTOVER.md`; the route switch's proof is `edge-routing.md` (row `v9-edge-routing`). v1 was not frozen: the freeze, the DNS switch and the site's apex routes change production and are not rehearsed. No date is planned: the owner coordinates the switch (2026-12-23), and `v9-cutover` is a gate whose verdict starts the window.

## Import and verify

| Step (runbook) | Command | Started (UTC) | Duration | Result |
|-|-|-|-|-|
| W3 dump | `make beta-refresh` | 14:44:17 | 3 s | 5,371,312 bytes gzipped, mode 600, `-- Dump completed` present |
| W3 dry run | same | 14:44:20 | 4 s | nothing written; 0 addresses without a room, 0 other skips |
| W3 stop `fpp-api` | same | 14:44:24 | 7 s | drained and stopped |
| W3 replace and apply | same | 14:44:31 | 13 s | the counts below |
| W3 `fpp-api` healthy | same | 14:44:44 | 10 s | `Beta refresh complete.`, exit 0 |
| W3 whole target | same | 14:44:14 | 40 s | |
| W4 traffic | `curl …/api/stats/traffic?days=365` | 14:45:04 | under 1 s | 81 countries, 3 device classes, 5 source groups |
| W11 verify-v9 | `make verify-next` | 14:45:04 | 1 s | `v9 healthy: https://next.free-planning-poker.com (site noindex: yes)` |
| W11 parity | `make parity` | 14:45 | 62 s | `probe: 14 of 14 addresses pass`; funnel `1 passed`, every step stored once in Umami |
| W11 smoke | `make e2e-beta E2E_BASE_URL=https://next.free-planning-poker.com` | 14:46 | 65 s | 3 `@smoke` tests passed (refused on the production host by design) |
| W5 and W11 v1 addresses | `make v1-addresses ORIGIN=https://next.free-planning-poker.com` | 14:49 | 40 s | 5150 addresses (4793 numbers, 4793 names, 0 without an address), 5150 answered with a room, 0 free, 0 other |
| W11 imported room and round | verifier agent, two browser contexts | 14:50 | about 2.5 min | below |

The dump existed only in a 0700 temporary directory on the VPS and was removed on exit: `ls -d /tmp/fpp-beta-refresh.*` on the VPS afterwards answers `No such file or directory`. No part of it reached a repository, a log or the Issue; the report holds counts only.

**The beta keeps this import.** No rollback of it (owner, 2026-12-15); the stats afterwards read 28,793 rounds and 4,793 rooms created.

### The importer's counts

| v1 table | Rows read |
|-|-|
| `fpp_estimations` | 173,988 (23,518 of them no vote) |
| `fpp_events` | 82,632 |
| `fpp_page_views` | 99,004 |
| `fpp_rooms` | 4,793 |
| `fpp_users` | 20,678 |
| `fpp_votes` | 28,793 (13 with a value off v1's deck) |

| v9 table | Before | Deleted | Written | After |
|-|-|-|-|-|
| `room` | 4,809 | 4,809 | 4,793 | 4,793 |
| `room_slug` | 5,170 | 5,170 | 5,150 | 5,150 |
| `topic` | 28,785 | 28,785 | 28,793 | 28,793 |
| `round` | 28,773 | 28,773 | 28,793 | 28,793 |
| `round_vote` | 12 | 12 | 0 | 0 |
| `visitor_day` | 16,389 | 16,389 | 16,381 | 16,381 |
| `stat_daily` | 53,887 | 53,887 | 53,863 | 53,863 |
| `room_snapshot` | 16 | 16 | | |

Days imported: 2024-01-19 to 2026-12-23, `visitor_day` from 2025-11-23. Phases of the apply: read 2.1 s, plan 0.8 s, delete 2.1 s, rooms and addresses 0.5 s, topics and rounds 3.4 s, visitor days 0.3 s, daily statistics 1.4 s. Against the refresh before it (row `an-beta-refresh`, 2026-12-15: at least 28,469 rounds and 4,647 rooms), every count is equal or higher.

### An imported room under its v1 address

A v1 room number last used more than six months ago, with 3 to 10 rounds in v1, read from MariaDB and not written down. `GET /api/rooms/<number>` answered `released`, `open`. In two isolated browser contexts the address stayed `/room/<number>` after load, the room's history showed its 3 past rounds (4 rounds in 2 sessions once the new one was played), "Drill A" and "Drill B" took seats, voted 5 and 8, and the reveal showed both with an average of 6.5 in both contexts. No console error, every request 2xx. Screenshots stayed on the mini.

Run again at 15:33 against the apex's router, before any DNS change, the address check found 5152 addresses of which 2 answered `free`: v1 was not frozen and two rooms were made after the 14:44 import. This is why the runbook runs it after the freeze and the import (W5).

## Deliberate breaks

Each break was undone before the next; `make verify-next` passed after each. Minutes are from the break to the Issue in this product's queue.

| Break | When (UTC) | How | Reached the queue | Minutes | Restored |
|-|-|-|-|-|-|
| Feedback message | 14:51:44 | `POST /api/feedback` from the beta's origin | The door took it as a signal at 14:51:44.1; the factory's screen dismissed it because its own text called it a drill to be ignored, so no Issue was filed | under 1 to the door; none to the queue, by its wording | nothing to restore |
| Error thrown in a tab | 14:51:44 | two browser contexts on `/room` with `navigator.webdriver` redefined to false, an uncaught error in each | both errors are in ClickStack (`fpp-room`, 14:51:46 and 14:51:51); the alert `fpp-room errors in >= 2 sessions (1d)` is evaluated once a day | not arrived by 15:35; due after its daily evaluation | nothing to restore |
| API stopped | 14:53:00 | `docker stop` of the `fpp-api` container | Issue 10018 `FPP Next - HTTP is down` at 15:07:02: Kuma after its retries (about 4 min), then the door's 10-minute grace | 14 | started 15:07:12; healthy at once |
| `fpp-api` cut from Postgres | 15:07:25 | `docker network disconnect postgres-net` of the `fpp-api` container; the shared server untouched | the edge answered `no available server` within 20 s and `/api/health` inside the container read `degraded`, `postgres_unreachable`. Kuma's down state fell into Issue 10018, still open, so no second Issue; `fpp-api` logged one error at 15:07:39; `fpp-api errors >= 1 (1h)` filed Issue 10031 at 16:10:19 after its hourly evaluation and the door's grace | 63 through the error alert; 14 through Kuma when no alert Issue is open, as for the stopped API | reconnected 15:24:07; `status: ok` at once |
| A failing job | not run | | No job of `fpp-api` can be made to fail on the running beta without a code or environment change: an unreachable or slow Postgres is an outage, which a job waits out (`retryWhileDown`, a 10 s statement limit counts as an outage), and only a bug reaches `failed`. That bug's path is an error log, the same alert as the Postgres cut's error | none: never arrives, by design | |

Issue 10018 was closed as dropped by its own lead at 15:24 after a note named the drill. The door's route for `FPP v9 - HTTP`, the apex monitor the cutover turns on, was missing (the route had been set for a name Kuma does not use, `FPP Apex - HTTP`) and was set on 2026-12-23 by this row.
