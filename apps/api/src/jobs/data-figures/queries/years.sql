-- Rounds per calendar year over the whole record up to the end of the period, so v1's years show.
-- count: rounds revealed in the year (the last year only as far as the period reaches). total: all of them.
-- first_day: the first day with a round in the year.
-- $1: the first day after the period (UTC).
SELECT '' AS series, to_char(revealed_at AT TIME ZONE 'UTC', 'YYYY') AS cell, count(*) AS count,
  sum(count(*)) OVER () AS total, count(DISTINCT room_id) AS rooms, NULL AS value,
  to_char(min(revealed_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS first_day
FROM fpp.round
WHERE revealed_at < ($1::date)::timestamp AT TIME ZONE 'UTC'
GROUP BY 2
ORDER BY 2
