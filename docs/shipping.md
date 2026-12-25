# Shipping, CI and releases

Read this before changing CI workflows, branch settings, releases or deploy wiring. The ship path (PR, merge, verify) is in `AGENTS.md` §Deploy.

## Two branches

| | `master` | `v1` |
|-|-|-|
| Holds | the v9 rewrite | v1, frozen; tag `v1-freeze` is its last commit shared with `master` |
| Production | nothing deploys to production; the beta host is rolled by `deploy-next.yml` | Vercel (web) and `deploy.yml` → RollHook (fpp-server, fpp-analytics, fpp-analytics-updater) |
| Workflows | `ci.yml` on pull requests and pushes to `master`; `deploy-next.yml` on pushes to `master` and by dispatch; `release.yml` (`workflow_dispatch` only) | `deploy.yml` and `sonarcloud.yml` on push to `v1`; `validate.yml`, `sonarcloud.yml` and `comment.yml` on pull requests into `v1` |
| Gate | the check `ci` of `ci.yml`, which runs `make check` | `validate.yml`, lefthook pre-commit |

A workflow started by a push runs from the pushed branch's own file, so `v1` keeps its pipeline with none of it on `master`. A workflow is dispatched by hand (`workflow_dispatch`) or run on a schedule only while its file is on the default branch, so none of `v1`'s workflows can be started from the Actions tab or with `gh workflow run`.

## v1

- **Read:** `git show origin/v1:<path>`, `git ls-tree -r --name-only origin/v1`.
- **Fix:** a commit on `v1`, pushed to `v1` directly or through a pull request into `v1` (which runs `validate.yml`). The push runs `deploy.yml` from `v1` and Vercel builds a production deployment of it. Work on `v1` follows `git show origin/v1:AGENTS.md`.
- **Redeploy without a code change** (an env var changed in 1Password, say): an empty commit on `v1`.
  ```bash
  git fetch origin && git switch -c redeploy-v1 origin/v1
  git commit --allow-empty -m "chore: redeploy v1" && git push origin HEAD:v1
  ```
  It redeploys all three VPS services and the web app. `gh workflow run deploy.yml` no longer works (see above).
- RollHook accepts these deploys because the three fpp containers carry `rollhook.allowed_refs=refs/heads/v1` (vps `apps/fpp/compose.yml`). Without the label it allows only `main` and `master`; `master` is left out on purpose, so nothing on it can deploy into v1's containers.
- Never merge between `v1` and `master`. `v1` gets no dependency updates while frozen.

## Vercel

The project `free-planning-poker` builds the Root Directory `apps/web`. Its Production Branch is `v1` (Settings, Environments, Production, Branch Tracking). Its Ignored Build Step builds production deployments only, so every commit on another branch, `master` included, is cancelled before it builds: the commit gets the status `Vercel: Canceled by Ignored Build Step` (state `success`) and no GitHub deployment.

Tested on 2026-11-21 with two throwaway branches, both deleted afterwards:

| Branch | Result | What it means |
|-|-|-|
| a commit without `apps/web` | `Canceled by Ignored Build Step`, no deployment | the Ignored Build Step runs even when the Root Directory is missing; no failed build |
| `apps/web/vercel.json` with `git.deploymentEnabled` false for that branch | no status and no deployment at all | `git.deploymentEnabled` is read from the pushed commit's own `vercel.json` |

`git.deploymentEnabled` on `v1` cannot stop a `master` commit, because each commit is read against its own tree. So `master` carries its own `apps/web/vercel.json` with `git.deploymentEnabled` set to false: Vercel creates no deployment for `master` or any branch cut from it. This matters because the Ignored Build Step runs only after Vercel accepts a deployment, and Vercel's deployment rate limit ("Deployment rate limited — retry in 24 hours", build-rate-limit) turned a master commit's status red on 2026-12-03. Never merge `apps/web/vercel.json` into `v1`; `v1` keeps the Ignored Build Step as its production gate. The Ignored Build Step stays as the second line: changing it to a command that names a branch, or to Automatic, would make Vercel try every commit on a branch without the file.

