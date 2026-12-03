-- When rounds happen, by weekday: the UTC weekday of the reveal, 1 Monday to 7 Sunday.
-- count: rounds revealed on that weekday. total: all rounds of the period.
-- $1, $2: the first day of the period and the first day after it (UTC).
SELECT '' AS series, extract(isodow FROM revealed_at AT TIME ZONE 'UTC')::int::text AS cell, count(*) AS count,
  sum(count(*)) OVER () AS total, count(DISTINCT room_id) AS rooms, NULL AS value
FROM fpp.round
WHERE revealed_at >= ($1::date)::timestamp AT TIME ZONE 'UTC'
  AND revealed_at < ($2::date)::timestamp AT TIME ZONE 'UTC'
GROUP BY 2
ORDER BY 2
