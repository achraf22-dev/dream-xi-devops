#!/bin/sh
# Lance les tests du frontend dans un conteneur, puis récupère la couverture.
# À exécuter depuis la racine du projet.
set -eu

ID="dream-xi-front-test-${BUILD_NUMBER:-local}"

cleanup() {
  docker rm -fv "$ID" >/dev/null 2>&1 || true
  docker rmi "$ID" >/dev/null 2>&1 || true
}
trap cleanup EXIT
cleanup

docker build --target test -t "$ID" frontend

status=0
docker run --name "$ID" "$ID" || status=$?

# SonarQube attend des chemins relatifs à la racine du projet
mkdir -p frontend/coverage
docker cp "$ID:/app/coverage/lcov.info" frontend/coverage/lcov.info
sed -i 's#^SF:#SF:frontend/#' frontend/coverage/lcov.info

exit "$status"