## Branch protection

| Rule | `master` | `v1` |
|-|-|-|
| Pull request required | yes, 0 approvals, stale reviews dismissed | no |
| Required status checks | `ci` only, from GitHub Actions (strict mode on) | none |
| Linear history | yes; the repo allows rebase merges only | no |
| Conversation resolution | yes | no |
| Force push, deletion | refused | refused |
| Admins | not enforced; the owner can push directly | not enforced |

The ruleset `protect-default-branch` adds pull request, non-fast-forward, deletion and linear history on `master`, with the repository admin role as bypass. `ci` is the one required check: `ci.yml`'s last job, which fails when any job it needs failed or was cancelled, so adding or renaming a job never touches branch protection. Read it with `gh api repos/jkrumm/free-planning-poker/branches/master/protection/required_status_checks`.

## Releases

Manual, deliberate. Nothing releases automatically; version bumps are intentional. A release is cut from `master` by `release.yml`; `v1` is not released while frozen. The steps, with the lead a release opens with, are the `release-fpp` skill.

```bash
gh workflow run release.yml                       # auto-bump per conventional commits
gh workflow run release.yml -f dry_run=true       # version and notes, publishes nothing; any branch (--ref)
gh workflow run release.yml -f allow_major=true   # required for a major bump
```
Runs on a fresh runner. A real run needs the secret `RELEASE_TOKEN` (a PAT) to push past branch protection and fails in its first step without it; only a dry run falls back to `GITHUB_TOKEN`.

**Two owners.** release-it computes the version from the commits, commits, tags and creates the `v<version>` GitHub release. The text comes from changie fragments, never from commit subjects (the `repo-standards` skill, `release.md`):

- A fragment is written for a user of the released version: it says what differs from the last release. A change to something not released yet edits that fragment or carries `Changelog: none`; it never adds one about the earlier state.
- A change a user or self-hoster can notice adds one fragment in the same commit: `bunx changie new --kind <Added|Changed|Fixed|Removed|Security> --body "<one sentence>" --interactive=false`. A `feat` or `fix` with nothing to tell them carries the trailer `Changelog: none`. `scripts/check-fragment.sh` in `make check-fast` holds this for the product paths it lists; it compares with `origin/master`, so CI's `check` job checks out the full history and runs it there.
- A minor or major release opens with a lead, `.changes/unreleased/lead.md`: prose paragraphs with no heading and no list, because `/roadmap` reads no more (a test over the pending files fails otherwise). A patch has none. Its first line may be `# <title>`, which names the release: the title moves onto the version heading (`## [8.6.0](...) (2026-12-02) — Rooms can be locked.`) and so into `CHANGELOG.md` and `/roadmap`, stays out of the lead's text, and makes the GitHub release `v8.6.0 — Rooms can be locked.` (`scripts/release-notes.ts` `name`; `release.yml` passes it to release-it). A lead without that line, and a release without a lead, keep the bare heading and `v<version>`.
- release-it's hooks call `scripts/release-notes.ts`: `changie batch` writes `.changes/<version>.md` and consumes the fragments and the lead, `changie merge` rebuilds `CHANGELOG.md`, and the GitHub release body is that one file. `.changes/` up to 8.5.0 is the old changelog split by version. `CHANGELOG.md` is never edited by hand; a test compares it with `changie merge`.

The run **fails** instead of releasing in these cases:

| Case | Why |
|-|-|
| No bump-eligible commits since the last tag | Otherwise the run is green and releases nothing |
| Major bump without `allow_major=true` | A stray `feat!:` or `BREAKING CHANGE:` footer can't cut a major by accident |
| No fragment (a major may stand on its lead) | `changie batch` exits 0 with empty notes |
| A patch while `lead.md` is pending | The batch would spend the lead of the coming minor or major on it |

The release commit `chore: release v<version>` lands on `master` without `[skip ci]`: `deploy-site.yml` runs on it because `CHANGELOG.md` changed, which is how `/roadmap` shows the release, and `deploy-next.yml` because `package.json` did. It does not touch v1. Between releases the same page prints the pending lead and no fragment, so `deploy-site.yml` and lane `site` also run when `lead.md` changes.

