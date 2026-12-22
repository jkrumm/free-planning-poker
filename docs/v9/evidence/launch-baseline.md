# launch-baseline: v1's figures before the switch

Row `me-baseline`. v1's database is archived after the cutover, so these are the figures v9 is held against. Queried on 2026-12-22 on v1's production database, read only, as `apps/fpp/AGENTS.md` in the vps repo describes the access. The window is the four weeks from 2026-11-24 to 2026-12-21, UTC.

Every query ran after this preamble:

```sql
SET SESSION TRANSACTION READ ONLY;
SET time_zone = '+00:00';
```

## What the words count

| Word | Meaning in v1 |
|-|-|
| device | one row of `fpp_users`, an id kept in the browser; `track-page-view.ts` on `v1` writes none for a user agent it knows as a bot |
| new device | first stored inside the window |
| voted, estimator | has an estimation that is not a spectator's and not empty; v1 writes estimations at the reveal |
| round | one row of `fpp_votes`, written at the reveal |
| new room | `first_used_at` inside the window |

## New devices

| Group | Devices | Opened the landing page | Reached a room | Voted |
|-|-|-|-|-|
| all new devices | 719 | 208 | 557 (77 %) | 203 (28 %) |
| opened the landing page | 208 | 208 | 78 (38 %) | 41 (20 %) |
| first view: landing page | 170 | 170 | 40 (24 %) | 13 (8 %) |
| first view: a room | 517 | 38 | 517 (100 %) | 190 (37 %) |

The last two rows leave out 21 devices whose first view was another page and 11 with no stored view.

```sql
WITH n AS (
  SELECT id FROM fpp_users WHERE created_at >= '2026-11-24' AND created_at < '2026-12-22'
), p AS (
  SELECT p.user_id, MIN(p.id) first_id,
         MAX(p.route = 'HOME') home, MAX(p.route = 'ROOM') room
  FROM fpp_page_views p JOIN n ON n.id = p.user_id
  WHERE p.viewed_at < '2026-12-22' GROUP BY p.user_id
), e AS (
  SELECT DISTINCT user_id FROM fpp_estimations
  WHERE spectator = 0 AND estimation IS NOT NULL AND estimated_at >= '2026-11-24' AND estimated_at < '2026-12-22'
), f AS (
  SELECT COALESCE(p.home, 0) home, COALESCE(p.room, 0) room,
         fv.route first_route, e.user_id IS NOT NULL voted
  FROM n
  LEFT JOIN p ON p.user_id = n.id
  LEFT JOIN fpp_page_views fv ON fv.id = p.first_id
  LEFT JOIN e ON e.user_id = n.id
)
SELECT 'all new devices' grp, COUNT(*) devices, SUM(home) landing, SUM(room) room, SUM(voted) voted FROM f
UNION ALL SELECT 'opened the landing page', COUNT(*), SUM(home), SUM(room), SUM(voted) FROM f WHERE home = 1
UNION ALL SELECT 'first view: landing page', COUNT(*), SUM(home), SUM(room), SUM(voted) FROM f WHERE first_route = 'HOME'
UNION ALL SELECT 'first view: a room', COUNT(*), SUM(home), SUM(room), SUM(voted) FROM f WHERE first_route = 'ROOM';
```

## New rooms

| New rooms | With a round | With a round of two or more voters |
|-|-|-|
| 133 | 76 (57 %) | 67 (50 %) |

A round counts if it was revealed before 2026-12-22, so a room of the last days had less time than an older one.

```sql
WITH r AS (
  SELECT r.id, COUNT(v.id) rounds, COALESCE(MAX(v.amount_of_estimations), 0) voters
  FROM fpp_rooms r
  LEFT JOIN fpp_votes v ON v.room_id = r.id AND v.voted_at < '2026-12-22'
  WHERE r.first_used_at >= '2026-11-24' AND r.first_used_at < '2026-12-22'
  GROUP BY r.id
)
SELECT COUNT(*) new_rooms, SUM(rounds > 0) with_a_round, SUM(voters >= 2) with_two_voters FROM r;
```

