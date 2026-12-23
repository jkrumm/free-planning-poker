# Cutover: production from v1 to v9

The runbook of plan row `v9-cutover`, written for a lead in the `vps` repository who knows nothing else. Rehearsed on the beta host on 2026-12-23 (`evidence/cutover-rehearsal.md`). The owner coordinates the switch himself and no date is planned (his verdict of 2026-12-23 on `evidence/cutover-go.md`): `v9-cutover` is a gate, and only his verdict on its Spec starts the window. Contract: `ARCHITECTURE.md`, Cutover.

What it does: v1's writes stop, v1's data is imported a last time into the schema `fpp` that served the beta host, that service (`fpp-api`, one instance) becomes production, and `free-planning-poker.com` and `www` move from Vercel to Cloudflare and the tunnel. The beta hostname keeps answering from the same service with `noindex`.

## How to read it

- **`$FPP`** is a fresh checkout of this repository at `origin/master` with `bun install --frozen-lockfile` run in it. Targets written `make -C $FPP …` run there, on the mini.
- **On the VPS** means `ssh vps 'cd ~/vps && git pull -q --ff-only && <command>'`. Every vps target here takes `ENV=prod`.
- Each step has **Do**, **Check** (the output that proves it) and **Rollback**. A check that does not show its output is a failure: stop and run the rollback of every step done, in reverse (section Rollback). Note the clock before each step and the check's output after it.
- Durations are from the rehearsal, or say why there is none.
- Nothing here prints a credential, a room's name or a dump's content. Counts only go into the evidence.

## Before the window

Everything that can be staged was staged and checked on 2026-12-23. Repeat each check on the day before the window; one that fails is fixed before the window starts, not in it.

| # | What | Check, with the output expected | Rollback |
|-|-|-|-|
| B1 | DNS lifetimes are short | On the VPS `make fpp-apex-dns ENV=prod MODE=check EXPECT=vercel` ends `as expected: vercel`; `dig +noall +answer free-planning-poker.com A @$(dig +short NS free-planning-poker.com \| head -1)` shows TTL `300` | none: read only |
| B2 | v1's HTML is not cached for long | `curl -sI https://free-planning-poker.com/ \| grep -i cache-control` shows `max-age=0, must-revalidate` | none |
| B3 | The apex routers of `fpp-api` and Umami and the `www` redirect answer on the VPS | On the VPS `ip=$(tailscale ip -4 \| head -1); for p in /api/version /room/x /api/u/p.js; do curl -sk -o /dev/null -w "%{http_code} " --resolve free-planning-poker.com:443:$ip https://free-planning-poker.com$p; done` prints `200 200 200`; the same for `https://www.free-planning-poker.com/guide` with `-w "%{http_code} %{redirect_url}"` prints `301 https://free-planning-poker.com/guide` | none |
| B4 | The tunnel has an explicit apex entry | The cloudflare skill's read of the VPS tunnel's configuration lists the apex before the catch-all, to `https://traefik:443` (the wildcard does not match an apex) | none |
| B5 | `ALLOWED_ORIGINS` lists the apex | On the VPS `docker exec $(docker ps -q --filter label=com.docker.compose.service=fpp-api \| head -1) printenv ALLOWED_ORIGINS` contains `https://free-planning-poker.com` (second; W6 puts it first) | none |
| B6 | The production Worker `fpp-site` exists and has no route | `gh run list --repo jkrumm/free-planning-poker --workflow deploy-site.yml --branch master --limit 1` is `success` and its log has `Cloudflare Worker update: uploading script for fpp-site`; `gh variable list --repo jkrumm/free-planning-poker` shows no `SITE_APEX_ROUTES` | none |
| B7 | The Umami domains of both builds | `rg -n FPP_UMAMI_DOMAINS .github/workflows/deploy-site.yml` shows `next.free-planning-poker.com` for the beta build and `free-planning-poker.com` for the production build | none |
| B8 | The beta host is healthy | `make -C $FPP verify-next` prints `v9 healthy: https://next.free-planning-poker.com (site noindex: yes)` | none |
| B9 | The door routes the apex monitor | `factory door routes --format plain` has `kuma`, `FPP v9 - HTTP`, `free-planning-poker` (set 2026-12-23) | none |
| B10 | No page is held back | `rg -l '^draft: *true' apps/site/src/content` prints nothing (2026-12-23: nothing) | none |
| B11 | Bot settings | The cloudflare skill's `GET /zones/<zone>/bot_management` reads `fight_mode` false, `ai_bots_protection` and `crawler_protection` `disabled`, `is_robots_txt_managed` false (`evidence/edge-routing.md`) | none |