**Bump eligibility** (per `.release-it.json`):

`conventional-changelog-conventionalcommits` v10 bumps only for a type whose
`effect` is `bump`. A breaking change bumps the major.

| Types | `effect` | Bumps? |
|-|-|-|
| `feat` | `bump` | minor |
| `fix`, `perf`, `refactor`, `docs`, `ci` | `bump` | patch |
| `chore`, `test`, `style`, `build` | `hidden` | no |

A release window of hidden types only therefore resolves to no version, and
release-it alone would print "No new version to release" and exit 0.

The tag `v1-freeze` is not a version: `.release-it.json` sets `git.tagMatch` to `[0-9]*.[0-9]*.[0-9]*`, so release-it takes the last semver tag as the previous version. Without it, `git describe` returns `v1-freeze`.

## Beta host

`https://next.free-planning-poker.com` runs the whole of v9 (API, WebSocket, room app) from one image, noindex, until the cutover. `.github/workflows/deploy-next.yml` builds `apps/api/Dockerfile` and rolls it out through RollHook (`jkrumm/rollhook-action`, image `fpp-api`, build argument `OTEL_SERVICE_VERSION` the short commit hash). Its job `deploy` rolls out and waits until `/api/version` names the commit; the job `smoke` then installs and runs `make e2e-beta` against the beta.

- **When:** a push to `master` that touches lane `app` of `.github/lanes` (plus the root manifests and the favicons the image is built from), the workflow itself, or a dispatch (`gh workflow run deploy-next.yml`, possible because the file is on the default branch). From that it takes out what no image holds: Markdown, `*.test.ts(x)`, `apps/*/test/**`, `packages/*/test/**` and `e2e/` but `e2e/package.json`, which the Dockerfile copies, so a change of tests or prose alone rolls nothing; a changed smoke test is proven on the beta at the next app deploy. The path list copies the lane, because a workflow's `paths:` cannot read `.github/lanes`: change both together. Lane `app` itself leaves out `e2e/site`, `e2e/parity`, `e2e/TESTIDS.md` and every `AGENTS.md`. No required check lives in this workflow, so a path filter is safe.
- **Queue:** concurrency group `deploy-next` with `cancel-in-progress: false`: a rollout in flight finishes, then the next starts.
- **Auth:** GitHub OIDC, no secret. Only the job `deploy` may ask for the token (`id-token: write`). RollHook reads `rollhook.allowed_repos` and `rollhook.allowed_refs=refs/heads/master` off the running `fpp-api` container (vps `apps/fpp/compose.yml`); the v1 services allow `refs/heads/v1` only, so the two lines cannot deploy into each other.
- **Proof:** `/api/version` names the commit's short hash; `make verify-next` runs `make verify-v9` on the beta host (`/api/health`, `/api/version`, `/room/x` noindex, the site pages); `make e2e-beta E2E_BASE_URL=https://next.free-planning-poker.com` runs the `@smoke` tests (`e2e/AGENTS.md`); `make logs SERVICE=fpp-api` tails the container.
- **First start:** RollHook issues a registry credential only for a running `fpp-api` container, so a fresh VPS needs one start before the first rollout: on the VPS `docker pull ghcr.io/jkrumm/free-planning-poker:sha-<short hash>` (the image `publish-image.yml` pushes, for a commit that changed an input of it), `docker tag` it as `rollhook.jkrumm.com/fpp-api:latest`, then `make fpp-api-up` in the vps repo; then `gh workflow run deploy-next.yml`. Done on 2026-11-22.
- **Image modes:** the runtime user is not the owner of `/app`, so every directory needs the execute bit for others; the Dockerfile sets modes with `chmod` in the build stage and `make v9-image-perms` (CI job `e2e`) fails on a directory it cannot search. A symbolic `COPY --chmod` left nested directories closed under the daemon's own BuildKit, which RollHook's `docker build` uses and buildx does not.
- **Rollback:** a revert of the commit on `master`; nothing deploys from a checkout (`make deploy` is a no-op).

