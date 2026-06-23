#!/usr/bin/env bash
#
# deployChaincode.sh — Fabric 2.x lifecycle deploy of the degree-attestation chaincode:
#   package -> install (all peers) -> approveformyorg (each org) -> checkcommitreadiness
#   -> commit -> querycommitted.
#
# Endorsement policy: OR('Univ1MSP.peer','Univ2MSP.peer')
#   A university peer must endorse writes (issue/revoke). Employers are read-only and
#   use evaluateTransaction (no endorsement). Per-degree integrity is further enforced
#   by chaincode RBAC (issuer-only revoke) and may be hardened with state-based
#   endorsement. Private data uses collections_config.json.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NETWORK_DIR="$(cd "${SCRIPT_DIR}/../network" && pwd)"

cd "${NETWORK_DIR}"
export FABRIC_CFG_PATH="${NETWORK_DIR}"
# shellcheck source=/dev/null
source "${SCRIPT_DIR}/envVar.sh"

CHANNEL_NAME="${CHANNEL_NAME:-degree-channel}"
CC_NAME="${CC_NAME:-degree-attestation}"
CC_SRC_PATH="${CC_SRC_PATH:-../chaincode/degree-attestation}"
CC_VERSION="${CC_VERSION:-1.0}"
CC_SEQUENCE="${CC_SEQUENCE:-1}"
CC_LABEL="${CC_NAME}_${CC_VERSION}"
CC_PACKAGE="${CC_NAME}.tar.gz"
CC_POLICY="OR('Univ1MSP.peer','Univ2MSP.peer')"
CC_COLLECTIONS="${CC_SRC_PATH}/collections_config.json"
ORDERER_ENDPOINT="localhost:7050"

echo "==> Packaging chaincode ${CC_LABEL}"
peer lifecycle chaincode package "${CC_PACKAGE}" \
  --path "${CC_SRC_PATH}" \
  --lang node \
  --label "${CC_LABEL}"

installOnOrg() {
  local ORG=$1
  setGlobals "$ORG"
  echo "==> Installing on peer0.${ORG}"
  peer lifecycle chaincode install "${CC_PACKAGE}"
}

for ORG in univ1 univ2 emp1 emp2; do
  installOnOrg "$ORG"
done

# Discover the package ID (deterministic from the package contents).
setGlobals univ1
PACKAGE_ID="$(peer lifecycle chaincode queryinstalled --output json \
  | grep -o "${CC_LABEL}:[a-f0-9]*" | head -n1)"
echo "==> Package ID: ${PACKAGE_ID}"

approveForOrg() {
  local ORG=$1
  setGlobals "$ORG"
  echo "==> Approving for ${CORE_PEER_LOCALMSPID}"
  peer lifecycle chaincode approveformyorg \
    -o "${ORDERER_ENDPOINT}" --ordererTLSHostnameOverride orderer0.degree-attest.com \
    --tls --cafile "${ORDERER_CA}" \
    --channelID "${CHANNEL_NAME}" \
    --name "${CC_NAME}" \
    --version "${CC_VERSION}" \
    --sequence "${CC_SEQUENCE}" \
    --package-id "${PACKAGE_ID}" \
    --signature-policy "${CC_POLICY}" \
    --collections-config "${CC_COLLECTIONS}"
}

for ORG in univ1 univ2 emp1 emp2; do
  approveForOrg "$ORG"
done

echo "==> Checking commit readiness"
setGlobals univ1
peer lifecycle chaincode checkcommitreadiness \
  --channelID "${CHANNEL_NAME}" \
  --name "${CC_NAME}" \
  --version "${CC_VERSION}" \
  --sequence "${CC_SEQUENCE}" \
  --signature-policy "${CC_POLICY}" \
  --collections-config "${CC_COLLECTIONS}" \
  --output json

echo "==> Committing chaincode definition"
peer lifecycle chaincode commit \
  -o "${ORDERER_ENDPOINT}" --ordererTLSHostnameOverride orderer0.degree-attest.com \
  --tls --cafile "${ORDERER_CA}" \
  --channelID "${CHANNEL_NAME}" \
  --name "${CC_NAME}" \
  --version "${CC_VERSION}" \
  --sequence "${CC_SEQUENCE}" \
  --signature-policy "${CC_POLICY}" \
  --collections-config "${CC_COLLECTIONS}" \
  --peerAddresses localhost:7051  --tlsRootCertFiles "${PEER0_UNIV1_CA}" \
  --peerAddresses localhost:9051  --tlsRootCertFiles "${PEER0_UNIV2_CA}" \
  --peerAddresses localhost:11051 --tlsRootCertFiles "${PEER0_EMP1_CA}" \
  --peerAddresses localhost:13051 --tlsRootCertFiles "${PEER0_EMP2_CA}"

echo "==> Querying committed definition"
peer lifecycle chaincode querycommitted \
  --channelID "${CHANNEL_NAME}" --name "${CC_NAME}" --output json

echo "==> Chaincode ${CC_NAME} v${CC_VERSION} (seq ${CC_SEQUENCE}) deployed."
