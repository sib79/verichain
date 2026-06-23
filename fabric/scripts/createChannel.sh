#!/usr/bin/env bash
#
# createChannel.sh — join all 3 orderers to the channel (channel participation API)
# and join all 4 peers. Anchor peers are carried in the genesis block (configtx.yaml).
#
# Run after network-up.sh. Requires osnadmin + peer (Fabric 2.5) on PATH.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NETWORK_DIR="$(cd "${SCRIPT_DIR}/../network" && pwd)"
CHANNEL_NAME="${CHANNEL_NAME:-degree-channel}"

cd "${NETWORK_DIR}"
export FABRIC_CFG_PATH="${NETWORK_DIR}"
# shellcheck source=/dev/null
source "${SCRIPT_DIR}/envVar.sh"

BLOCK="./channel-artifacts/${CHANNEL_NAME}.block"
[ -f "${BLOCK}" ] || { echo "Genesis block ${BLOCK} not found. Run network-up.sh first."; exit 1; }

joinOrderer() {
  local ADMIN_PORT=$1
  echo "==> Joining orderer on admin port ${ADMIN_PORT} to ${CHANNEL_NAME}"
  osnadmin channel join \
    --channelID "${CHANNEL_NAME}" \
    --config-block "${BLOCK}" \
    -o "localhost:${ADMIN_PORT}" \
    --ca-file "${ORDERER_CA}" \
    --client-cert "${ORDERER_ADMIN_TLS_SIGN_CERT}" \
    --client-key "${ORDERER_ADMIN_TLS_PRIVATE_KEY}"
}

joinOrderer 7053
joinOrderer 8053
joinOrderer 9053

sleep 3
echo "==> Listing channels on orderer0"
osnadmin channel list -o localhost:7053 \
  --ca-file "${ORDERER_CA}" \
  --client-cert "${ORDERER_ADMIN_TLS_SIGN_CERT}" \
  --client-key "${ORDERER_ADMIN_TLS_PRIVATE_KEY}"

joinPeer() {
  local ORG=$1
  setGlobals "$ORG"
  echo "==> Joining peer0.${ORG} to ${CHANNEL_NAME}"
  peer channel join -b "${BLOCK}"
  verifyResult $? "peer0.${ORG} failed to join channel"
}

for ORG in univ1 univ2 emp1 emp2; do
  joinPeer "$ORG"
  sleep 2
done

echo "==> Channel ${CHANNEL_NAME} created and all peers joined."