## Per weekday

Four of each weekday.

| Weekday | Estimators, median | Estimators, lowest | Rounds, median | Rounds, lowest |
|-|-|-|-|-|
| Monday | 81 | 36 | 121.5 | 57 |
| Tuesday | 51.5 | 38 | 52 | 38 |
| Wednesday | 66 | 50 | 66.5 | 55 |
| Thursday | 58 | 24 | 43.5 | 21 |
| Friday | 38 | 19 | 48 | 21 |
| Saturday | 0 | 0 | 0 | 0 |
| Sunday | 2 | 0 | 1.5 | 0 |

```sql
WITH RECURSIVE d AS (
  SELECT DATE('2026-11-24') day
  UNION ALL SELECT day + INTERVAL 1 DAY FROM d WHERE day < '2026-12-21'
), e AS (
  SELECT DATE(estimated_at) day, COUNT(DISTINCT user_id) n FROM fpp_estimations
  WHERE spectator = 0 AND estimation IS NOT NULL AND estimated_at >= '2026-11-24' AND estimated_at < '2026-12-22'
  GROUP BY 1
), v AS (
  SELECT DATE(voted_at) day, COUNT(*) n FROM fpp_votes
  WHERE voted_at >= '2026-11-24' AND voted_at < '2026-12-22'
  GROUP BY 1
), x AS (
  SELECT d.day, COALESCE(e.n, 0) estimators, COALESCE(v.n, 0) rounds
  FROM d LEFT JOIN e USING (day) LEFT JOIN v USING (day)
), m AS (
  SELECT WEEKDAY(day) w, DAYNAME(day) weekday,
    MEDIAN(estimators) OVER (PARTITION BY WEEKDAY(day)) estimators_median,
    MIN(estimators) OVER (PARTITION BY WEEKDAY(day)) estimators_lowest,
    MEDIAN(rounds) OVER (PARTITION BY WEEKDAY(day)) rounds_median,
    MIN(rounds) OVER (PARTITION BY WEEKDAY(day)) rounds_lowest
  FROM x
)
SELECT DISTINCT weekday, estimators_median, estimators_lowest, rounds_median, rounds_lowest, w FROM m ORDER BY w;
```

The days behind it:

| Day | Weekday | Estimators | Rounds |
|-|-|-|-|
| 2026-11-24 | Tuesday | 67 | 79 |
| 2026-11-25 | Wednesday | 64 | 63 |
| 2026-11-26 | Thursday | 55 | 46 |
| 2026-11-27 | Friday | 44 | 21 |
| 2026-11-28 | Saturday | 0 | 0 |
| 2026-11-29 | Sunday | 4 | 7 |
| 2026-11-30 | Monday | 106 | 187 |
| 2026-12-01 | Tuesday | 38 | 38 |
| 2026-12-02 | Wednesday | 77 | 55 |
| 2026-12-03 | Thursday | 61 | 41 |
| 2026-12-04 | Friday | 50 | 55 |
| 2026-12-05 | Saturday | 0 | 0 |
| 2026-12-06 | Sunday | 11 | 3 |
| 2026-12-07 | Monday | 66 | 71 |
| 2026-12-08 | Tuesday | 61 | 64 |
| 2026-12-09 | Wednesday | 68 | 70 |
| 2026-12-10 | Thursday | 66 | 57 |
| 2026-12-11 | Friday | 19 | 62 |
| 2026-12-12 | Saturday | 0 | 0 |
| 2026-12-13 | Sunday | 0 | 0 |
| 2026-12-14 | Monday | 96 | 172 |
| 2026-12-15 | Tuesday | 42 | 40 |
| 2026-12-16 | Wednesday | 50 | 100 |
| 2026-12-17 | Thursday | 24 | 21 |
| 2026-12-18 | Friday | 32 | 41 |
| 2026-12-19 | Saturday | 0 | 0 |
| 2026-12-20 | Sunday | 0 | 0 |
| 2026-12-21 | Monday | 36 | 57 |

