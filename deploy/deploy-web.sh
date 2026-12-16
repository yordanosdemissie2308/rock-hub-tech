#!/usr/bin/env bash
set -Eeuo pipefail

DEPLOY_SHA="${1:?Missing commit SHA}"
DEPLOY_ROOT="/home/rhtsadmin/rock-hub-deployment"
RELEASE_ROOT="/home/rhtsadmin/rock-hub-releases"
RELEASE="$RELEASE_ROOT/$DEPLOY_SHA"
COMPOSE="$DEPLOY_ROOT/compose.production.yml"
OVERRIDE="/tmp/rockhub-web-${DEPLOY_SHA}.yml"
IMAGE="rockhub-production-web:latest"
ROLLBACK="rockhub-production-web:rollback-${DEPLOY_SHA}"

mkdir -p "$RELEASE_ROOT"

if [ ! -d "$RELEASE/.git" ]; then
  mkdir -p "$RELEASE"
  git -C "$RELEASE" init
  git -C "$RELEASE" remote add origin https://github.com/yordanosdemissie2308/rock-hub-tech.git
  git -C "$RELEASE" fetch --depth 1 origin "$DEPLOY_SHA"
  git -C "$RELEASE" checkout --detach FETCH_HEAD
fi

test -f "$RELEASE/deploy/Dockerfile.web"
test -f "$RELEASE/rock-hub-user/package.json"

cat > "$OVERRIDE" <<EOF
services:
  web:
    build:
      context: $RELEASE
      dockerfile: deploy/Dockerfile.web
EOF

docker image inspect "$IMAGE" >/dev/null
docker image tag "$IMAGE" "$ROLLBACK"

cd "$DEPLOY_ROOT"

docker compose -p rockhub-production -f "$COMPOSE" -f "$OVERRIDE" build web

docker compose -p rockhub-production -f "$COMPOSE" -f "$OVERRIDE" up -d --no-deps --force-recreate web

for attempt in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3002/blog | grep -q "The Knowledge Space"; then
    echo "Deployment successful."
    exit 0
  fi
  sleep 5
done

echo "Health check failed. Restoring previous website image."
docker image tag "$ROLLBACK" "$IMAGE"
docker compose -p rockhub-production -f "$COMPOSE" -f "$OVERRIDE" up -d --no-deps --no-build --force-recreate web
exit 1
