# Site parity: stage 3's exit

Row `v9-site-parity`. `make parity` asks a host for what the cutover must keep (docs/v9/PLAN.md, Stage 3; docs/v9/UX.md, The marketing site). Run on 2026-12-08 from the Mac mini against the beta host, at `ccbf523`.

## The command

```
secrets-run run --env-file=<file> -- make parity
```

`<file>` is not in the repository. It sets `UMAMI_URL` and `UMAMI_API_KEY` to the 1Password references of the fields `URL` and `API_KEY` of the item `umami` in the vault `common`. Agents are denied `secrets-run` in this repository (`.claude/settings.json`), so this run is the owner's.

| Variable | Default | |
|-|-|-|
| `PARITY_BASE` | `https://next.free-planning-poker.com` | the host that is asked; at the cutover, `https://free-planning-poker.com` |
| `FUNNEL` | `1` | `0` leaves the browser session and Umami out |

The list of v1 URLs is `e2e/parity/urls.json`, built by `bun e2e/parity/urls.ts` from v1's sitemap and pages on `origin/v1`. `/analytics` is on it although v1's sitemap omits it.

## The run

Without the Umami credential: every address passes and the browser sends every step of the funnel to `/api/u`; the command exits non-zero because Umami was not read.

```
$ make parity
parity: https://next.free-planning-poker.com
ok    /
ok    /analytics
ok    /contact
ok    /guide
ok    /imprint
ok    /roadmap
ok    /room/658243
ok    /robots.txt
ok    /sitemap-index.xml
ok    /sitemap-0.xml
ok    /llms.txt
probe: 11 of 11 addresses pass
funnel: the browser sent every step (page view /, landing_cta, room_created, room_joined, invite_copied, vote_cast, round_revealed)
Error: Umami was not read: UMAMI_URL and UMAMI_API_KEY are unset
make: *** [parity] Error 1
```

**The funnel's counts in Umami are not recorded yet.** The read (`e2e/parity/umami.ts`) is tested against a fake and was compared with the routes of Umami 3.5.1 (`sessions`, `sessions/<id>/activity`); it has not run against the instance. Paste the lines after `funnel: what Umami stored for this session` here after the owner's run.

## It fails on a missing page

The beta build with `roadmap.html` withheld, served from the mini, room addresses answered by the beta host:

```
$ make parity FUNNEL=0 PARITY_BASE=http://127.0.0.1:<port>
FAIL  /roadmap: answered 404, not 200
probe: 10 of 11 addresses pass
make: *** [parity] Error 1
```

## What this run found

The site on the beta host carried no Umami tag: `deploy-next.yml` set the website id for the room, `deploy-site.yml` set none for the site, so the funnel could only start in the room. The site deploy builds the beta target with the tag since pull request 531.