## The window

When the owner gives the go on `v9-cutover`'s gate, on the day he picks. A Saturday (UTC) is the quiet day: no round was revealed on a Saturday in the 52 weeks to 2026-12-23 (v1's `fpp_votes`), and `STRATEGY.md` rules a weekend. No maintenance notice is shown in v1: it would need a push to the branch `v1`, which restarts the frozen server and which agents are denied; a v1 tab open during the window shows v1's own lost-connection state. Expected length: about 35 minutes, v1 frozen from W2 on (`evidence/cutover-go.md`).

### W0. Start

- **Do:** note the start. Record the key hash: on the VPS `docker exec $(docker ps -q --filter label=com.docker.compose.service=fpp-api | head -1) printenv VISITOR_KEY | sha256sum` (the hash only).
- **Check:** `make -C $FPP verify` exits 0 (v1 in production and the beta host answer). It asks v1, so it is no proof of v9 and fails once v1 is frozen.
- **Rollback:** none.

### W1. Pause v1's server monitor

- **Do:** in the homelab repository set `active: false` on `FPP - Server - HTTP` in `uptime-kuma/monitors.yaml`, commit, push, and apply it as `uptime-kuma/AGENTS.md` says (`make uk-sync` on its host). The freeze stops v1's server; unpaused, the monitor files an Issue about 14 minutes later.
- **Check:** the sync's output lists `FPP - Server - HTTP` as paused.
- **Rollback:** `active: true` again, push, sync.

### W2. Freeze v1

- **Do:** on the VPS `make fpp-v1-freeze ENV=prod CONFIRM=yes`. MariaDB becomes read-only across restarts; v1's server is stopped and stays startable. While frozen push nothing to the branch `v1`: RollHook would start the server again.
- **Check:** the output has `MariaDB is read-only`, `fpp-server is stopped` and ends `v1 is frozen. Undo: make fpp-v1-thaw CONFIRM=yes`; the row counts before and after the freeze are equal. Copy the counts after the freeze (`<table>|<rows>`) into the evidence.
- **Rollback:** on the VPS `make fpp-v1-thaw ENV=prod CONFIRM=yes`, which ends `v1 is thawed.`
- **Duration:** not rehearsed (production only); seconds.

### W3. Import v1, replacing the beta's data

- **Do:** `make -C $FPP beta-refresh` (on the VPS `make fpp-beta-refresh ENV=prod`): it takes a dump, refuses one without its completion line, runs a dry run, stops `fpp-api`, imports with `--replace --apply` in one transaction that first empties the schema's data, starts `fpp-api` and deletes the dump on every exit.
- **Check:** `Dump verified`; in the apply's report the `source` rows equal the freeze's counts of the same tables, `written` equals `planned` for every target, `v1 addresses without a v9 room: 0`, `other skips: 0`; the last line `Beta refresh complete.` The rehearsal's counts are the floor: `room` 4793, `room_slug` 5150, `round` 28793, `visitor_day` 16381, `stat_daily` 53863.
- **Rollback:** none. What it replaces is the beta's test rooms and an earlier import of v1 (owner, 2026-12-15). A failed import rolls back by itself and leaves the schema as it was: stop and roll back W2 and W1.
- **Duration:** 40 s.

### W4. The traffic figures

- **Do:** `curl -s 'https://next.free-planning-poker.com/api/stats/traffic?days=365' | jq '{countries: (.countries | length), devices: (.devices | length), sources: (.sources | length)}'`. Now, because after W6 the replace is refused and a second import cannot repair them.
- **Check:** each count is above 0 (rehearsal: 81, 3, 5).
- **Rollback:** none; a 0 stops the window.
- **Duration:** under 1 s.

### W5. Every v1 address on the apex