## Site

`apps/site` runs on Cloudflare Workers, deployed by Alchemy from `infra/alchemy.run.ts` (its own workspace, `@fpp/infra`, so Alchemy's Effect version never meets the API's): Workers static assets with no Worker code. Alchemy builds nothing; it uploads the beta and production builds. The split by path and the three measured answers are `docs/v9/evidence/edge-routing.md`.

| Stage | Worker | Reached at |
|-|-|-|
| `prod` | `fpp-site-beta` | the routes below; no `workers.dev` address and no public version URLs |
| `apex` | `fpp-site` | nothing until the cutover's switch is on, then the apex's four routes; no `workers.dev` address and no public version URLs |
| `pr-<n>` | `fpp-site-pr-<n>` | a `workers.dev` preview with no routes and no API; `noindex` like every beta build |

| Route on the zone (stage `prod`) | Worker | Served by |
|-|-|-|
| `next.free-planning-poker.com/*` | `fpp-site-beta` | the site's static assets; `/arena/` is the table arena's gallery, which `make site-deploy` copies into the beta build |
| `next.free-planning-poker.com/room*`, `/_room/*`, `/api/*` | none | the tunnel, Traefik and `fpp-api` |

The most specific route wins, so the three routes with no Worker take their paths away from `/*`. The stack declares all four (`Cloudflare.Workers.WorkerRoute`, the three without a script); the `/*` route's script depends on the other three's ids, so it is never made before them. Stage `prod` adopts the Worker and routes that already exist, and retains them: a `destroy` of it deletes nothing. It does not touch other routes. Stage `apex` adopts and retains its Worker but not its routes (below).

- **When:** a push to `master` or a pull request that touches lane `site` of `.github/lanes` (plus the root manifests and the arena), the workflow itself, or a dispatch on `master` (`gh workflow run deploy-site.yml`). Lane `site` leaves out every `AGENTS.md` and the lab scripts of `scripts/budgets` (Lighthouse, edge, calibration). The path list copies the lane: change both together.
- **What runs:** `.github/workflows/deploy-site.yml`: on `master`, `make site` only when the action `jkrumm/basalt-server/.github/actions/proven` names no green `ci.yml` run of the tree; then the beta target and, on `master`, the production target are built with Umami's tag (`FPP_UMAMI_WEBSITE_ID`, `FPP_UMAMI_DOMAINS`, each its own host: the tests hold a build without them to no tracker), then `make site-deploy` (`alchemy deploy --force`, so a Worker somebody set on an API route is detached again; stage `prod`, then stage `apex`, which refuses a production build without the apex's tag or with `noindex`). On `master`: `make verify-next`, `make site-bot-probe` (/guide answers 200 to three crawlers) and, last, `make indexnow` against the live sitemap saved before the deploy (both skip while the switch is off): it runs only after a deploy that succeeded, whatever the probes said, so a failed ping skips no probe. On a pull request: the preview is probed for `noindex` and its URL posted as a comment; closing the pull request runs `make site-destroy`, which refuses any stage that is not `pr-<n>`.
- **Queue:** one concurrency group per stage with `cancel-in-progress: false`.
- **State:** `Cloudflare.state()`, in the account's Secrets Store, shared with the owner's other stacks and already bootstrapped.
- **Auth:** two repository secrets. `CLOUDFLARE_API_TOKEN` is `cf-deploy`, the owner's one CI deploy token for Cloudflare across repos (Workers Scripts edit, Secrets Store edit for the state, Zone: Workers Routes edit and Zone read, Account Settings read; no DNS); `CLOUDFLARE_ACCOUNT_ID` is the account. Both live in 1Password item `common/cloudflare` (`DEPLOY_API_TOKEN`, `ACCOUNT_ID`) and are seeded without printing them: `ssh vps "op read '<1Password ref of DEPLOY_API_TOKEN>'" | { IFS= read -r t && [ -n "$t" ] && printf %s "$t" | gh secret set CLOUDFLARE_API_TOKEN --repo jkrumm/free-planning-poker; }`, the same for the account id. A bare `op read | gh secret set` stores an empty secret and exits 0 when the field is missing. The token table is the `cloudflare` skill's. A fork's pull request gets no secrets and no preview; a branch of this repository runs its own stack code with the token, so push access to this repository is access to the token.
- **Headers:** each build writes its own `_headers` (`apps/site/src/lib/headers.ts`): the security headers Traefik's `security-headers` middleware sets on the API's route, and `Speculation-Rules` on every path of both builds (the rules file `speculationrules.json` is served as `application/speculationrules+json`; it prefetches same-origin pages at moderate eagerness and leaves out the room, its assets, the API, `/demo*` and files). The beta build adds `X-Robots-Tag: noindex` on every path; both builds send `Cache-Control: public, max-age=31536000, immutable` on `/_astro/*`, Astro's content-hashed files. `_headers` never reaches a response of Worker code; if Worker code is ever added, it sets these headers itself.
- **Rollback:** a revert on `master` deploys the previous build; rolling back the Worker's version in the Cloudflare dashboard is quicker. Removing the `/*` route hands the whole host back to `fpp-api`.
- **Cutover:** the production Worker already exists, deployed on every push to `master`. The switch is the repository variable `SITE_APEX_ROUTES`; with it `on`, stage `apex` creates the three routes with no Worker (`bypassPatterns('free-planning-poker.com')`) and the `/*` route depending on them, and IndexNow starts to submit. The zone first needs the settings `docs/v9/evidence/edge-routing.md` lists; DNS and the tunnel are the `vps` repo's.
  - Switch: `gh variable set SITE_APEX_ROUTES --body on --repo jkrumm/free-planning-poker && gh workflow run deploy-site.yml --repo jkrumm/free-planning-poker`
  - Reverse: `gh variable delete SITE_APEX_ROUTES --repo jkrumm/free-planning-poker && gh workflow run deploy-site.yml --repo jkrumm/free-planning-poker`. The deploy deletes the four routes, `/*` first. Quicker when it is urgent: delete the `free-planning-poker.com/*` route in the dashboard, then run the reverse, or the next push puts it back.

