#!/bin/sh
# Lance tous les tests du backend avec un MySQL temporaire, puis récupère la couverture.
# À exécuter depuis la racine du projet.
set -eu

ID="dream-xi-test-${BUILD_NUMBER:-local}"
DB_PASSWORD=$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')
export DB_PASSWORD

cleanup() {
  docker rm -fv "$ID" "$ID-db" >/dev/null 2>&1 || true
  docker network rm "$ID" >/dev/null 2>&1 || true
  docker rmi "$ID" >/dev/null 2>&1 || true
}
trap cleanup EXIT
cleanup

docker network create "$ID" >/dev/null
# Base jetable : on désactive les écritures de sécurité sur disque pour démarrer plus vite
docker run -d --name "$ID-db" --network "$ID" --memory 600m \
  -e MYSQL_ROOT_PASSWORD="$DB_PASSWORD" \
  -e MYSQL_DATABASE=dreamxi \
  -e MYSQL_USER=dreamxi \
  -e MYSQL_PASSWORD="$DB_PASSWORD" \
  mysql:8.4 --performance-schema=OFF --innodb-buffer-pool-size=64M \
  --skip-log-bin --innodb-doublewrite=OFF --innodb-flush-method=nosync \
  --innodb-flush-log-at-trx-commit=0 >/dev/null

docker build --target test -t "$ID" backend

# Sur une machine chargée, MySQL peut mettre plus d'une minute à être prêt
attempts=0
until docker exec -e MYSQL_PWD="$DB_PASSWORD" "$ID-db" \
  mysqladmin ping -h 127.0.0.1 -u dreamxi --silent >/dev/null 2>&1; do
  attempts=$((attempts + 1))
  if [ "$attempts" -ge 120 ]; then
    echo "MySQL n'est pas prêt, derniers journaux :"
    docker logs --tail 30 "$ID-db"
    exit 1
  fi
  sleep 2
done
echo "MySQL est prêt"

status=0
docker run --name "$ID" --network "$ID" \
  -e DB_HOST="$ID-db" -e DB_USER=dreamxi -e DB_NAME=dreamxi -e DB_PASSWORD \
  "$ID" || status=$?

# SonarQube attend des chemins relatifs à la racine du projet
mkdir -p backend/coverage
docker cp "$ID:/app/coverage/lcov.info" backend/coverage/lcov.info
sed -i 's#^SF:#SF:backend/#' backend/coverage/lcov.info

exit "$status"
