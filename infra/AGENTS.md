# infra

`@fpp/infra`: the Alchemy stack that deploys `apps/site` (`docs/shipping.md`, Site). It imports no workspace package and reaches into no app: it uploads the directory `make site` built, by path.

- Prove a change with `make check-fast` and the pull request's preview (`deploy-site.yml`). A checkout holds no Cloudflare credentials, and nothing here is deployed from one.
- A preview does not exercise stages `prod` and `apex`: routes and adoption are first run by the push to `master`, so read that run and its `make verify-next`.
- The apex gets routes only with `SITE_APEX_ROUTES=on` (`edge-routes.ts`); the production Worker's routes are not retained, so a deploy without the switch deletes them.
- `alchemy`, `@alchemy.run/cloudflare` and `effect` are pinned exactly. `effect` is the version `apps/api` pins, `@effect/platform-bun` and `@effect/platform-node` have pins of their own, and the root `overrides` holds `@effect/sql-d1` to it: with two `effect` versions in the workspace, Bun 1.4.4 panics in a fresh `bun install --frozen-lockfile`, which an install over existing `node_modules` does not show.
- Keep the `/*` route's script dependent on the ids of the routes with no Worker, so it never exists without them.
