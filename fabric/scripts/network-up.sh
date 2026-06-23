#!/usr/bin/env bash
#
# network-up.sh — generate crypto material and start the Degree Attestation network.
#
# Usage:
#   ./network-up.sh            # cryptogen + docker compose up (peers, orderers, couchdb)
#   ./network-up.sh -ca        # also start the Fabric CA containers
#
# Prerequisites: docker, docker compose, and Fabric 2.5 binaries (cryptogen,
# configtxgen) on your PATH. Run from anywhere; paths are resolved from the script.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NETWORK_DIR="$(cd "${SCRIPT_DIR}/../network" && pwd)"
CHANNEL_NAME="${CHANNEL_NAME:-degree-channel}"
WITH_CA="false"

[ "${1:-}" = "-ca" ] && WITH_CA="true"

cd "${NETWORK_DIR}"
export FABRIC_CFG_PATH="${NETWORK_DIR}"

echo "==> Checking required tooling"
command -v cryptogen >/dev/null   || { echo "cryptogen not found on PATH"; exit 1; }
command -v configtxgen >/dev/null || { echo "configtxgen not found on PATH"; exit 1; }
command -v docker >/dev/null      || { echo "docker not found on PATH"; exit 1; }

if [ ! -d "organizations/peerOrganizations" ]; then
  echo "==> Generating crypto material with cryptogen"
  cryptogen generate --config=./crypto-config.yaml --output=organizations
else
  echo "==> Crypto material already present, skipping cryptogen"
fi

echo "==> Generating application channel genesis block for '${CHANNEL_NAME}'"
mkdir -p channel-artifacts
configtxgen -profile DegreeChannel \
  -outputBlock "./channel-artifacts/${CHANNEL_NAME}.block" \
  -channelID "${CHANNEL_NAME}"

if [ "${WITH_CA}" = "true" ]; then
  echo "==> Starting Fabric CA servers"
  docker compose -f docker-compose-ca.yaml up -d
fi

echo "==> Starting orderers, peers, and CouchDB"
docker compose -f docker-compose.yaml up -d

echo "==> Waiting for containers to become healthy"
sleep 8
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}' | grep degree-attest || true

cat <<EOF

Network is up. Next steps:
  1. Create & join the channel:   ${SCRIPT_DIR}/createChannel.sh
  2. Deploy the chaincode:        ${SCRIPT_DIR}/deployChaincode.sh
  3. Exercise the chaincode:      ${SCRIPT_DIR}/invokeQueries.sh
EOF
