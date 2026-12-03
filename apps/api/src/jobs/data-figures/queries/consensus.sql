-- How often a team agrees: the rounds of the period with at least two votes (one voter cannot disagree), and how many
-- of them ended with everyone who voted on the same card.
-- count: rounds measured. value: rounds in agreement. rooms: distinct rooms behind the cell.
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
)
SELECT '' AS series, 'all' AS cell, count(*) AS count, count(*) AS total, count(DISTINCT room_id) AS rooms,
  count(*) FILTER (WHERE consensus) AS value
FROM rounds
WHERE votes >= 2
