-- When rounds happen, by hour of the day: the UTC hour of the reveal, 00 to 23.
-- count: rounds revealed in that hour. total: all rounds of the period.
-- $1, $2: the first day of the period and the first day after it (UTC).
SELECT '' AS series, to_char(revealed_at AT TIME ZONE 'UTC', 'HH24') AS cell, count(*) AS count,
  sum(count(*)) OVER () AS total, count(DISTINCT room_id) AS rooms, NULL AS value
FROM fpp.round
WHERE revealed_at >= ($1::date)::timestamp AT TIME ZONE 'UTC'
  AND revealed_at < ($2::date)::timestamp AT TIME ZONE 'UTC'
GROUP BY 2
ORDER BY 2
