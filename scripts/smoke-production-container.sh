#!/usr/bin/env sh

set -eu

image_name='karamel-games:smoke-test'
container_name='karamel-games-smoke-test'
base_url='http://127.0.0.1:18080'

cleanup() {
  docker rm --force "$container_name" >/dev/null 2>&1 || true
}

trap cleanup EXIT INT TERM
cleanup

docker build --tag "$image_name" .
docker run --detach \
  --name "$container_name" \
  --env SITE_ADDRESS=http://localhost \
  --env WWW_SITE_ADDRESS=http://www.localhost \
  --publish 127.0.0.1:18080:80 \
  "$image_name" >/dev/null

attempt=1
until curl --fail --silent --header 'Host: localhost' "$base_url" >/dev/null; do
  if [ "$attempt" -ge 20 ]; then
    docker logs "$container_name"
    exit 1
  fi

  attempt=$((attempt + 1))
  sleep 1
done

curl --fail --silent --show-error --header 'Host: localhost' "$base_url" |
  grep --quiet 'karamel.games'

curl --fail --silent --show-error --header 'Host: localhost' \
  "$base_url/the-password-game" | grep --quiet 'karamel.games'

curl --fail --silent --show-error --header 'Host: 127.0.0.1' \
  "$base_url/healthz" | grep --quiet '^ok$'

curl --fail --silent --show-error --header 'Host: localhost' \
  "$base_url/healthz" | grep --quiet '^ok$'

curl --silent --show-error --head --header 'Host: localhost' "$base_url" |
  grep --ignore-case --quiet '^X-Content-Type-Options: nosniff'

curl --silent --show-error --head --header 'Host: localhost' \
  "$base_url/the-password-game" |
  grep --ignore-case --quiet '^Cache-Control: public, max-age=0, must-revalidate'

asset_path=$(
  curl --fail --silent --show-error --header 'Host: localhost' "$base_url" |
    sed -n 's/.*src="\([^"]*\.js\)".*/\1/p'
)
curl --silent --show-error --head --header 'Host: localhost' \
  "$base_url$asset_path" |
  grep --ignore-case --quiet '^Cache-Control: public, max-age=31536000, immutable'

curl --silent --show-error --head --header 'Host: www.localhost' \
  "$base_url/the-password-game" |
  grep --ignore-case --quiet '^Location: https://karamel.games/the-password-game'
