-- Which cards are played most, per built-in deck: votes per card from the daily rollup (stat_daily card_votes), the only
-- record of single cards that reaches back into v1. A custom deck's cards are never counted.
-- count: votes for the card. total: votes in the deck. rooms: the distinct rooms the record shows playing that card.
-- A v9 round names its cards; a v1 round names only its lowest and highest, so for v1 this is a lower bound, and the
-- minimum is held against it.
-- $1, $2: the first day of the period and the first day after it (UTC).
WITH votes AS (
  SELECT split_part(dimension, '/', 1) AS deck, substr(dimension, strpos(dimension, '/') + 1) AS card,
    sum(value)::bigint AS votes
  FROM fpp.stat_daily
  WHERE metric = 'card_votes' AND day >= $1::date AND day < $2::date
  GROUP BY 1, 2
),
rounds AS (
  SELECT room_id,
    (CASE WHEN jsonb_typeof(deck) = 'string' THEN (deck #>> '{}')::jsonb ELSE deck END) ->> 'id' AS deck,
    CASE WHEN jsonb_typeof(distribution) = 'string' THEN (distribution #>> '{}')::jsonb ELSE distribution END
      AS distribution,
    CASE WHEN jsonb_typeof(summary) = 'string' THEN (summary #>> '{}')::jsonb ELSE summary END AS summary
  FROM fpp.round
  WHERE revealed_at >= ($1::date)::timestamp AT TIME ZONE 'UTC'
    AND revealed_at < ($2::date)::timestamp AT TIME ZONE 'UTC'
),
seen AS (
  SELECT deck, e ->> 'label' AS card, room_id
  FROM rounds, jsonb_array_elements(distribution) AS e
  UNION
  SELECT deck, trim_scale(bound::numeric)::text AS card, room_id
  FROM rounds, LATERAL (VALUES (summary ->> 'lowest'), (summary ->> 'highest')) AS bounds(bound)
  WHERE summary IS NOT NULL
),
card_rooms AS (
  SELECT deck, card, count(DISTINCT room_id) AS rooms FROM seen GROUP BY 1, 2
)
SELECT votes.deck AS series, votes.card AS cell, votes.votes AS count,
  sum(votes.votes) OVER (PARTITION BY votes.deck) AS total, coalesce(card_rooms.rooms, 0) AS rooms, NULL AS value
FROM votes
LEFT JOIN card_rooms ON card_rooms.deck = votes.deck AND card_rooms.card = votes.card
WHERE votes.deck <> 'custom' AND votes.card <> ''
ORDER BY votes.deck, votes.votes DESC, votes.card
