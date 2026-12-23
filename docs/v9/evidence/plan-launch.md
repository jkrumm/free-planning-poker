# plan-launch: the stage 4 rows against what was built

Row `v9-plan-launch`, 2026-12-23, at `8a34fda`. Facts only: no seat, checkpoint, lane or edge changed, no row added or dropped.

## Changes

|Row|Fact before|Fact after|Source|
|-|-|-|-|
|cutover-runbook|Lower DNS and edge cache lifetimes ahead|Already 300 s and max-age=0: check only|DNS and response headers, read 2026-12-23|
|cutover-runbook|Stage router, tunnel, origin, Worker routes, verify, Umami domains|Built and inert; check, and put the apex first in ALLOWED_ORIGINS|#928, #932; vps `docs/fpp-api.md`, `apps/fpp/compose.yml`|
|cutover-runbook|Decide how v1's writes stop, perhaps on branch v1|`make fpp-v1-freeze` / `fpp-v1-thaw`, no push to v1|vps `apps/fpp/scripts/v1-freeze.sh`|
|cutover-runbook|Weekend window|A Saturday (UTC): no round in 52 weeks|production query below|
|cutover-runbook|Separate dump with checksum, then import|The refresh takes, checks and deletes its own dump|vps `apps/fpp/scripts/beta-refresh.sh`|
|cutover-runbook|Check the dump's addresses|Read them from the frozen MariaDB; the report's count without a v9 room is 0|same script, #1034|
|cutover-runbook|(absent)|Traffic figures checked before FPP_BETA goes|#991|
|cutover-runbook|Remove noindex on the apex|No step: the production build sets none on a page|#928, `apps/site/src/lib/headers.ts`|
|cutover-runbook|`make verify` proves the apex|`make verify-v9` and `make parity` on the apex|#932, `docs/shipping.md`|
|cutover-runbook|(absent)|Kuma monitors switched; alert for `fpp.day.low` added (none exists); low days to 2027-01-03 say nothing|homelab `uptime-kuma/monitors.yaml`, vps `docs/observability.md`, `docs/v9/ARCHITECTURE.md`, `launch-baseline.md`|
|cutover-runbook|Rollback may lose v1's storage keys|v9 never deletes one|`docs/v9/ARCHITECTURE.md`, Storage keys|
|cutover-runbook|ARCHITECTURE.md's Cutover order stands|Its verify and rollback lines are stale (make verify; rollback as DNS and route change, no thaw): the runbook row now corrects them|`docs/v9/ARCHITECTURE.md`, section Cutover|
|cutover-runbook|Rehearsal of dump, import, verify|Also one deliberate break of each kind, minutes to the queue|this row's filed facts|
|cutover-runbook|Publish draft pages first|None is a draft today|#1033, `apps/site/src/content`|
|cutover|Sets fpp-api's routes and the tunnel|Already in place; freeze, import, DNS, environment, observability remain|vps `docs/fpp-api.md`|
|cutover|`make verify` against production; v1's server keeps running|`verify-v9` and `parity`; server stopped, MariaDB read-only|#932, `v1-freeze.sh`|
|release-9|Change canonical host, noindex, blog draft|Already built: check only|`apps/site/src/lib/site.ts`, #928, #1033|
|release-9|(absent)|`project.yaml` figures and facts move to the apex|`project.yaml`|
|release-9|Decide whether v1's probes stay|They go: v1's server is stopped|`v1-freeze.sh`|
|release-9|(absent)|The rollout's round on the beta host left out of statistics (nothing does that)|`.github/workflows/deploy-next.yml`; this row's filed facts|
|release-9|IndexNow once for the whole sitemap, way unsaid|`SINCE=` an empty file; the deploy sends only changes|`apps/site/scripts/indexnow.ts`|
|release-9|Write the 9.0.0 lead|Written: check it|`.changes/unreleased/lead.md`, plan row `dc-notes-9`|
|v1-archive|Counts against `cutover.md`|Also equal to the freeze's counts|`v1-freeze.sh`|
|v1-remove|Monitors and dashboards "v9-vps-observability marked", all in vps|The list in vps `docs/observability.md`; freeze and refresh targets; Kuma monitors live in homelab|those files|
|`PLAN.md` Stage 4|release-9 removes the noindex header|It moves the deploy target and hides the rollout's rooms|as above|

Unchanged: `v9-v1-hosting-end` (`deploy.yml` is on `v1` and not in `master`'s `.github/workflows`: `git ls-tree --name-only origin/v1 .github/workflows/`). `v9-budgets` is done (`factory plan show free-planning-poker`, issue_5580).

One step of `v9-release-9` stands as filed: no commit since 8.5.0 marks a breaking change in its header (`git log 8.5.0..8a34fda --grep '^[a-z]+(\(.*\))?!:' -E`), so its own commit will likely have to.

## Numbers read

|What|Value|Source|
|-|-|-|
|Room verdict|looks good, 2026-12-14, fourth round; no release then|`room-verdict-4.md`|
|Site parity|14 of 14 addresses, each funnel step stored once, 2026-12-22|`site-parity.md`|
|Edge|No Worker code and no proxying; three routes without a Worker plus `/*`; bot blocking off zone-wide; `www` redirects in Traefik|`edge-routing.md` (#389), vps `docs/fpp-api.md`|
|Importer|`make import-v1 DUMP= APPLY=1 REPLACE=1`; dry run 0.8 s, apply 2.4 s on a 5.3 MB dump; refuses rooms of another origin without `ALLOW_OTHER_ORIGINS=1`, and replace without `FPP_BETA=1`|`import-rehearsal.md` (#370, #784, #788)|
|Load|p99 9 to 32 ms on hosted runners at 500 rooms, no vote lost; on 2026-12-10, 30-seat rooms p99 93 ms|`load.md`|
|Budgets|room entry 180 kB, first seat 305 kB, site script 12 kB, first paint 90 KiB, LCP 2000 ms|`budgets.md` (#530, #1005, #1028)|
|noindex and IndexNow|Per build target; IndexNow runs once `SITE_APEX_ROUTES=on`|`docs/shipping.md`, #928|
|Self-hosting|One compose file; no cutover step depends on it|#375|
|v1 dashboards to remove|one dashboard, two alerts, two registry entries, the monitors|vps `docs/observability.md`|
|v1 storage keys|Read once, none deleted|`docs/v9/ARCHITECTURE.md`, row `v9-room-home`|
|DNS|apex A 300 s to Vercel, `www` CNAME 300 s|`dig` at the zone's name server, 2026-12-23|
|Saturdays|no `fpp_votes` row on a Saturday (UTC) in 52 weeks; 28 on Sundays, latest 2026-12-06|read-only, session `time_zone` `+00:00`: `SELECT DAYNAME(voted_at), COUNT(*) FROM fpp_votes WHERE voted_at >= UTC_DATE() - INTERVAL 52 WEEK AND DAYOFWEEK(voted_at) IN (1,7) GROUP BY 1` on v1's MariaDB, 2026-12-23|

## Notes on open Issues

Sent 2026-12-23 with `factory issue note`: issue_5734, issue_5735, issue_5736, issue_5737, issue_5739. issue_5738 needs none.
