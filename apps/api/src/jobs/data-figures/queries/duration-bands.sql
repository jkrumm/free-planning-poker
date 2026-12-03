-- The spread behind duration.sql: the same rounds, in bands of their length.
-- count: rounds in the band. total: rounds measured.
-- $1, $2: the first day of the period and the first day after it (UTC).
WITH rounds AS (
  -- A round imported from v1 holds its number of votes in its summary; a v9 round holds them in its distribution.
  SELECT room_id, consensus, extract(epoch FROM revealed_at - started_at) AS seconds,
    CASE WHEN summary IS NOT NULL THEN ((CASE WHEN jsonb_typeof(summary) = 'string' THEN (summary #>> '{}')::jsonb ELSE summary END) ->> 'count')::int
         ELSE (SELECT coalesce(sum((e ->> 'count')::int), 0)
               FROM jsonb_array_elements(CASE WHEN jsonb_typeof(distribution) = 'string' THEN (distribution #>> '{}')::jsonb ELSE distribution END) AS e)
    END AS votes
  FROM fpp.round
  WHERE revealed_at >= ($1::date)::timestamp AT TIME ZONE 'UTC'
    AND revealed_at < ($2::date)::timestamp AT TIME ZONE 'UTC'
),
measured AS (
  -- A duration of 0 s or over an hour is no estimate being discussed (a table left open), so it is left out.
  SELECT room_id, round(seconds)::int AS seconds
  FROM rounds
  WHERE votes >= 2 AND seconds >= 1 AND seconds <= 3600
),
banded AS (
  SELECT room_id,
    CASE WHEN seconds < 30 THEN 1 WHEN seconds < 60 THEN 2 WHEN seconds < 120 THEN 3 WHEN seconds < 300 THEN 4
         WHEN seconds < 900 THEN 5 ELSE 6 END AS band
  FROM measured
)
SELECT '' AS series, (ARRAY['under-30s', '30s-1m', '1m-2m', '2m-5m', '5m-15m', '15m-1h'])[band] AS cell,
  count(*) AS count, sum(count(*)) OVER () AS total, count(DISTINCT room_id) AS rooms, NULL AS value
FROM banded
GROUP BY band
ORDER BY band
