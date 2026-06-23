#!/usr/bin/env bash
#
# network-down.sh — tear down the Degree Attestation network and remove generated
# crypto material, channel artifacts, and chaincode containers/volumes.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NETWORK_DIR="$(cd "${SCRIPT_DIR}/../network" && pwd)"
cd "${NETWORK_DIR}"

echo "==> Stopping containers and removing volumes"
docker compose -f docker-compose.yaml down --volumes --remove-orphans || true
docker compose -f docker-compose-ca.yaml down --volumes --remove-orphans || true

echo "==> Removing chaincode containers and images"
docker ps -aq --filter "name=dev-peer" | xargs -r docker rm -f || true
docker images -q "dev-peer*" | xargs -r docker rmi -f || true

echo "==> Removing generated artifacts"
rm -rf organizations channel-artifacts
rm -f degree-attestation.tar.gz

echo "==> Network torn down."
