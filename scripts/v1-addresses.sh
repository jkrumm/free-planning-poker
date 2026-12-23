#!/usr/bin/env bash
# Every v1 room address asked of a v9 origin (make v1-addresses ORIGIN=<origin>): the cutover's proof that old room links
# keep working (docs/v9/CUTOVER.md). Run from a checkout on the mini; it reaches the VPS as `ssh vps`.
#
# scripts/v1-addresses.ts is bundled here and copied to a 0700 temporary directory on the VPS, removed on every exit. There
# v1's MariaDB (read-only once frozen) yields `<number>\t<hex of name>` per room into a one-off container of the running
# fpp-api image, which asks the origin through Traefik on the host (the origin's name pinned to the host's Tailscale address),
# so no Cloudflare limit applies and no client address is counted. The names never leave the VPS; only counts are printed.
set -euo pipefail

origin=${ORIGIN:?ORIGIN=<origin> is required, e.g. make v1-addresses ORIGIN=https://next.free-planning-poker.com}
host=${origin#https://}
host=${host%%/*}
[[ "$host" =~ ^[a-z0-9.-]+$ ]] || { echo "ORIGIN must be https://<host>, got $origin"; exit 2; }

local_dir=$(mktemp -d)
remote=
cleanup() {
  rm -rf "$local_dir"
  [[ -z "$remote" ]] || ssh vps "rm -rf '$remote'" || true
}
trap cleanup EXIT

bun build scripts/v1-addresses.ts --target=bun --outfile "$local_dir/check.js" >/dev/null
remote=$(ssh vps 'mktemp -d /tmp/fpp-v1-addresses.XXXXXX')
ssh vps "cat > '$remote/check.js'" < "$local_dir/check.js"

# shellcheck disable=SC2016
ssh vps bash -s -- "$remote" "$host" <<'REMOTE'
set -euo pipefail
dir=$1
host=$2
ip=$(tailscale ip -4 | head -1)
api=$(docker ps --filter label=com.docker.compose.service=fpp-api --format '{{.Names}}' | head -1)
[[ -n "$api" ]] || { echo "no running fpp-api container"; exit 1; }
image=$(docker inspect -f '{{.Config.Image}}' "$api")
docker exec mariadb sh -c 'MYSQL_PWD="$MARIADB_ROOT_PASSWORD" exec mariadb -u root -N -B "$MARIADB_DATABASE" \
    -e "SELECT number, IFNULL(HEX(name), \"\") FROM fpp_rooms"' \
  | docker run --rm -i --user "$(id -u):$(id -g)" --add-host "$host:$ip" \
      -v "$dir/check.js:/check.js:ro" --entrypoint bun "$image" /check.js "https://$host"
REMOTE