- **Do:** `make -C $FPP v1-addresses ORIGIN=https://free-planning-poker.com`. It reads every room's number and name from the frozen MariaDB on the VPS and asks `fpp-api`'s apex router for each, through Traefik on the host, so it works before the DNS switch. Names stay on the VPS; it prints counts.
- **Check:** `free: 0`, `other answer: 0`, `0 names with no address, 0 rooms with no number`, and `answered with a room` equals the number of addresses (rehearsal: 5150 of 5150, the importer's `room_slug`). Run before W2 and W3 it counts v1's rooms made since the last import as `free` (2 on 2026-12-23, 50 minutes after the rehearsal's import): that is why it runs here.
- **Rollback:** none.
- **Duration:** 40 s.

### W6. `fpp-api` as production

- **Do:** in vps `apps/fpp/compose.yml`, service `fpp-api`: delete the line `FPP_BETA: "1"` and its comment, and set `ALLOWED_ORIGINS: https://free-planning-poker.com,https://next.free-planning-poker.com` (the first is the origin a room link's preview picture names). Commit, push, `make deploy APP=fpp` (the freeze's marker leaves MariaDB and v1's server as they are).
- **Check:** on the VPS, with `c=$(docker ps -q --filter label=com.docker.compose.service=fpp-api | head -1)`: `docker exec $c printenv FPP_BETA` prints nothing and exits 1; `docker exec $c printenv ALLOWED_ORIGINS` starts with `https://free-planning-poker.com`; `docker exec $c printenv VISITOR_KEY | sha256sum` equals W0's hash, so `visitor_day` keeps the hash a returning browser produces. `make -C $FPP beta-refresh` now fails at its dry run with a line naming `FPP_BETA` and leaves `fpp-api` running (its dump is deleted on exit). `make -C $FPP verify-next` passes.
- **Rollback:** `git revert` of that commit in vps, push, `make deploy APP=fpp`: the beta flag returns, so a second attempt can import again.
- **Duration:** not rehearsed; the roll drains for up to 30 s.

### W7. DNS: the apex and `www` to the tunnel

- **Do:** on the VPS `make fpp-apex-dns ENV=prod MODE=switch CONFIRM=yes`: one Cloudflare batch deletes the DNS-only records to Vercel and creates proxied CNAMEs to the tunnel. The TXT records are untouched. Until W8 the apex's site pages answer 404 and `/api`, `/room` and `/_room` already answer from `fpp-api`.
- **Check:** `make fpp-apex-dns ENV=prod MODE=check EXPECT=tunnel` ends `as expected: tunnel`; within 300 s `curl -s https://free-planning-poker.com/api/version` names the commit `curl -s https://next.free-planning-poker.com/api/version` names.
- **Rollback:** on the VPS `make fpp-apex-dns ENV=prod MODE=back CONFIRM=yes`, then `MODE=check EXPECT=vercel`.
- **Duration:** seconds, plus up to 300 s for resolvers.

### W8. The site's routes on the apex

- **Do:** `gh variable set SITE_APEX_ROUTES --body on --repo jkrumm/free-planning-poker && gh workflow run deploy-site.yml --repo jkrumm/free-planning-poker --ref master`, then `gh run watch <id> --repo jkrumm/free-planning-poker --exit-status` on the run it starts. Stage `apex` creates the three routes with no Worker for `/room*`, `/_room/*`, `/api/*` and the `/*` route to `fpp-site`; IndexNow starts to submit (`docs/shipping.md`, Site).
- **Check:** the run is green; `curl -s -o /dev/null -w '%{http_code}' https://free-planning-poker.com/guide` prints `200`.
- **Rollback:** `gh variable delete SITE_APEX_ROUTES --repo jkrumm/free-planning-poker && gh workflow run deploy-site.yml --repo jkrumm/free-planning-poker --ref master`: the deploy deletes the four routes, `/*` first. Faster when urgent: delete the route `free-planning-poker.com/*` in the dashboard, then run the reverse.
- **Duration:** 2 to 3 minutes (a master run of `deploy-site.yml` on 2026-12-23: 2 min 13 s).

### W9. The edge points of `evidence/edge-routing.md`

- **Do:** re-read the bot settings (B11), then `make -C $FPP site-bot-probe URL=https://free-planning-poker.com`. Markdown for Agents stays off; billing does not change.
- **Check:** B11's values; `bot-probe: 3 crawlers get 200 for /guide`.
- **Rollback:** a setting found changed is set back as B11 reads.
- **Duration:** under 1 minute (the probe 0.1 s).

### W10. `noindex`

- **Do:** nothing to change: the production build sets `noindex` on no page, and the proxy sets it on `/room` on every host and on every path of the beta host.
- **Check:** `curl -sI https://free-planning-poker.com/ | grep -ci '^x-robots-tag'` prints `0`; `curl -sI https://free-planning-poker.com/room/x | grep -i '^x-robots-tag'` and `curl -sI https://next.free-planning-poker.com/ | grep -i '^x-robots-tag'` print `noindex`.
- **Rollback:** none.

### W11. Verify

- **Do and check:**
  - `make -C $FPP verify-v9 ORIGIN=https://free-planning-poker.com` prints `v9 healthy: https://free-planning-poker.com (site noindex: no)` (1 s). `make verify` asks v1 and proves nothing about v9.
  - `make -C $FPP verify-next` prints `v9 healthy: https://next.free-planning-poker.com (site noindex: yes)`.
  - `make -C $FPP parity PARITY_BASE=https://free-planning-poker.com`: `probe: <n> of <n> addresses pass` (on production it adds the sitemap, canonical, `hreflang` and the `www` 301), and the funnel's `1 passed`, which is the apex's page view and events stored in Umami (62 s on the beta host).
  - `make -C $FPP v1-addresses ORIGIN=https://free-planning-poker.com` once more, as in W5.
  - One imported room opened under its old address and one real round, in two browser contexts (the verifier agent or the browse skill): a v1 room number read from the frozen MariaDB (not written down), `https://free-planning-poker.com/room/<number>` opens that room with its past rounds; two seats vote and reveal. Rehearsed on the beta host: 3 past rounds shown, round revealed, no console error (about 2.5 minutes).
  - The smoke tests do not run here: their config refuses the production host, because they create rooms and seats. The round above stands in for them.
- **Rollback:** a failure here rolls back W8, W7, W6, W2 and W1, in that order.

### W12. Monitoring

- **Do:**
  1. In the homelab repository, `uptime-kuma/monitors.yaml`: remove `active: false` from `FPP v9 - HTTP`; set `active: false` on `FPP - Analytics - HTTP` (`FPP - Server - HTTP` is paused since W1). Commit, push, sync as in W1.
  2. In vps, the alert for the log event `fpp.day.low` (none exists): a tile counting `fpp-api` log records whose event name is `fpp.day.low` on the dashboard `Free Planning Poker v9`, an alert `fpp.day.low >= 1 (1d)` on `Factory door` in `observability/alerts/` like `fpp-api-errors-1-1h.json`, `make hyperdx-apply ENV=prod`, then `factory door route-set --source hyperdx --monitor "fpp.day.low >= 1 (1d)" --repo free-planning-poker`. Low days up to 3 January 2027 say nothing: the event leaves them out, and v1's year-end weeks had a fifth of the usual estimators (`evidence/launch-baseline.md`).
- **Check:** the homelab repository's `make verify` exits 0 with `FPP v9 - HTTP` among the active monitors and up; `factory door routes --format plain` lists `fpp.day.low >= 1 (1d)` for `free-planning-poker`; `make hyperdx-export ENV=prod` in vps changes no file.
- **Rollback:** the monitors as they were before W1; the alert may stay (it fires at most once a day).
- **Duration:** not rehearsed; about 10 minutes.

### W13. End

- **Do:** note the end; write the evidence (`evidence/cutover.md`: per step the time, the duration beside the rehearsal's, the check's output and met or not met).
- **Check:** every step has its line.
- **Rollback:** none.

## Rollback

Run the rollback of every step done, last first: W12, W8, W7, W6, W2, W1. Then v1's own `make verify` (`git show origin/v1:Makefile`) exits 0 and `curl -sI https://free-planning-poker.com/` shows `server: Vercel`. Postgres keeps its data for a second attempt; W6's revert gives the flag back so the second attempt imports again.

What a rollback loses: the rooms and rounds created in v9 since W7, which v1 cannot see (they stay in Postgres). It loses no v1 storage key: v9 reads v1's keys once and deletes none (`ARCHITECTURE.md`, Storage keys). No live room is carried over in either direction: none runs on a Saturday (owner's ruling, 2026-11-19).

## The 14 days after

| When | What | Check | Rollback |
|-|-|-|-|
| Daily | The queue of `free-planning-poker` and `FPP v9 - HTTP` | no open alert Issue | the section Rollback, while v1 is kept |
| Days 1 to 14 | v1's server (stopped, startable), its read-only MariaDB and its Vercel deployment stay: they are the rollback | on the VPS `docker ps -a --filter label=com.docker.compose.service=fpp-server` lists it `Exited`; `apps/fpp/.v1-frozen` exists | none |
| After the switch | The owner: Search Console and Bing on the apex, the sitemap submitted (the verification TXT records were not touched) | both accept the sitemap | none |
| Up to 2027-01-03 | Low days say nothing (W12) | none | none |
| Day 14 without a rollback | v1 goes: `v9-v1-remove` (containers, then MariaDB behind the owner's gate), `v9-v1-archive`, `v9-v1-hosting-end`; the repository moves to production in `v9-release-9` | those rows | from then on, none |
