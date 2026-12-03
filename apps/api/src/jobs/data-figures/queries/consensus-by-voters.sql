-- How agreement changes with the size of the table: consensus.sql, split by the number of votes in the round.
-- count: rounds of that size. value: rounds of that size in agreement. total: rounds of every size.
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
sized AS (
  SELECT room_id, consensus,
    CASE WHEN votes = 2 THEN 1 WHEN votes <= 4 THEN 2 WHEN votes <= 6 THEN 3 WHEN votes <= 9 THEN 4 ELSE 5 END AS size
  FROM rounds
  WHERE votes >= 2
)
SELECT '' AS series, (ARRAY['2', '3-4', '5-6', '7-9', '10+'])[size] AS cell, count(*) AS count,
  sum(count(*)) OVER () AS total, count(DISTINCT room_id) AS rooms, count(*) FILTER (WHERE consensus) AS value
FROM sized
GROUP BY size
ORDER BY size
