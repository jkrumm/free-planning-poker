# infra

`@fpp/infra`: the Alchemy stack that deploys `apps/site` (`docs/shipping.md`, Site). It imports no workspace package and reaches into no app: it uploads the directory `make site` built, by path.

- Prove a change with `make check-fast` and the pull request's preview (`deploy-site.yml`). A checkout holds no Cloudflare credentials, and nothing here is deployed from one.
- A preview does not exercise stage `prod`: routes and adoption are first run by the push to `master`, so read that run and its `make verify-next`.
- `alchemy`, `@alchemy.run/cloudflare` and `effect` are pinned exactly and move together; the root `overrides` holds `@effect/sql-d1` to the same `effect` version, because its newer release asks for a newer `effect`.
- Keep the `/*` route's script dependent on the ids of the routes with no Worker, so it never exists without them.
