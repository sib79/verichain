#!/usr/bin/env bash
#
# registerEnroll.sh — Fabric CA identity management (production-style alternative to
# cryptogen). Demonstrates the full enroll/register flow with role attributes that
# the chaincode reads via the Client Identity (cid) library:
#
#   degree.role=registrar  -> may issue/revoke   (Univ1/Univ2)
#   degree.role=student    -> may read own degrees (Univ1/Univ2 clients)
#   degree.role=verifier   -> may verify/query    (Emp1/Emp2)
#   degree.role=admin      -> governance + revoke
#
# Requires fabric-ca-client (Fabric CA 1.5) on PATH and the CA servers running
# (docker compose -f docker-compose-ca.yaml up -d). Three concrete students are
# created: student-alice & student-bob (Univ1), student-carol (Univ2).

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NETWORK_DIR="$(cd "${SCRIPT_DIR}/../network" && pwd)"
ORG_BASE="${NETWORK_DIR}/organizations"
cd "${NETWORK_DIR}"

# enrollPeerOrg <org> <ca-port> <domain> <mspid>
enrollPeerOrg() {
  local ORG=$1 PORT=$2 DOMAIN=$3 MSPID=$4
  local PKI="${ORG_BASE}/peerOrganizations/${DOMAIN}"
  local CA_TLS="${ORG_BASE}/fabric-ca/${ORG}/ca-cert.pem"
  mkdir -p "${PKI}"

  echo "############ Org ${ORG} (${MSPID}) ############"
  export FABRIC_CA_CLIENT_HOME="${PKI}"

  # 1) Enroll the CA bootstrap admin
  fabric-ca-client enroll -u "https://admin:adminpw@localhost:${PORT}" --caname "ca-${ORG}" \
    --tls.certfiles "${CA_TLS}"

  # 2) NodeOU config so issued certs carry admin/peer/client OUs
  cat > "${PKI}/msp/config.yaml" <<EOF
NodeOUs:
  Enable: true
  ClientOUIdentifier: { Certificate: cacerts/localhost-${PORT}-ca-${ORG}.pem, OrganizationalUnitIdentifier: client }
  PeerOUIdentifier:   { Certificate: cacerts/localhost-${PORT}-ca-${ORG}.pem, OrganizationalUnitIdentifier: peer }
  AdminOUIdentifier:  { Certificate: cacerts/localhost-${PORT}-ca-${ORG}.pem, OrganizationalUnitIdentifier: admin }
  OrdererOUIdentifier:{ Certificate: cacerts/localhost-${PORT}-ca-${ORG}.pem, OrganizationalUnitIdentifier: orderer }
EOF

  # 3) Register the peer, an org admin, and a registrar (issuer role)
  fabric-ca-client register --caname "ca-${ORG}" --id.name "peer0-${ORG}" --id.secret peerpw --id.type peer \
    --tls.certfiles "${CA_TLS}"
  fabric-ca-client register --caname "ca-${ORG}" --id.name "${ORG}admin" --id.secret adminpw --id.type admin \
    --id.attrs 'degree.role=admin:ecert' --tls.certfiles "${CA_TLS}"
  fabric-ca-client register --caname "ca-${ORG}" --id.name "registrar-${ORG}" --id.secret registrarpw --id.type client \
    --id.attrs 'degree.role=registrar:ecert' --tls.certfiles "${CA_TLS}"

  # 4) Enroll the peer's MSP + TLS
  fabric-ca-client enroll -u "https://peer0-${ORG}:peerpw@localhost:${PORT}" --caname "ca-${ORG}" \
    -M "${PKI}/peers/peer0.${DOMAIN}/msp" --csr.hosts "peer0.${DOMAIN}" --tls.certfiles "${CA_TLS}"
  cp "${PKI}/msp/config.yaml" "${PKI}/peers/peer0.${DOMAIN}/msp/config.yaml"
  fabric-ca-client enroll -u "https://peer0-${ORG}:peerpw@localhost:${PORT}" --caname "ca-${ORG}" \
    -M "${PKI}/peers/peer0.${DOMAIN}/tls" --enrollment.profile tls \
    --csr.hosts "peer0.${DOMAIN}" --csr.hosts localhost --tls.certfiles "${CA_TLS}"

  # 5) Enroll the org admin and registrar user identities
  fabric-ca-client enroll -u "https://${ORG}admin:adminpw@localhost:${PORT}" --caname "ca-${ORG}" \
    -M "${PKI}/users/Admin@${DOMAIN}/msp" --tls.certfiles "${CA_TLS}"
  fabric-ca-client enroll -u "https://registrar-${ORG}:registrarpw@localhost:${PORT}" --caname "ca-${ORG}" \
    -M "${PKI}/users/registrar-${ORG}@${DOMAIN}/msp" --tls.certfiles "${CA_TLS}"
}

# registerEnrollUser <org> <ca-port> <domain> <user-name> <role>
registerEnrollUser() {
  local ORG=$1 PORT=$2 DOMAIN=$3 USER=$4 ROLE=$5
  local PKI="${ORG_BASE}/peerOrganizations/${DOMAIN}"
  local CA_TLS="${ORG_BASE}/fabric-ca/${ORG}/ca-cert.pem"
  export FABRIC_CA_CLIENT_HOME="${PKI}"

  echo ">> Registering ${USER} (role=${ROLE}) in ${ORG}"
  fabric-ca-client register --caname "ca-${ORG}" --id.name "${USER}" --id.secret "${USER}pw" --id.type client \
    --id.attrs "degree.role=${ROLE}:ecert" --tls.certfiles "${CA_TLS}"
  fabric-ca-client enroll -u "https://${USER}:${USER}pw@localhost:${PORT}" --caname "ca-${ORG}" \
    -M "${PKI}/users/${USER}@${DOMAIN}/msp" --tls.certfiles "${CA_TLS}"
  cp "${PKI}/msp/config.yaml" "${PKI}/users/${USER}@${DOMAIN}/msp/config.yaml"
}

# Universities (issuers)
enrollPeerOrg univ1 7054 univ1.degree-attest.com Univ1MSP
enrollPeerOrg univ2 8054 univ2.degree-attest.com Univ2MSP
# Employers (verifiers)
enrollPeerOrg emp1 9054 emp1.degree-attest.com Emp1MSP
enrollPeerOrg emp2 10054 emp2.degree-attest.com Emp2MSP

# Three concrete students (clients of their issuing university)
registerEnrollUser univ1 7054 univ1.degree-attest.com student-alice student
registerEnrollUser univ1 7054 univ1.degree-attest.com student-bob   student
registerEnrollUser univ2 8054 univ2.degree-attest.com student-carol student

# Employer verifier staff
registerEnrollUser emp1 9054  emp1.degree-attest.com verifier-emp1 verifier
registerEnrollUser emp2 10054 emp2.degree-attest.com verifier-emp2 verifier

echo "==> Fabric CA registration/enrollment complete."
