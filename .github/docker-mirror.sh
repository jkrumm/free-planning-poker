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
