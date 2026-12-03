# apps/api/src/jobs/data-figures

The yearly figures of the page `/data`: one query per figure in `queries/`, registered in `figures.ts`.

- **Run:** `make data-figures DATABASE_URL=<url> [DATE=YYYY-MM-DD]` writes `apps/site/src/data/figures.json` and prints each cell that changed against the file it replaces. The period is the twelve full months before the month of `DATE` (today by default). Read-only, so production is a valid target after the cutover; until then it is a rehearsal import of a v1 dump (`../import-v1/AGENTS.md`), deleted afterwards.
- **The site's side:** the one entry `apps/site/src/content/report/data.md` (title, method text, the `draft` flag the owner removes). `/data` and `/data.json` (`apps/site/src/pages/[report]*`) exist only where `reportEntry` shows it, so production links neither while it is a draft. `figures.json` is never edited by hand.
- **A query edit needs a rerun:** the file holds each query's SHA-256 and a site test compares them.
- **The fixture** is `apps/api/test/data-figures/`: `seed.sql` and the `figures.json` it must produce, byte for byte (`data-figures.server.test.ts`). After a deliberate change, run that test with `UPDATE_DATA_FIGURES=1` and read the diff.
- **Aggregates only.** A cell under `MINIMUM` is written without a number, and in a partition its smallest showable neighbour with it (`publishSeries`); no query selects a room, a name or a seat.
