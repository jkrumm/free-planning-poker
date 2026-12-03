-- How long a round takes, from its start to the reveal (v1: the duration v1 recorded), over the rounds of the period
-- with at least two votes. Cells: the quarter, the middle and the three-quarter round.
-- count: rounds measured. value: seconds. total: rounds with at least two votes, the ones left out included.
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
quantiles(position, cell, share) AS (VALUES (1, 'p25', 0.25), (2, 'median', 0.5), (3, 'p75', 0.75))
SELECT '' AS series, quantiles.cell, count(*) AS count,
  (SELECT count(*) FROM rounds WHERE votes >= 2) AS total, count(DISTINCT room_id) AS rooms,
  percentile_disc(quantiles.share) WITHIN GROUP (ORDER BY seconds) AS value
FROM measured, quantiles
GROUP BY quantiles.position, quantiles.cell, quantiles.share
ORDER BY quantiles.position
