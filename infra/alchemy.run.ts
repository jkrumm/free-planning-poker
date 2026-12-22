// apps/site on Cloudflare Workers through Alchemy (docs/shipping.md, Site): static assets only, no Worker code.
// It deploys exactly what `make site` built and tested. Run from the repo root, by make site-deploy and
// make site-destroy; CI does both (.github/workflows/deploy-site.yml).
import * as Cloudflare from '@alchemy.run/cloudflare'
import * as Alchemy from 'alchemy'
import { adopt } from 'alchemy/AdoptPolicy'
import * as Output from 'alchemy/Output'
import * as RemovalPolicy from 'alchemy/RemovalPolicy'
import * as Effect from 'effect/Effect'
import { routePatterns, siteDeployment, ZONE } from './edge-routes.ts'

export default Alchemy.Stack(
  'fpp-site',
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* () {
    // `prod` (the beta host) and `apex` (production) are what master deploys; every other stage is a preview on
    // workers.dev, with no API behind it. SITE_APEX_ROUTES is the cutover's switch (edge-routes.ts).
    const { worker, directory, host, preview, retainRoutes } = siteDeployment(
      yield* Alchemy.Stage,
      process.env.SITE_APEX_ROUTES,
    )

    const site = yield* Cloudflare.Worker('Site', {
      name: worker,
      // The beta build's _headers set noindex on every path, previews included; the production build's do not.
      assets: {
        directory,
        // guide.html answers /guide with no redirect, index.html answers /; /guide.html redirects to /guide.
        htmlHandling: 'auto-trailing-slash',
        // An unknown path gets the site's 404.html with status 404.
        notFoundHandling: '404-page',
      },
      compatibility: { date: '2026-11-18' },
      // Outside a preview the routes are the only way in: no workers.dev address and no version URLs.
      workersDev: preview ? { enabled: true, previewsEnabled: false } : false,
    }).pipe(adopt(!preview), RemovalPolicy.retain(!preview))

    if (preview) return { url: site.url }
    if (host === null) return { url: undefined }

    const { accountId } = yield* yield* Cloudflare.CloudflareEnvironment
    const zone = yield* Cloudflare.Zone.findZoneByName({ accountId, name: ZONE }).pipe(Effect.orDie)
    if (zone === undefined) return yield* Effect.die(new Error(`no zone ${ZONE} for this token`))

    // Routes with no Worker: the most specific route wins, so these paths reach the tunnel and the API. A deploy
    // with --force also detaches a Worker somebody set on one.
    const [room, roomAssets, api, everything] = routePatterns(host)
    const bypass = (id: string, pattern: string) =>
      Cloudflare.Workers.WorkerRoute(id, { zoneId: zone.id, pattern }).pipe(
        adopt(),
        RemovalPolicy.retain(retainRoutes),
      )
    const routes = [
      yield* bypass('RoomRoute', room),
      yield* bypass('RoomAssetsRoute', roomAssets),
      yield* bypass('ApiRoute', api),
    ]

    // The Worker takes everything else. Its script name depends on the three route ids, so this route is never
    // made before they exist, and is removed before them.
    yield* Cloudflare.Workers.WorkerRoute('SiteRoute', {
      zoneId: zone.id,
      pattern: everything,
      script: Output.all(site.workerName, ...routes.map((route) => route.routeId)).pipe(
        Output.map(([workerName]) => workerName),
      ),
    }).pipe(adopt(), RemovalPolicy.retain(retainRoutes))

    return { url: `https://${host}` }
  }),
)
