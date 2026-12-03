# The statistics page (`/analytics`)

- The build writes a snapshot of `GET /api/stats` into the page and `/analytics.json` (`src/lib/stats-snapshot.ts`): `FPP_STATS_URL` (default the beta host's API, until the cutover), else `FPP_STATS_SNAPSHOT_URL` (the live page's `/analytics.json`), else the committed `src/data/stats.seed.json`. Never put a made-up figure in the seed: it is a real answer with its `computedAt`. A value without `http(s):` is a file, which the fixture builds use (`test/fixtures/stats.json`). The snapshot is as old as the last site deploy.
- The four islands (`src/components/stats/`) are `client:visible`, render the snapshot into the HTML and replace it with one shared request for `/api/stats`. The API's version 1 answer is parsed by `contract.ts`; keep it in step with `apps/api/src/http/stats.ts`.
- A date an island prints is composed in `model.ts`: a combined `dateTime` differs between the build's ICU and the browser's and breaks hydration.
- `make site-browser` (after `make site`; `e2e/site`) holds what needs a browser: no island script before it is visible, and the snapshot's figures when the API fails.
