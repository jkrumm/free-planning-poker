---
product: free-planning-poker
name: Analytics
about: [free-planning-poker]
outcome: "/analytics shows this week, the history and retention on v1's real data, as v1 drew them."
title: "Analytics like v1's on v1's real data: the beta host holds v1's history, refreshed by a replace import, and /analytics shows this week, the accumulated two-axis history and retention"
decided:
  - {date: 2026-12-15, words: "Owner: 'I think we want to have votes this week and new users. On the old Free Planning Poker I was always mostly looking at the history and accumulated: accumulated new users and accumulated estimations, and accumulated votes; those were the best. Then we had these amazing visualizations where we saw if we keep users: the sustainment rate, the recurring users.'"}
  - {date: 2026-12-15, words: "Owner: 'prepare and challenge the data migration of the old Free Planning Poker data to the new data, already doing it, and build the analytics around it already; then before we go live we pull the data once more and migrate it again, once.'"}
  - {date: 2026-12-15, words: "Owner 'yes' to round 1: the beta keeps v1's data, refreshed by wipe and import on demand and once more at the cutover, the rehearsal keeps the import; new users are first-vote devices over the whole history; cohort grid in, lifecycle and team size later; the Decided block below."}
  - {date: 2026-12-15, words: "Owner verdict late evening on the beta's /analytics: 'Getting better.' Every top card compares with last week in value and percent; consensus as a chart, rounds per week and the weekly returning share go; the spread moves up and gets shorter; the cohort grid gets one plain line; the hour chart says its zone; chart controls inside their cards; a chart that separates nothing is grey (basalt-ui issue_7365, issue_7366)."}
chunks:
  Import: [import, beta]
  Metrics: [retention, stats]
  Page: [page]
---

The beta host `next.free-planning-poker.com` holds v1's real history from now on: `make fpp-beta-refresh` in the vps repo wipes the beta's data and imports a fresh production dump with the existing importer (`apps/api/src/jobs/import-v1`) in its new replace mode, on demand and one last time at the cutover. On that data `/analytics` gets what the owner used on v1: this week's votes and new users against last week, v1's two-axis history (daily bars and a moving average on the left, the accumulated line on the right) and v1's retention (returning users and rooms), plus a monthly cohort grid.

v9's contract already migrates v1's data (`docs/v9/STRATEGY.md` Numbers and history, `docs/v9/ARCHITECTURE.md` What comes over from v1); the archive is in addition. This plan changes when the import first runs on the beta host, not what it carries.

Decided by this plan (each reverts in one commit; the owner said yes to all on 2026-12-15):
- Words follow v9: a round is v1's "vote", a vote is v1's "estimation". New users are devices on the day of their first vote (8,009 in v1 on 2026-12-15 against 20,516 browsers in fpp_users, which is not carried).
- The history chart is v1's: one metric at a time (votes first; rounds, new users, rooms), daily bars Monday to Friday and a trailing moving average over 30 working days on the left axis, the accumulated line over every day on the right axis, from 2024-01-19. No stacked mixed units.
- Retention is v1's definition over every day, weekends included: a device or room that voted on two or more distinct days is returning, summed over the history; a switch shows only those active in the last 30 days. Plus the weekly returning share and a monthly cohort grid.
- Metrics are stored per day in stat_daily, deltas or levels, so a re-rolled day loses no history; visitor_day keeps its 13 months, and the importer computes v1's part from the dump over all history.
- The history and retention series come from their own route, read by their islands when visible; only the top row refetches every 30 s; the snapshot keeps the top row only, so the 13 kB HTML budget holds.
- The replace import refuses unless the process has FPP_BETA=1, and refuses a dump without mariadb-dump's completion line. The cutover runs the refresh once more and then removes FPP_BETA from the service.
- The page stays public, as v1's was. No prose is added.

Appetite: 9 rows, about two days of factory time; 4 more rows from the owner's verdict of 2026-12-15 evening, about one day, the last after basalt-ui's release with issue_7365 and issue_7366.

Decided from that verdict (defaults, each reverts in one commit): the tables card compares this week's highest peak with last week's same days and keeps "open now" in its footer; the consensus card keeps its number without the chart; the cohort grid is explained, not removed; the hours stay UTC and say so, because no vote or room records a time zone and adding one is new personal data. Bounds: the Queue Manager may split a row past ten files; it may not change a metric's definition, the replace guard, or the page's order.
