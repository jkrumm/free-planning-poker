# load: 5,000 sockets in 500 rooms, and a handoff under load

Row `v9-load`, 2026-11-22. The scale target of `docs/v9/ARCHITECTURE.md` (Server, Scale target: one process, 500 rooms, 5,000 sockets, p99 from command to fan-out under 100 ms) and the claim that a deploy loses no acknowledged vote, measured. Method: `research/r09-testing-ci.md` section 6 and `research/r10-deploy-topology.md` section 6. How to rerun: `load/AGENTS.md`.

**Result: every threshold is met in both runs.** 5,000 sockets held, 15,000 acknowledged votes each found in the reveal that followed, no failed operation, p99 fan-out 4 ms outside the handoff. During the 20 s of the handoff the latency is seconds, which the row excepts; the number is recorded below. The latest runs are [the rerun of 2026-12-10](#rerun-on-the-effect-api-30-seat-rooms-included-2026-12-10): rooms of 30 included, one of three handoff runs at 10 seats missed the p99 threshold. Where the threshold is judged since 2026-12-22: [a hosted runner](#the-host-not-the-server-2026-12-22).

## What was measured

| | |
|-|-|
| Commit | master at `cb348f8` with this row on top (the row's files are those of `1d9555b`, the head of its pull request before it landed). The API and the room app are unchanged by the row |
| Host | the Mac mini's Colima VM: 4 CPUs, 2.5 GiB, on Docker 29.9. The load generator, the proxy, the API and PostgreSQL share it, and other leads' containers were idle in the VM during both runs |
| Stack | `deploy/compose.yml` (API with the room app, PostgreSQL 18) behind an HAProxy 3.0 that routes by `/api/health`; the new API container exists before the handoff and receives nothing until the old one reports 503 |
| Scenario | 500 rooms of 10 seats, created over 30 s. Each room plays three rounds: every seat votes within 5 s, one seat reveals, one revotes. 1 % of seats lose their socket per minute and resume with their seat token. 170 s in all (`load/k6/profile.ts`, profile `full`) |
| Generator | k6 2.4.0 in a container with three of the VM's four CPUs; its quota throttled it in 0 of 1,705 periods |
| Samples | CPU and memory from `docker stats` about every 2 s, so a peak shorter than that is not seen |

A command's latency runs from the moment a seat sends it to the moment the last of the room's ten seats has the event, on its socket or in the welcome that replaced it. An error is a join, a resume, a command or a delivery that did not complete. A vote counts as missing when a reveal does not carry the card its ack promised.

## Run 1: steady, 2026-11-22 20:50 UTC

`make load`

| Threshold | Result |
|-|-|
| p99 fan-out under 100 ms | met: 8 ms |
| no acknowledged vote missing at a reveal | met: 15,000 of 15,000 present |
| error rate under 0.1 % | met: 0 of 41,108 operations |

| Fan-out (ms) | Samples | p50 | p95 | p99 | Max |
|-|-|-|-|-|-|
| all commands | 17,500 | 1 | 2 | 8 | 1,891 |

- Peak sockets: 4,999 open when the first round started (one seat was still joining).
- Reconnects: 108 seats resumed, in 1,122 ms at the median and 1,994 ms at most (the client's first wait is a uniform 0 to 2 s). The 1.9 s maximum above fits a seat that resumed while a command was in flight.
- Peak upgrades per second: 270, during the joins.

| Container | CPU peak, % of one core | CPU mean | Memory peak MiB |
|-|-|-|-|
| api | 29 | 9 | 111 |
| postgres | 21 | 5 | 102 |
| proxy | 19 | 4 | 85 |
| k6 | 65 | 17 | 628 |

## Run 2: the API container replaced halfway, 2026-11-22 21:00 UTC

`make load HANDOFF=1`. At 95 s, while round 2's votes are coming in, the old container gets SIGTERM; it drained and exited 0 after 416 ms, closing its sockets. The window of the handoff is the 20 s from that moment.

| Threshold | Result |
|-|-|
| p99 fan-out under 100 ms, outside the handoff window | met: 4 ms |
| no acknowledged vote missing at a reveal | met: 15,000 of 15,000 present, those of round 2 among them, which was running when the old container stopped |
| error rate under 0.1 % | met: 0 of 46,097 operations |

| Fan-out (ms) | Samples | p50 | p95 | p99 | Max |
|-|-|-|-|-|-|
| outside the handoff window | 12,844 | 1 | 2 | 4 | 5,837 |
| the handoff's 20 s | 4,656 | 545 | 4,827 | 5,274 | 5,681 |

- Peak sockets: 5,000 open when the first round started; 5,097 sockets resumed after the handoff (the whole table and the churn).
- **Reconnect storm: 2,539 upgrades per second at its peak**, 6 of them ended before a welcome and were retried. A seat was without a socket for 4.3 s at the median, 5.4 s at the 99th percentile and 5.7 s at most: the proxy takes two failed health checks (about 2 s) to move on, and the client waits a uniform 0 to 2 s first.
- The 5.8 s maximum outside the window is one command counted by the second it was sent in: it left just before the stop and its last seat got it from the new container.
- After the run all 500 rooms in `fpp.room_snapshot` belong to one owner, the new process, at epoch 2: none is owned by two processes.
- No gap in any seat's `seq` (0 gaps), no container killed.

| Container | CPU peak, % of one core | CPU mean | Memory peak MiB |
|-|-|-|-|
| api (old, until its stop) | 33 | 12 | 122 |
| api-next | 93 | 5 | 147 |
| postgres | 38 | 6 | 107 |
| proxy | 50 | 5 | 192 |
| k6 | 173 | 21 | 773 |

The new API's core was nearly full for the storm. The latency it caused is inside the 20 s window.

## How to read these numbers

- **They are not the VPS's.** The generator and the server compete for four CPUs in a VM, and every byte crosses the VM's network twice. A number on the VPS needs its own run; this one shows that the target is met on a smaller machine, with the API using under a third of a core in steady state.
- **The generator's quota decides what it measures.** With two CPUs, k6 was throttled and the same server reported a p99 of 598 ms; with three the quota never engaged and p99 was 4 to 6 ms. The report prints the throttling; a run that shows any is not evidence of the server.
- **Another tenant of the VM can spoil a run.** A nightly build of another repository, running for twenty minutes or more, drove the VM's load average above 20 and its memory pressure to a third of the time; two handoff runs and one steady run were lost to it (health checks timing out, a seat without a socket for 130 s, k6 killed) and rerun when it had finished. `docker ps` before a run says whether it is there.
- **Two harness faults were found and fixed on the way**, both of the generator's side: a delivery was not counted for a seat whose welcome arrived before the first event of a command was seen (47 to 59 false errors in the handoff run), and the first proxy, Caddy, stopped after reaching 110 MiB of its 128 MiB limit as the sockets arrived, and the run went with it. HAProxy replaced it.
- The handoff's latency is the client's waiting more than the server's work: a seat does not reconnect before its first wait, and the proxy does not route to the new container before two health checks fail. Both belong to the topology (`research/r10-deploy-topology.md`, section 6), not to this row to tune.

## Rerun on basalt-server's lifecycle, 2026-12-03

Row `v9-api-basalt-server` moved the drain into basalt-server's lifecycle steps and `/api/health` onto its report, so both runs were repeated at `6ad0170` (the API image `fpp-api:load-6ad0170`, the same API code), with master at `0a13b2c` run once with the handoff the same hour as the control. The host's load average was 43 to 78 from other work, against a quiet host on 2026-11-22.

| Run | p99 outside the handoff | Votes missing | Errors | Old container exit | Upgrades ended before a welcome | Resume p50, p99 |
|-|-|-|-|-|-|-|
| steady, this row | 32 ms | 0 of 15,000 | 0 of 41,104 | none | none counted | 875, 2,000 ms (104 seats) |
| handoff, this row | 8 ms | 0 of 15,000 | 0 of 46,128 | 0 after 554 ms | 586 | 4,636, 5,673 ms (5,128 seats) |
| handoff, master | 55 ms | 0 of 15,000 | 0 of 46,117 | 0 after 1,201 ms | 1,076 | 5,622, 6,919 ms (5,117 seats) |

Every threshold is met in all three. The upgrades that end before a welcome are retried by the seat, and their count follows the host's load (6 on the quiet host of run 2, 1,076 on master today), not the drain. After the handoff run all 500 rooms belong to one owner at epoch 2.

## Rerun on the Effect API, 30-seat rooms included, 2026-12-10

Row `v9-mat-load-rerun`, the numbers the cutover runbook rests on. Since the run of 2026-12-03 the API was ported to Effect services (`168bb6f8`), the server rows of the 2026-12 maturation cycle landed, and the image keeps the old listener open for 7 s after SIGTERM (`DRAIN_LINGER_MS`, `fb220885`).

**Result: no acknowledged vote was lost and no operation failed in any of six runs. p99 outside the handoff stayed under 100 ms in five; one handoff run measured 137 ms**, and two repeats of it measured 19 and 32 ms. Rooms of 30 meet the threshold with little headroom: p99 93 ms without a handoff.

| | |
|-|-|
| Commit | master at `ef8942d` (image `fpp-api:load-ef8942d`) with this row's `LOAD_SEATS` flag on top. Master moved to `7e80e221` (basalt-server 1.16.0, a build flag) during the runs; no file under `apps/api/src` or `packages/room-core` changed |
| Host | the Mac mini's Colima VM: 4 CPUs, 3.5 GiB, Docker 29.2. Other leads' work shared the host: 1-minute load average 8 to 42, against a quiet host on 2026-11-22 and 43 to 78 on 2026-12-03. The VM also held three idle containers of other repositories |
| Rooms of 10 | the profile `full` as above: 500 rooms, 5,000 sockets |
| Rooms of 30 | the same profile with 167 rooms of 30 seats, 5,010 sockets. 30 is the most players a room takes. Each command now reaches 30 sockets, and its latency runs until the last of them has it |

| Run | Command | Started (UTC) | Host load, start to end |
|-|-|-|-|
| steady | `make load` | 04:46 | 42 to 8 |
| handoff A, B, C | `make load HANDOFF=1 NO_BUILD=1` | 04:52, 04:56, 05:09 | 8 to 37, 36 to 31, 31 to 33 |
| steady, 30 seats | `make load NO_BUILD=1 LOAD_SEATS=30 LOAD_ROOMS=167` | 05:02 | 31 to 27 |
| handoff, 30 seats | `make load HANDOFF=1 NO_BUILD=1 LOAD_SEATS=30 LOAD_ROOMS=167` | 05:05 | 27 to 33 |

Fan-out outside the handoff window (all commands, ms):

| Run | p50 | p95 | p99 | Max | Votes missing | Failed operations |
|-|-|-|-|-|-|-|
| steady, 2026-11-22 | 1 | 2 | 8 | 1,891 | 0 of 15,000 | 0 of 41,108 |
| steady, 2026-12-03 | | | 32 | | 0 of 15,000 | 0 of 41,104 |
| steady | 1 | 5 | 14 | 1,737 | 0 of 15,000 | 0 of 41,121 |
| steady, 30 seats | 3 | 31 | 93 | 1,626 | 0 of 15,030 | 0 of 37,203 |
| handoff, 2026-11-22 | 1 | 2 | 4 | 5,837 | 0 of 15,000 | 0 of 46,097 |
| handoff, 2026-12-03 | | | 8 | | 0 of 15,000 | 0 of 46,128 |
| handoff A | 3 | 30 | **137** | 467 | 0 of 15,000 | 0 of 46,103 |
| handoff B | 2 | 7 | 19 | 1,724 | 0 of 15,000 | 0 of 46,130 |
| handoff C | 1 | 7 | 32 | 853 | 0 of 15,000 | 0 of 46,111 |
| handoff, 30 seats | 3 | 21 | 78 | 1,815 | 0 of 15,030 | 0 of 42,208 |

The handoff itself:

| Run | In the 20 s window: p50, p99, max (ms) | Old container, exit 0 after | Peak upgrades per second | Upgrades ended before a welcome | Resume p50, p99, max (ms) | api-next memory peak MiB |
|-|-|-|-|-|-|-|
| 2026-11-22 | 545, 5,274, 5,681 | 416 ms | 2,539 | 6 | 4,300, 5,400, 5,700 | 147 |
| 2026-12-03 | | 554 ms | | 586 | 4,636, 5,673 (p50, p99) | |
| A | 1,405, 6,414, 7,206 | 7,686 ms | 4,400 | 2,703 | 5,034, 6,598, 7,228 | 310 |
| B | 210, 5,104, 5,573 | 8,211 ms | 4,247 | 2,367 | 4,390, 5,406, 5,591 | 257 |
| C | 677, 6,101, 6,677 | 8,692 ms | 2,880 | 2,966 | 4,709, 6,340, 7,944 | 347 |
| 30 seats | 585, 7,629, 9,043 | 7,635 ms | 5,574 | 6,770 | 3,477, 5,218, 9,527 | 200 |

In every handoff run all rooms (500, or 167) belong to one owner at epoch 2, with no gap in any seat's `seq` and no container killed. The generator's quota held it back in 2 of 1,702 periods (5 ms) in run C and in none of the others.

What changed, and what it means for the cutover:

- **A stop takes about 8 s instead of under 1 s.** That is the linger. The old process still accepts an upgrade while it drains and closes it as draining (`room-core`'s runtime), so every seat that reconnects before the proxy has dropped it tries again: more upgrades ended before a welcome. All of them got in, and the handoff window stays inside its 20 s. This proxy checks health every second; production's Traefik checks every 5 s, which is not measured here.
- **Run A's 137 ms is not explained.** Its host load rose from 8 to 37 while it ran, but B and C started and ended at 31 to 36 and passed. Read a single handoff p99 on this shared host as noisy.
- **Rooms of 30 cost latency.** At the same socket count, p95 outside the handoff went from 5 to 31 ms and p99 from 14 to 93 ms, with the API at 60 % of one core at its peak and 15 % on average. The seats are measured by the same generator that holds them, so part of that is the generator's.
- **Steady CPU and memory** (500 rooms of 10): the API peaked at 56 % of one core, mean 13 %, 124 MiB (2026-11-22: 29 %, 9 %, 111 MiB). The host was busier, so the difference is not the port's alone.
- **Still not measured:** the HTTP routes beyond creating a room, and a database outage under load.

## The host, not the server, 2026-12-22

The p99 misses of `make load` on the mini on 2026-12-22 came from the host's load, not from a slower server. It missed the 100 ms threshold (137 and 220 ms; 511 ms on cb7eef8, before the change under test) while the factory kept the host busy (1-minute load average 32 to 62 that midday). No vote was missing and no operation failed. The same day, six full-profile (500 rooms) runs on idle hosted ubuntu-24.04 runners, two each of ef8942d (the code measured 2026-12-10), cb7eef8 and master (4c49a69), met every threshold, with no missing votes, failed operations or load-generator throttling.

The threshold stays at 100 ms. The nightly `load` job now runs the full profile, with and without a handoff (first run: 18 ms and 10 ms outside the handoff window). Measure a branch with `gh workflow run nightly.yml --ref <branch>`.

| Commit | p99, run 1 | p99, run 2 | p95, both runs |
|-|-|-|-|
| `ef8942d` | 32 ms | 32 ms | 4, 4 ms |
| `cb7eef8` | 29 ms | 9 ms | 5, 2 ms |
| `4c49a69` | 21 ms | 19 ms | 5, 4 ms |

Runs 51054696574 (the six) and 51056286345 (the nightly job).

## Found, not fixed

- The API answers 500 to a request with no `Host` header (HTTP/1.0 health checks), `issue_3056`. The proxy's check sends HTTP/1.1 with a `Host`.
- The same hole in the image that `make v9-image-perms` closed on master meanwhile: under the runner's built-in BuildKit `/app/drizzle/meta` lost its execute bit, so the API could not read its migrations. The nightly of this row hit it first and now builds with the fixed Dockerfile.

## The nightly guard

Since 2026-12-22 the job runs the full profile ([above](#the-host-not-the-server-2026-12-22)). Until then `nightly.yml` job `load` ran 50 rooms on a hosted `ubuntu-24.04` runner, steady and with a handoff, the same thresholds, the results kept as an artifact for 14 days. It passed by dispatch on the branch of this row, twice, the second time on the final files: run 45069970342 at `1d9555b`, both profiles, no failed operation (0 of 4,107 and 0 of 4,604) and a p99 of 2 ms outside the handoff, 4.8 s inside it. It guards against regressions, not capacity.
