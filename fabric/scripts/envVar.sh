#!/usr/bin/env bash
#
# envVar.sh — shared environment helpers for the Degree Attestation network.
# Source this from the other scripts. Assumes you run from fabric/network with the
# Fabric 2.5 binaries (peer, configtxgen, cryptogen, osnadmin) on your PATH and the
# crypto material generated under ./organizations.

export FABRIC_CFG_PATH="${FABRIC_CFG_PATH:-${PWD}}"
export VERBOSE="${VERBOSE:-false}"

ORG_BASE="${PWD}/organizations"

# TLS CA roots
export ORDERER_CA="${ORG_BASE}/ordererOrganizations/degree-attest.com/tlsca/tlsca.degree-attest.com-cert.pem"
export ORDERER_ADMIN_TLS_SIGN_CERT="${ORG_BASE}/ordererOrganizations/degree-attest.com/orderers/orderer0.degree-attest.com/tls/server.crt"
export ORDERER_ADMIN_TLS_PRIVATE_KEY="${ORG_BASE}/ordererOrganizations/degree-attest.com/orderers/orderer0.degree-attest.com/tls/server.key"

PEER0_UNIV1_CA="${ORG_BASE}/peerOrganizations/univ1.degree-attest.com/tlsca/tlsca.univ1.degree-attest.com-cert.pem"
PEER0_UNIV2_CA="${ORG_BASE}/peerOrganizations/univ2.degree-attest.com/tlsca/tlsca.univ2.degree-attest.com-cert.pem"
PEER0_EMP1_CA="${ORG_BASE}/peerOrganizations/emp1.degree-attest.com/tlsca/tlsca.emp1.degree-attest.com-cert.pem"
PEER0_EMP2_CA="${ORG_BASE}/peerOrganizations/emp2.degree-attest.com/tlsca/tlsca.emp2.degree-attest.com-cert.pem"

# setGlobals <ORG>  where ORG is one of: univ1 univ2 emp1 emp2
setGlobals() {
  local ORG=$1
  export CORE_PEER_TLS_ENABLED=true
  case "$ORG" in
    univ1)
      export CORE_PEER_LOCALMSPID=Univ1MSP
      export CORE_PEER_TLS_ROOTCERT_FILE=$PEER0_UNIV1_CA
      export CORE_PEER_MSPCONFIGPATH=${ORG_BASE}/peerOrganizations/univ1.degree-attest.com/users/Admin@univ1.degree-attest.com/msp
      export CORE_PEER_ADDRESS=localhost:7051
      ;;
    univ2)
      export CORE_PEER_LOCALMSPID=Univ2MSP
      export CORE_PEER_TLS_ROOTCERT_FILE=$PEER0_UNIV2_CA
      export CORE_PEER_MSPCONFIGPATH=${ORG_BASE}/peerOrganizations/univ2.degree-attest.com/users/Admin@univ2.degree-attest.com/msp
      export CORE_PEER_ADDRESS=localhost:9051
      ;;
    emp1)
      export CORE_PEER_LOCALMSPID=Emp1MSP
      export CORE_PEER_TLS_ROOTCERT_FILE=$PEER0_EMP1_CA
      export CORE_PEER_MSPCONFIGPATH=${ORG_BASE}/peerOrganizations/emp1.degree-attest.com/users/Admin@emp1.degree-attest.com/msp
      export CORE_PEER_ADDRESS=localhost:11051
      ;;
    emp2)
      export CORE_PEER_LOCALMSPID=Emp2MSP
      export CORE_PEER_TLS_ROOTCERT_FILE=$PEER0_EMP2_CA
      export CORE_PEER_MSPCONFIGPATH=${ORG_BASE}/peerOrganizations/emp2.degree-attest.com/users/Admin@emp2.degree-attest.com/msp
      export CORE_PEER_ADDRESS=localhost:13051
      ;;
    *)
      echo "Unknown org: $ORG (expected univ1|univ2|emp1|emp2)" >&2
      return 1
      ;;
  esac
  if [ "$VERBOSE" = "true" ]; then
    env | grep CORE_PEER
  fi
}

# setGlobalsForUser <ORG> <USER-MSP-PATH-NAME>
# Switch CORE_PEER_MSPCONFIGPATH to a specific (non-admin) user identity, e.g. a
# registrar, verifier, or student, to demonstrate RBAC from the CLI.
setGlobalsForUser() {
  local ORG=$1
  local USERID=$2
  setGlobals "$ORG"
  case "$ORG" in
    univ1) export CORE_PEER_MSPCONFIGPATH=${ORG_BASE}/peerOrganizations/univ1.degree-attest.com/users/${USERID}/msp ;;
    univ2) export CORE_PEER_MSPCONFIGPATH=${ORG_BASE}/peerOrganizations/univ2.degree-attest.com/users/${USERID}/msp ;;
    emp1)  export CORE_PEER_MSPCONFIGPATH=${ORG_BASE}/peerOrganizations/emp1.degree-attest.com/users/${USERID}/msp ;;
    emp2)  export CORE_PEER_MSPCONFIGPATH=${ORG_BASE}/peerOrganizations/emp2.degree-attest.com/users/${USERID}/msp ;;
  esac
}

# Convenience: peer connection flags for all four peers (used in endorsement).
peerConnParams() {
  echo "--peerAddresses localhost:7051 --tlsRootCertFiles $PEER0_UNIV1_CA \
        --peerAddresses localhost:9051 --tlsRootCertFiles $PEER0_UNIV2_CA"
}

verifyResult() {
  if [ "$1" -ne 0 ]; then
    echo "ERROR: $2" >&2
    exit 1
  fi
}