```sql
WITH RECURSIVE d AS (
  SELECT DATE('2026-11-24') day
  UNION ALL SELECT day + INTERVAL 1 DAY FROM d WHERE day < '2026-12-21'
), e AS (
  SELECT DATE(estimated_at) day, COUNT(DISTINCT user_id) n FROM fpp_estimations
  WHERE spectator = 0 AND estimation IS NOT NULL AND estimated_at >= '2026-11-24' AND estimated_at < '2026-12-22'
  GROUP BY 1
), v AS (
  SELECT DATE(voted_at) day, COUNT(*) n FROM fpp_votes
  WHERE voted_at >= '2026-11-24' AND voted_at < '2026-12-22'
  GROUP BY 1
), x AS (
  SELECT d.day, COALESCE(e.n, 0) estimators, COALESCE(v.n, 0) rounds
  FROM d LEFT JOIN e USING (day) LEFT JOIN v USING (day)
)
SELECT day, DAYNAME(day) weekday, estimators, rounds FROM x ORDER BY day;
```

## Sources of first views

What v1 stored with each new device's first view (the address's `source` or `utm_source`, else the referrer), grouped. It covers 708 devices; the other 11 of the 719 have no stored view. `none` holds direct visits and links that carry no referrer.

| Source | Devices |
|-|-|
| none | 630 (89 %) |
| google_ads | 64 (9 %) |
| Google | 7 |
| other referrer | 3 |
| other search | 3 |
| GitHub | 1 |

```sql
WITH first_view AS (
  SELECT MIN(p.id) id FROM fpp_page_views p
  JOIN fpp_users u ON u.id = p.user_id
  WHERE u.created_at >= '2026-11-24' AND u.created_at < '2026-12-22'
  GROUP BY p.user_id
), s AS (
  SELECT LOWER(p.source) s FROM first_view f JOIN fpp_page_views p ON p.id = f.id
)
SELECT CASE
  WHEN s IS NULL OR s = '' THEN 'none'
  WHEN s = 'google_ads' THEN 'google_ads'
  WHEN s NOT LIKE 'http%' AND s NOT LIKE 'android-app%' THEN 'other tag'
  WHEN s REGEXP '^https?://([a-z0-9-]+[.])*free-planning-poker[.]com(/|$)' THEN 'own site'
  WHEN s REGEXP '^https?://([a-z0-9-]+[.])*(chatgpt[.]com|openai[.]com|perplexity[.]ai|claude[.]ai|gemini[.]google[.]com|copilot[.]microsoft[.]com)(/|:|$)' THEN 'AI assistant'
  WHEN s REGEXP '^https?://([a-z0-9-]+[.])*google[.][a-z.]+(/|:|$)' OR s REGEXP '^android-app://com[.]google' THEN 'Google'
  WHEN s REGEXP '^https?://([a-z0-9-]+[.])*(bing[.]com|duckduckgo[.]com|ecosia[.]org|yahoo[.]com|qwant[.]com|startpage[.]com|search[.]brave[.]com|yandex[.][a-z]+|baidu[.]com)(/|:|$)' THEN 'other search'
  WHEN s REGEXP '^https?://([a-z0-9-]+[.])*(github[.]com|github[.]io)(/|:|$)' THEN 'GitHub'
  ELSE 'other referrer'
END source, COUNT(*) devices
FROM s GROUP BY 1 ORDER BY devices DESC, source;
```

## The turn of the year 2025/26

ISO weeks from 2025-12-01 to 2026-01-18. Weeks 2025-52 and 2026-01 (22 December to 4 January) had about a fifth of the estimators of the weeks around them, so a low figure in the same two weeks of 2026/27 says nothing about v9.

