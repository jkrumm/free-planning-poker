-- Which cards are played most, per built-in deck: votes per card from the daily rollup (stat_daily card_votes), the only
-- record of single cards that reaches back into v1. A custom deck's cards are never counted.
-- count: votes for the card. total: votes in the deck. rooms: distinct rooms that played a round with the deck, which
-- is the finest room count v1's card totals allow.
-- $1, $2: the first day of the period and the first day after it (UTC).
WITH votes AS (
  SELECT split_part(dimension, '/', 1) AS deck, substr(dimension, strpos(dimension, '/') + 1) AS card,
    sum(value)::bigint AS votes
  FROM fpp.stat_daily
  WHERE metric = 'card_votes' AND day >= $1::date AND day < $2::date
  GROUP BY 1, 2
),
decks AS (
  SELECT (CASE WHEN jsonb_typeof(deck) = 'string' THEN (deck #>> '{}')::jsonb ELSE deck END) ->> 'id' AS deck, count(DISTINCT room_id) AS rooms
  FROM fpp.round
  WHERE revealed_at >= ($1::date)::timestamp AT TIME ZONE 'UTC'
    AND revealed_at < ($2::date)::timestamp AT TIME ZONE 'UTC'
  GROUP BY 1
)
SELECT votes.deck AS series, votes.card AS cell, votes.votes AS count,
  sum(votes.votes) OVER (PARTITION BY votes.deck) AS total, coalesce(decks.rooms, 0) AS rooms, NULL AS value
FROM votes
LEFT JOIN decks ON decks.deck = votes.deck
WHERE votes.deck <> 'custom' AND votes.card <> ''
ORDER BY votes.deck, votes.votes DESC, votes.card
