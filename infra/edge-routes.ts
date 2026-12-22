export const ZONE = 'free-planning-poker.com'
export const BETA_HOST = `next.${ZONE}`

/**
 * The paths of a host that belong to the API's container (docs/v9/ARCHITECTURE.md, Topology). alchemy.run.ts gives each
 * a Workers route with no Worker: the most specific route wins, so these send their requests past Workers to the tunnel
 * and Traefik, while the Worker's `<host>/*` route takes everything else.
 */
export function bypassPatterns(host: string): [room: string, roomAssets: string, api: string] {
  return [`${host}/room*`, `${host}/_room/*`, `${host}/api/*`]
}

export type SiteDeployment = {
  /** the Worker's script name */
  worker: string
  /** the built site it serves, from the repo root */
  directory: string
  /** the host its routes are on; null declares no route */
  host: string | null
  /** reached on workers.dev: only a preview */
  preview: boolean
  /** whether its routes stay in Cloudflare when the stack stops declaring them */
  retainRoutes: boolean
}

/**
 * What a stage deploys. `prod` is the beta host and `apex` the production Worker; master deploys both, in that order (make
 * site-deploy). Every other stage is a preview. The apex gets routes only while the cutover's switch is exactly `on`, and
 * does not retain them: a deploy without the switch deletes them, which is the switch's reverse (docs/shipping.md, Site).
 */
export function siteDeployment(stage: string, apexRoutes: string | undefined): SiteDeployment {
  if (stage === 'prod') {
    return {
      worker: 'fpp-site-beta',
      directory: 'apps/site/dist/beta',
      host: BETA_HOST,
      preview: false,
      retainRoutes: true,
    }
  }
  if (stage === 'apex') {
    return {
      worker: 'fpp-site',
      directory: 'apps/site/dist/production',
      host: apexRoutes === 'on' ? ZONE : null,
      preview: false,
      retainRoutes: false,
    }
  }
  return {
    worker: `fpp-site-${stage}`,
    directory: 'apps/site/dist/beta',
    host: null,
    preview: true,
    retainRoutes: false,
  }
}

/** Every route a stage declares: the three with no Worker, then the Worker's `/*`. */
export function routePatterns(
  host: string,
): [room: string, roomAssets: string, api: string, site: string] {
  return [...bypassPatterns(host), `${host}/*`]
}
