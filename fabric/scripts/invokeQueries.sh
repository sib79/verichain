#!/usr/bin/env bash
#
# invokeQueries.sh — end-to-end smoke test of the degree-attestation chaincode:
#   1. issueDegree  (Univ1 registrar)          -> success
#   2. verifyDegree (Emp1 verifier, read-only)  -> VERIFIED
#   3. getDegreeHistory                         -> provenance
#   4. revokeDegree (Univ1 registrar)           -> REVOKED
#   5. issueDegree  (Emp1 verifier)             -> ACCESS DENIED (expected failure)
#
# Run after deployChaincode.sh.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NETWORK_DIR="$(cd "${SCRIPT_DIR}/../network" && pwd)"
cd "${NETWORK_DIR}"
export FABRIC_CFG_PATH="${NETWORK_DIR}"
# shellcheck source=/dev/null
source "${SCRIPT_DIR}/envVar.sh"

CHANNEL_NAME="${CHANNEL_NAME:-degree-channel}"
CC_NAME="${CC_NAME:-degree-attestation}"
ORDERER_ENDPOINT="localhost:7050"

DEGREE_ID="DEG-UNIV1-2026-0001"
STUDENT_ID="student-alice"
# Canonical (non-PII) credential JSON the university computed off-chain.
CANON='{"degreeId":"DEG-UNIV1-2026-0001","field":"Computer Science","level":"BSc","conferredOn":"2026-05-30","studentId":"student-alice"}'
DEGREE_HASH="$(printf '%s' "${CANON}" | sha256sum | awk '{print $1}')"
COMMITMENT="cmt-$(printf '%s' "${CANON}salt-001" | sha256sum | awk '{print $1}')"
METADATA='{"field":"Computer Science","level":"BSc","conferredOn":"2026-05-30"}'

echo "Using degreeHash=${DEGREE_HASH}"

echo
echo "================ 1. issueDegree (Univ1 registrar) ================"
setGlobalsForUser univ1 "registrar-univ1@univ1.degree-attest.com"
peer chaincode invoke \
  -o "${ORDERER_ENDPOINT}" --ordererTLSHostnameOverride orderer0.degree-attest.com \
  --tls --cafile "${ORDERER_CA}" \
  -C "${CHANNEL_NAME}" -n "${CC_NAME}" \
  --peerAddresses localhost:7051 --tlsRootCertFiles "${PEER0_UNIV1_CA}" \
  -c "{\"function\":\"DegreeContract:issueDegree\",\"Args\":[\"${DEGREE_ID}\",\"${STUDENT_ID}\",\"${DEGREE_HASH}\",\"${COMMITMENT}\",\"${METADATA}\"]}"
sleep 3

echo
echo "================ 2. verifyDegree (Emp1 verifier) ================"
setGlobalsForUser emp1 "verifier-emp1@emp1.degree-attest.com"
peer chaincode query \
  -C "${CHANNEL_NAME}" -n "${CC_NAME}" \
  -c "{\"function\":\"DegreeContract:verifyDegree\",\"Args\":[\"${DEGREE_ID}\",\"${DEGREE_HASH}\"]}"

echo
echo "================ 3. getDegreeHistory (Emp1) ================"
peer chaincode query \
  -C "${CHANNEL_NAME}" -n "${CC_NAME}" \
  -c "{\"function\":\"DegreeContract:getDegreeHistory\",\"Args\":[\"${DEGREE_ID}\"]}"

echo
echo "================ 4. revokeDegree (Univ1 registrar) ================"
setGlobalsForUser univ1 "registrar-univ1@univ1.degree-attest.com"
peer chaincode invoke \
  -o "${ORDERER_ENDPOINT}" --ordererTLSHostnameOverride orderer0.degree-attest.com \
  --tls --cafile "${ORDERER_CA}" \
  -C "${CHANNEL_NAME}" -n "${CC_NAME}" \
  --peerAddresses localhost:7051 --tlsRootCertFiles "${PEER0_UNIV1_CA}" \
  -c "{\"function\":\"DegreeContract:revokeDegree\",\"Args\":[\"${DEGREE_ID}\",\"Issued in error - duplicate record\"]}"
sleep 3

echo
echo "================ 4b. verifyDegree after revoke -> REVOKED ================"
setGlobalsForUser emp1 "verifier-emp1@emp1.degree-attest.com"
peer chaincode query \
  -C "${CHANNEL_NAME}" -n "${CC_NAME}" \
  -c "{\"function\":\"DegreeContract:verifyDegree\",\"Args\":[\"${DEGREE_ID}\",\"${DEGREE_HASH}\"]}"

echo
echo "================ 5. issueDegree as Emp1 verifier -> EXPECT ACCESS DENIED ================"
setGlobalsForUser emp1 "verifier-emp1@emp1.degree-attest.com"
if peer chaincode invoke \
  -o "${ORDERER_ENDPOINT}" --ordererTLSHostnameOverride orderer0.degree-attest.com \
  --tls --cafile "${ORDERER_CA}" \
  -C "${CHANNEL_NAME}" -n "${CC_NAME}" \
  --peerAddresses localhost:11051 --tlsRootCertFiles "${PEER0_EMP1_CA}" \
  -c "{\"function\":\"DegreeContract:issueDegree\",\"Args\":[\"DEG-EMP1-HACK\",\"student-x\",\"${DEGREE_HASH}\",\"c\",\"{}\"]}"; then
  echo "UNEXPECTED: employer issuance succeeded (RBAC failure!)" >&2
  exit 1
else
  echo "EXPECTED: employer issuance was rejected by chaincode RBAC."
fi

echo
echo "==> Smoke test complete."
