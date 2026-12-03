-- A small record with known figures for make data-figures. Rounds are laid out by group, so every figure can be worked
-- out by hand. Rooms 1 to 40; the period of a run dated 2026-06-15 is 2025-06-01 to 2026-05-31.
INSERT INTO fpp.room (id, origin) OVERRIDING SYSTEM VALUE SELECT n, 'v1' FROM generate_series(1, 40) AS n;

CREATE TEMPORARY TABLE plan (
  part text, rounds int, rooms int, first_room int, at timestamptz, seconds int, votes int, consensus boolean, v9 boolean
);
INSERT INTO plan VALUES
  -- v1, before the period: only the years figure sees it.
  ('old', 150, 12, 1, '2024-03-04 09:00:00Z', 60, 3, false, false),
  -- v1 summaries in the period. Monday 09:00 and Tuesday 14:00.
  ('pair', 120, 12, 1, '2025-09-01 09:00:00Z', 20, 2, true, false),
  ('small', 200, 20, 1, '2025-09-02 14:00:00Z', 90, 4, false, false),
  -- v9 rounds with distributions, on a Wednesday at 10:00.
  ('v9', 130, 15, 21, '2026-01-07 10:00:00Z', 200, 5, true, true),
  -- Under the minimum: 40 rounds of ten voters, and 150 rounds of seven from 3 rooms only.
  ('crowd', 40, 12, 1, '2026-02-05 16:00:00Z', 45, 10, false, false),
  ('one-team', 150, 3, 38, '2026-02-06 11:00:00Z', 600, 7, true, false),
  -- One voter (counted in no agreement or duration), and a table left open for two hours.
  ('alone', 110, 11, 1, '2026-03-02 09:00:00Z', 30, 1, true, false),
  ('idle', 105, 11, 1, '2026-03-03 14:00:00Z', 7200, 3, false, false);

CREATE TEMPORARY TABLE seeded AS
SELECT md5(part || '-' || n)::uuid AS id, md5('topic-' || part || '-' || n)::uuid AS topic_id,
  first_room + (n % rooms) AS room_id, row_number() OVER (ORDER BY part, n) AS no,
  at + make_interval(secs => n) AS revealed_at, seconds, votes, consensus, v9
FROM plan, generate_series(1, rounds) AS n;

INSERT INTO fpp.topic (id, room_id, position, state) SELECT topic_id, room_id, no, 'done' FROM seeded;

INSERT INTO fpp.round
  (id, room_id, topic_id, no, attempt, deck, started_at, revealed_at, players, spectators, distribution, consensus,
   auto_reveal, summary)
SELECT id, room_id, topic_id, no, 1, '{"id": "fibonacci"}'::jsonb, revealed_at - make_interval(secs => seconds),
  revealed_at, votes, 0,
  CASE WHEN v9 THEN jsonb_build_array(jsonb_build_object('label', '5', 'count', votes)) ELSE '[]'::jsonb END,
  consensus, false,
  CASE WHEN v9 THEN NULL ELSE jsonb_build_object('average', 5, 'lowest', CASE WHEN consensus THEN 5 ELSE 3 END, 'highest', 5, 'count', votes) END
FROM seeded;

INSERT INTO fpp.stat_daily (day, metric, dimension, value) VALUES
  ('2024-03-04', 'card_votes', 'fibonacci/1', 5000),
  ('2025-09-01', 'card_votes', 'fibonacci/3', 600),
  ('2025-09-02', 'card_votes', 'fibonacci/5', 900),
  ('2026-01-07', 'card_votes', 'fibonacci/5', 300),
  ('2026-01-07', 'card_votes', 'fibonacci/21', 40),
  ('2026-01-07', 'card_votes', 't-shirt/M', 500),
  ('2026-01-07', 'card_votes', 'custom/', 700),
  ('2026-06-02', 'card_votes', 'fibonacci/8', 9000);
