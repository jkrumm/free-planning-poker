// apps/site on Cloudflare Workers through Alchemy (docs/shipping.md, Site): static assets only, no Worker code.
// It deploys exactly what `make site` built and tested. Run from the repo root, by make site-deploy and
// make site-destroy; CI does both (.github/workflows/deploy-site.yml).
import * as Cloudflare from '@alchemy.run/cloudflare'
import * as Alchemy from 'alchemy'
import { adopt } from 'alchemy/AdoptPolicy'
import * as Output from 'alchemy/Output'
import * as RemovalPolicy from 'alchemy/RemovalPolicy'
import * as Effect from 'effect/Effect'
import { bypassPatterns } from '../apps/site/src/lib/edge-routes.ts'
import { siteOrigin } from '../apps/site/src/lib/site.ts'

// The beta host until the cutover, which adds the production Worker on the apex.
const HOST = 'next.free-planning-poker.com'

export default Alchemy.Stack(
  'fpp-site',
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* () {
    const stage = yield* Alchemy.Stage
    // `prod` is what master deploys and the only stage with routes. Every other stage is a preview on workers.dev,
    // with no API behind it.
    const prod = stage === 'prod'

    const site = yield* Cloudflare.Worker('Site', {
      name: prod ? 'fpp-site-beta' : `fpp-site-${stage}`,
      // The beta build: its _headers set noindex on every path, previews included.
      assets: {
        directory: 'apps/site/dist/beta',
        // guide.html answers /guide with no redirect, index.html answers /; /guide.html redirects to /guide.
        htmlHandling: 'auto-trailing-slash',
        // An unknown path gets the site's 404.html with status 404.
        notFoundHandling: '404-page',
      },
      compatibility: { date: '2026-11-18' },
      // On the beta host the routes are the only way in: no workers.dev address and no version URLs.
      workersDev: prod ? false : { enabled: true, previewsEnabled: false },
    }).pipe(adopt(prod), RemovalPolicy.retain(prod))

    if (!prod) return { url: site.url }

    const zoneName = new URL(siteOrigin).hostname
    const { accountId } = yield* yield* Cloudflare.CloudflareEnvironment
    const zone = yield* Cloudflare.Zone.findZoneByName({ accountId, name: zoneName }).pipe(
      Effect.orDie,
    )
    if (zone === undefined)
      return yield* Effect.die(new Error(`no zone ${zoneName} for this token`))

    // Routes with no Worker: the most specific route wins, so these paths reach the tunnel and the API. A deploy
    // with --force also detaches a Worker somebody set on one.
    const [room, roomAssets, api] = bypassPatterns(HOST)
    const bypass = (id: string, pattern: string) =>
      Cloudflare.Workers.WorkerRoute(id, { zoneId: zone.id, pattern }).pipe(
        adopt(),
        RemovalPolicy.retain(),
      )
    const routes = [
      yield* bypass('RoomRoute', room),
      yield* bypass('RoomAssetsRoute', roomAssets),
      yield* bypass('ApiRoute', api),
    ]

    // The Worker takes everything else. Its script name depends on the three route ids, so this route is never
    // made before they exist.
    yield* Cloudflare.Workers.WorkerRoute('SiteRoute', {
      zoneId: zone.id,
      pattern: `${HOST}/*`,
      script: Output.all(site.workerName, ...routes.map((route) => route.routeId)).pipe(
        Output.map(([workerName]) => workerName),
      ),
    }).pipe(adopt(), RemovalPolicy.retain())

    return { url: `https://${HOST}` }
  }),
)
