/**
 * The paths of a host that belong to the API's container (docs/v9/ARCHITECTURE.md, Topology). infra/alchemy.run.ts gives
 * each a Workers route with no Worker: the most specific route wins, so these send their requests past Workers to the
 * tunnel and Traefik, while the Worker's `<host>/*` route takes everything else.
 */
export function bypassPatterns(host: string): [room: string, roomAssets: string, api: string] {
  return [`${host}/room*`, `${host}/_room/*`, `${host}/api/*`]
}
