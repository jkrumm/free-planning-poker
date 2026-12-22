# stats-rollups: the rollups and GET /api/stats

Row `v9-stats-rollups`, 2026-11-22. What the row left open, as decided. Contract: `docs/v9/ARCHITECTURE.md`, sections Data model and HTTP API.

## Metrics

Every metric is named in `apps/api/src/core/stat-metrics.ts` with its dimension and unit. The day is the UTC date; a value is a whole number in a double; a metric with several dimension values is sparse (no count, no row).

| Metric | Dimension | Unit | Counts |
|-|-|-|-|
| `rounds` | none | rounds | rounds revealed on the day; also the marker of a rolled day, written as 0 where none |
| `votes` | none | votes | votes in those rounds, special cards included; a round imported from v1 adds its summary's count (v9-importer) |
| `spectator_seats` | none | seats | spectators at those rounds, v1's included; with `votes` it is `totals.estimates`, and no rate or average reads it |
| `rounds_consensus` | none | rounds | rounds in which every voter played the same estimate, one-voter rounds included; written for the release before, read by nothing since st-metrics |
| `rounds_by_voters` | `<2, 3-4, 5-6, 7-9, 10+>/<agreed, split>` | rounds | rounds with two or more votes, custom decks left out |
| `rounds_by_spread` | `0`, `1`, `2`, `more` | rounds | of rounds with two or more votes for a card of a built-in deck: deck positions between the lowest and highest |
| `rounds_by_hour` | UTC hour, `00` to `23` | rounds | rounds revealed in `[hh:00, hh+1:00)`; the weekday comes from the day |
| `rooms_created` | none | rooms | rooms created that day, v1's imported ones included |
| `rooms_activated` | none | rooms | rooms created that day with a round two or more voted in, revealed that day or one of the six after (me-activated) |
| `rooms_active` | none | rooms | distinct rooms with a round that day |
| `estimators` | none | devices | `visitor_day` rows of the day |
| `estimators_new` | none | devices | of those, devices with no earlier `visitor_day` row (13 months of memory) |
| `estimators_returned` | none | devices | devices of the day with exactly one earlier distinct `visitor_day` day: their second day (13 months of memory) |
| `rooms_returned` | none | rooms | rooms whose second distinct UTC day with a revealed round is the day (`round`, v1's imported rounds included) |
| `estimators_returning_30d` | none | devices | a level: devices with two or more days up to the day, the latest in the 30 days ending on it |
| `rooms_returning_30d` | none | rooms | the same for rooms over `round` |
| `estimators_wtd` | none | devices | distinct devices from the ISO week's Monday to the day |
| `estimators_wtd_returning` | none | devices | of those, the ones with a `visitor_day` row before that Monday |
| `cohort_active` | cohort month, `YYYY-MM` | devices | devices of the cohort (month of their earliest `visitor_day` row) with a row from the first of the day's month to the day; only the 12 months before it and its own |
| `card_votes` | `<deck>/<label>` | votes | votes per card from the stored distributions; a custom deck is `custom/`, no label |
| `page_views`, `events` | route, event name | views, events | reserved for v9-importer's v1 rows; the job never writes or replaces them |
| `v1_users` | none | devices | a level: the rows of v1's `fpp_users`, on v1's last imported day; only the importer writes it, and `totals.users` adds `estimators_new` of the days after it |

## Decisions

- **Day boundary and buckets.** A round belongs to the UTC day of `revealed_at`, an hour is half open. Changing either breaks the series, so it would be a new metric name.
- **Replace, not upsert.** A day's rows of the job's metrics are deleted and written again in one transaction; a dimension that is gone disappears. Rows of other owners stay.
- **Which days run.** A tick starts at the latest day with a `rounds` row (else the first day any source holds, else today) and rolls every day up to today. In steady state that is today every hour and yesterday once, on the first tick after midnight. After a stop it catches up. Days the importer filled are older than that start and stay as they are.
- **Days rolled before the retention metrics exist have none.** A tick starts at the latest rolled day, so earlier days are not rolled again by itself; the retention rows of those days come from a one-off `rollupDay` for each of them (a re-roll is idempotent); no job or script runs it, so until someone does, those days have no retention rows.
- **One runner.** Each day's transaction first takes `pg_try_advisory_xact_lock(1718775904, 1)`; a process that cannot returns at once and rolls nothing until its next tick. The lock lives and dies with the transaction, so a killed container releases it.
- **Indexes.** The migration adds `round(revealed_at)`, `room(created_at)` and `visitor_day(visitor, day)`: a day's rollup is a range scan, and "new estimator" is an index probe per device.
- **Retention: v1's definition over every day.** A device or room with two or more distinct days is returning, counted once on its second day (`estimators_returned`, `rooms_returned`: summed over time); the adjusted figure keeps those whose last day is within 30 days (`*_returning_30d`: a level on each day, not a delta). Weekends count: v1 dropped them in `reoccurring.py` only. The owner decided this on 2026-12-15.
- **As of the day.** Every retention figure reads only rows up to the day, so rolling a day again after later days exist gives the same rows. A device or room is "returning on D" by what was known on D.
- **Device memory is 13 months.** `visitor_day` is pruned at 13 months, so a device back after more than that has no earlier day: it counts as new (`estimators_new`), then as returned on its next day, and belongs to the cohort of its return. Rooms have no limit, `round` is never pruned. Cohort months older than 12 months before the day's month are not written, so the oldest cohort kept is never the one the pruning is eating into.
- **v1's days are counted over all of v1's history.** The importer writes the same metrics for every v1 day from the dump (`core/import-v1/retention.ts`), where a device's or room's first day is its first day in v1 and no 13-month memory applies; its `cohort_active` rows are written on month ends and the dump's last day and carry every cohort since v1's start. From the first day v9 rolls, the definitions above apply, and the job's re-roll of the dump's last day (the latest day with a `rounds` row) replaces that day's retention rows by them.
- **Week and month to date are stored on the day they are computed.** A re-roll replaces one day's rows only, so `estimators_wtd`, `estimators_wtd_returning` and `cohort_active` hold the week or month so far at that day; a reader takes the latest day of each week or month. `cohort_active` is sparse: a cohort with no active device has no row.
- **Indexes.** No new one: `visitor_day(visitor, day)` serves every retention probe, `round(room_id, no)` the per-room day counts, and `round(revealed_at)` the day and the 30-day window. A day's retention is a handful of statements over the devices and rooms active in the window, not over the world.
- **Custom decks.** Their labels are typed by people and the page is public, so only `custom/` (the votes) is rolled up.
- **Week over week.** Monday to Friday in UTC, the current week up to today against the previous week over as many days; from Saturday on all five. No public holidays. Today is the hourly rollup's, so on a Wednesday the current side is a little behind the previous side's finished day; the figure's `workingDays` and spans are in the answer so the page can say so.
- **Tables open right now** is the rooms the answering process runs (`runtime.stats().rooms`). One owner per room (invariant 12) means no room is counted twice across two containers; a room still on the old container is missed until it moves, and the old container answers 503 on health.
- **Cache.** In the process for 60 s (calls that arrive together share one read), `Cache-Control: public, max-age=60, stale-while-revalidate=300` on a 200, `no-store` on a 503. The rollups change hourly and the tables number is the only live part, so a minute costs nothing visible. While Postgres is away the last answer is served as it was.
- **Finding, fixed after.** Drizzle's jsonb columns on Bun's driver stored what they were given as a JSON string (`jsonb_typeof` is `string`): `round.deck`, `round.distribution` and `room.settings` were double encoded. The columns now take the value itself (`jsonbValue`) and migration 0003 rewrote the string rows. The rollup's `unwrapped()` still accepts both shapes, for rows the previous release writes beside the new one; remove it in the release after.

## Activation (me-activated, 2026-12-22)

- **Why.** Umami cannot compare v1 and v9, as v1 sends it no events. Both write rounds to a database.
- **Window.** The creation day and the six after, UTC. The rollup rolls a day whole while it runs and once after it ends, then counts `rooms_activated` alone again until its window has closed (the seven days before the last rolled day). The importer counts v1's days from the dump by the same rule. `/api/stats` serves the last eight weeks as `activationByDay`.
- **A day holds every room created on it.** `rooms_created` counted v9's rooms only, so rolling the dump's last day again dropped v1's rooms from it; it now counts both, which is what the importer writes.
- **Days rolled before the metric have none** outside the seven-day re-count, as with retention; v1's days come with a replace import.
- **v1, 24 November to 21 December 2026:** 67 of 133 new rooms (50 %), read on v1's MariaDB on 2026-12-22. The same figure comes out with no window at all, with 7 or 8 calendar days and with 168 hours.

## Agreement, complete days and the series' end (st-metrics)

- **Consensus rate.** The agreed rounds of `rounds_by_voters` over all of them: one voter cannot disagree. A custom deck's rounds are in neither side.
- **Days rolled before these two metrics have none**, as with retention. v1's days get them from the importer, so the beta shows them after a replace import (`make fpp-beta-refresh`).
- **last7** is today minus 7 to minus 1 against minus 14 to minus 8: every span holds each weekday once. `weekOverWeek` stays until no page reads it.
- **The series end at the last day with a `rounds` row.** Between midnight and the first tick that is yesterday; after that it is the running day, partial.

## Measured

Answer time over 365 days of seeded rollups (28,835 rows: seven scalars, 24 hours and 48 cards a day), through `createApp` and `postgresStats` on a private Postgres 18 on the mini: see the pull request.
