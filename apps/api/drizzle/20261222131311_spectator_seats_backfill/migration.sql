-- The metric spectator_seats for the days rolled or imported before it existed, from the spectators each round stores; the job owns the day from then on.
INSERT INTO "fpp"."stat_daily" ("day", "metric", "dimension", "value")
SELECT ("revealed_at" AT TIME ZONE 'UTC')::date, 'spectator_seats', '', sum("spectators")
FROM "fpp"."round"
GROUP BY 1
ON CONFLICT ("day", "metric", "dimension") DO NOTHING;