## Verify and monitor

`make parity` is the whole-site check (every v1 URL, the room paths, `noindex`, the crawl files, the Umami funnel; `docs/v9/evidence/site-parity.md`). With `PARITY_BASE=https://free-planning-poker.com` it also refuses a site search engines may not read: every sitemap address answers 200 with no `noindex` in header or meta, names itself as canonical and closes its hreflang set with `x-default`, and `www` answers 301 to the bare domain (a 308 fails). `make verify` probes production, which is v1 until the cutover, and the beta host. `make verify-production` asks v1 only (its server, analytics and web for any 200), so it proves nothing about v9. `make verify-v9 ORIGIN=<origin>` is the v9 proof: `/api/health` answers 200; `/api/version` names a v9 build by its commit; `/room/x` answers with `X-Robots-Tag: noindex` on every host; the site's pages (`NEXT_SITE_PATHS`) answer 200, with `noindex` exactly on the beta host; the beta host's `/arena/` (`BETA_ONLY_SITE_PATHS`) answers 200 with `noindex` too. `make verify-next` runs it on the beta host; the cutover's proof runs it on the apex (`ORIGIN=https://free-planning-poker.com`). `project.yaml` lists the beta host as the deploy target `next`. Uptime Kuma monitors `FPP - Server - HTTP` and `FPP - Analytics - HTTP`. Probe URLs live in the root `Makefile` (`SERVER_URL`, `ANALYTICS_URL`, `WEB_URL`, `NEXT_ORIGIN`).

`make umami-reports` creates or updates Umami's funnels, goals and board by name from `scripts/umami-reports.ts`. That file is the source of truth: the next run overwrites edits made in Umami, and nothing is deleted. The key comes from the environment or the env template named by `UMAMI_ENV_TPL`; with neither, it lists what it would create and exits 0.