| ISO week | Estimators | Rounds | New devices | New rooms |
|-|-|-|-|-|
| 2025-49 | 247 | 297 | 235 | 55 |
| 2025-50 | 238 | 321 | 238 | 58 |
| 2025-51 | 218 | 254 | 200 | 75 |
| 2025-52 | 53 | 81 | 67 | 13 |
| 2026-01 | 44 | 96 | 71 | 24 |
| 2026-02 | 231 | 303 | 183 | 47 |
| 2026-03 | 178 | 204 | 172 | 55 |

```sql
WITH e AS (
  SELECT YEARWEEK(estimated_at, 3) w, COUNT(DISTINCT user_id) n FROM fpp_estimations
  WHERE spectator = 0 AND estimation IS NOT NULL AND estimated_at >= '2025-12-01' AND estimated_at < '2026-01-19'
  GROUP BY 1
), v AS (
  SELECT YEARWEEK(voted_at, 3) w, COUNT(*) n FROM fpp_votes WHERE voted_at >= '2025-12-01' AND voted_at < '2026-01-19' GROUP BY 1
), u AS (
  SELECT YEARWEEK(created_at, 3) w, COUNT(*) n FROM fpp_users WHERE created_at >= '2025-12-01' AND created_at < '2026-01-19' GROUP BY 1
), r AS (
  SELECT YEARWEEK(first_used_at, 3) w, COUNT(*) n FROM fpp_rooms WHERE first_used_at >= '2025-12-01' AND first_used_at < '2026-01-19' GROUP BY 1
)
SELECT e.w iso_week, e.n estimators, v.n rounds, u.n new_devices, r.n new_rooms
FROM e LEFT JOIN v USING (w) LEFT JOIN u USING (w) LEFT JOIN r USING (w)
ORDER BY e.w;
```

## Sample sizes

New devices each side of a comparison needs before a change of a share from 30 % is more than chance (two proportions, two-sided 5 %, power 80 %):

| Change to prove | New devices a side |
|-|-|
| a fall from 30 % to 15 % | about 120 (121) |
| a rise from 30 % to 40 % | about 360 (356) |

```sql
SELECT p1, p2, CEIL(
  POW(1.959964 * SQRT((p1 + p2) * (1 - (p1 + p2) / 2))
    + 0.841621 * SQRT(p1 * (1 - p1) + p2 * (1 - p2)), 2)
  / POW(p1 - p2, 2)) devices_per_side
FROM (SELECT 0.30 p1, 0.15 p2 UNION ALL SELECT 0.30, 0.40) t;
```

## The alarm line

**A normal working day below 19 estimators or 21 rounds is worse than any working day of the baseline.** Weekends and the two weeks at the turn of the year are not normal working days.

| Fewest estimators on a working day | Fewest rounds on a working day |
|-|-|
| 19 | 21 |

```sql
WITH RECURSIVE d AS (
  SELECT DATE('2026-11-24') day
  UNION ALL SELECT day + INTERVAL 1 DAY FROM d WHERE day < '2026-12-21'
), e AS (
  SELECT DATE(estimated_at) day, COUNT(DISTINCT user_id) n FROM fpp_estimations
  WHERE spectator = 0 AND estimation IS NOT NULL AND estimated_at >= '2026-11-24' AND estimated_at < '2026-12-22'
  GROUP BY 1
), v AS (
  SELECT DATE(voted_at) day, COUNT(*) n FROM fpp_votes
  WHERE voted_at >= '2026-11-24' AND voted_at < '2026-12-22'
  GROUP BY 1
), x AS (
  SELECT d.day, COALESCE(e.n, 0) estimators, COALESCE(v.n, 0) rounds
  FROM d LEFT JOIN e USING (day) LEFT JOIN v USING (day)
)
SELECT MIN(estimators) fewest_estimators, MIN(rounds) fewest_rounds FROM x WHERE WEEKDAY(day) < 5;
```
