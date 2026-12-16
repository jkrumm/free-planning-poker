#!/usr/bin/env bash
# Points the runner's Docker daemon at Google's pull-through cache of Docker Hub (mirror.gcr.io), so a job's image pulls
# (the postgres image of deploy/compose.yml, buildx's own buildkit image) do not start with an anonymous token request to
# auth.docker.io, which timed out on hosted runners (JK-6974). The daemon asks the mirror first and only falls back to
# Docker Hub when the mirror cannot answer. BuildKit's docker-container driver has its own config: see the
# buildkitd-config-inline of the `image` job in ci.yml. Run before any pull, as the first step after checkout.
set -euo pipefail

config=/etc/docker/daemon.json
current=$([ -s "$config" ] && cat "$config" || echo '{}')
jq --argjson mirrors '["https://mirror.gcr.io"]' '. + {"registry-mirrors": $mirrors}' <<<"$current" | sudo tee "$config" >/dev/null
sudo systemctl restart docker
docker info --format '{{json .RegistryConfig.Mirrors}}'

# The mirror setting only fronts a pull: when Docker Hub refuses the runner (toomanyrequests, Issue 7779) the daemon's fallback
# still fails the compose start. So the official Docker Hub images of deploy/compose.yml are pulled from the mirror by name
# and tagged as compose names them; `docker compose up` finds them local and pulls nothing. A mirror miss leaves the usual pull.
# `docker compose pull` asks the registry about an image even when it is local: selfhost.yml's update step, the one place that
# runs it, names the mirror in a compose override.
for image in $(sed -nE 's/^[[:space:]]+image:[[:space:]]+([a-z0-9._-]+:[A-Za-z0-9._-]+)[[:space:]]*$/\1/p' deploy/compose.yml); do
  docker pull "mirror.gcr.io/library/$image" && docker tag "mirror.gcr.io/library/$image" "$image" || echo "mirror miss: $image"
done
