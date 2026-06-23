# Degree Attestation System — Hyperledger Fabric Network & Chaincode

> A production-style, permissioned **Hyperledger Fabric** network for issuing, verifying, and
> revoking academic degrees. Two universities issue tamper-evident degree records (cryptographic
> commitments + minimal non-PII metadata on-chain), two employers verify them in seconds, and
> students hold client identities to share/inspect their own credentials. All personally
> identifiable information (PII) stays **off-chain**; the ledger stores only hashes, commitments,
> status, and provenance.

**Version assumption:** Hyperledger **Fabric 2.5 LTS**.
This uses the **Fabric 2.x chaincode lifecycle** (`package → install → approveformyorg → commit`),
the **channel participation API** (`osnadmin`, no system channel), **NodeOU**-based MSPs, the
`fabric-contract-api` programming model, and `etcdraft` ordering. Chaincode is JavaScript (Node.js 18).

---

## Table of Contents

1. [Network Topology](#1-network-topology)
2. [How Students Are Modeled](#2-how-students-are-modeled)
3. [Identity Management (Fabric CA, MSP, OUs, cid)](#3-identity-management-fabric-ca-msp-ous-cid)
4. [Channel Design](#4-channel-design)
5. [Endorsement Policies](#5-endorsement-policies)
6. [Ledger Structure](#6-ledger-structure)
7. [Chaincode Design](#7-chaincode-design)
8. [Transaction Flow](#8-transaction-flow)
9. [Block Creation Process](#9-block-creation-process)
10. [RBAC / Access-Control Model](#10-rbac--access-control-model)
11. [Example CLI Invocations](#11-example-cli-invocations)
12. [Enterprise Deployment Best Practices](#12-enterprise-deployment-best-practices)
13. [File Manifest & How to Run](#13-file-manifest--how-to-run)

---

## 1. Network Topology

The consortium has **five organizations**: two issuing **Universities**, two verifying **Employers**,
and one **Ordering** organization running a 3-node Raft cluster. Every org runs its own **Fabric CA**.

### 1.1 Organizations, MSPs, and Endpoints

| Org | MSP ID | Role | Peer (host:port) | Fabric CA (host:port) | CouchDB | Operations |
|---|---|---|---|---|---|---|
| University One | `Univ1MSP` | Issuer (endorse writes) | `peer0.univ1.degree-attest.com:7051` | `ca.univ1:7054` | `couchdb.univ1:5984` | `:9444` |
| University Two | `Univ2MSP` | Issuer (endorse writes) | `peer0.univ2.degree-attest.com:9051` | `ca.univ2:8054` | `couchdb.univ2:6984` | `:9445` |
| Employer One | `Emp1MSP` | Verifier (read-only) | `peer0.emp1.degree-attest.com:11051` | `ca.emp1:9054` | `couchdb.emp1:7984` | `:9446` |
| Employer Two | `Emp2MSP` | Verifier (read-only) | `peer0.emp2.degree-attest.com:13051` | `ca.emp2:10054` | `couchdb.emp2:8984` | `:9447` |
| Ordering | `OrdererMSP` | Raft consensus | `orderer0/1/2.degree-attest.com:7050/8050/9050` | `ca.orderer:11054` | — | `:9443` |

- **Channel:** `degree-channel` (all four peer orgs are members).
- **Chaincode:** `degree-attestation` (contract namespace `DegreeContract`).
- **Domain root:** `degree-attest.com`; ordering org domain is the root, peer orgs are subdomains.
- **TLS:** enabled everywhere (peer↔peer gossip, peer↔orderer, client↔peer, client↔CA).

### 1.2 Topology Diagram

```mermaid
flowchart TB
    subgraph OrdererOrg["Ordering Org — OrdererMSP (Raft)"]
        O0["orderer0 :7050"]
        O1["orderer1 :8050"]
        O2["orderer2 :9050"]
        OCA["ca.orderer :11054"]
    end

    subgraph Univ1["University One — Univ1MSP (Issuer)"]
        U1P["peer0.univ1 :7051"]
        U1DB[("CouchDB :5984")]
        U1CA["ca.univ1 :7054"]
    end

    subgraph Univ2["University Two — Univ2MSP (Issuer)"]
        U2P["peer0.univ2 :9051"]
        U2DB[("CouchDB :6984")]
        U2CA["ca.univ2 :8054"]
    end

    subgraph Emp1["Employer One — Emp1MSP (Verifier)"]
        E1P["peer0.emp1 :11051"]
        E1DB[("CouchDB :7984")]
        E1CA["ca.emp1 :9054"]
    end

    subgraph Emp2["Employer Two — Emp2MSP (Verifier)"]
        E2P["peer0.emp2 :13051"]
        E2DB[("CouchDB :8984")]
        E2CA["ca.emp2 :10054"]
    end

    CH{{"degree-channel"}}

    U1P --- CH
    U2P --- CH
    E1P --- CH
    E2P --- CH
    O0 --- CH
    O1 --- CH
    O2 --- CH
    O0 <--> O1
    O1 <--> O2
    O0 <--> O2

    U1CA --> U1P
    U2CA --> U2P
    E1CA --> E1P
    E2CA --> E2P
    OCA --> O0
    U1P --- U1DB
    U2P --- U2DB
    E1P --- E1DB
    E2P --- E2DB
```

### 1.3 Peers and Gossip

- Each org runs **one peer** (`peer0`) in this reference network; every peer is both **endorsing**
  and **committing**. In production you add a second peer per org (committing-only / failover) and
  scale endorsers horizontally.
- **Anchor peers** are declared per org in `configtx.yaml` (`peer0` of each org) and are carried in
  the channel genesis block, so cross-org **gossip** discovery works immediately after join.
- Gossip uses `CORE_PEER_GOSSIP_EXTERNALENDPOINT` for cross-org dissemination of blocks and private
  data, and leader election within an org.

### 1.4 Ordering Service (Raft)

- **etcdraft** with **3 consenter nodes** (`orderer0/1/2`), tolerating **1 node failure** (quorum = 2).
  Production guidance: 5 nodes (tolerate 2 failures), spread across fault domains/AZs.
- Block-cutting parameters (in `configtx.yaml`): `BatchTimeout: 2s`,
  `BatchSize.MaxMessageCount: 50`, `PreferredMaxBytes: 2 MB`, `AbsoluteMaxBytes: 10 MB`.
- The ordering service is created with the **channel participation API** — there is **no system
  channel**; `osnadmin channel join` bootstraps each orderer from the application genesis block.

---

## 2. How Students Are Modeled

**Decision: students are NOT Fabric organizations or peers. Each student is a `client`-type X.509
identity, enrolled by the issuing university's Fabric CA, carrying the cid attribute
`degree.role=student`.** Three concrete identities ship with the network:

| Student | Identity (enrollment id) | Issuing Org / MSP | cid attribute |
|---|---|---|---|
| Alice | `student-alice@univ1.degree-attest.com` | University One / `Univ1MSP` | `degree.role=student` |
| Bob | `student-bob@univ1.degree-attest.com` | University One / `Univ1MSP` | `degree.role=student` |
| Carol | `student-carol@univ2.degree-attest.com` | University Two / `Univ2MSP` | `degree.role=student` |

**Why clients-of-the-university rather than a separate `StudentsOrg`/peers:**

- **Right-sized membership.** A degree holder needs to *submit/read transactions*, not *endorse,
  commit, or store the ledger*. Those are peer/org responsibilities. Running peers + a CA + MSP for
  potentially millions of students would be enormous operational cost for zero consensus value.
- **Natural provenance binding.** Enrolling a student under the *issuing* university's MSP ties the
  holder identity to the issuer cryptographically. A student of University One is, by construction,
  a `Univ1MSP` client — useful for "show me my own degrees" queries scoped by identity.
- **Channel stays lean.** Channel membership = orgs that endorse/commit/govern (2 universities, 2
  employers). Adding a peerless `StudentsOrg` to the channel config would bloat policies and config
  blocks with no benefit, because such an org owns no peers to endorse anyway.
- **Least privilege via cid.** The `degree.role=student` attribute lets chaincode grant students a
  narrow capability (read **their own** degrees) while denying issue/revoke — enforced in code,
  independent of org membership.

> *Alternative considered — a dedicated `StudentsMSP` (peerless org on the channel):* viable if
> students must be a first-class governance party (e.g., vote on channel config) or be issued by a
> neutral CA rather than a university. We did **not** choose it because students here are credential
> *holders*, not governance participants, and binding them to their issuer is desirable. The design
> can migrate to `StudentsMSP` by adding the org to `configtx.yaml` and the channel without touching
> chaincode (the RBAC module keys on the `degree.role` attribute, not the MSP, for the student role).

In real deployments most students interact through the **application/gateway tier** (see the broader
`ARCHITECTURE.md`), which holds their wallet identities server-side; the Fabric CLI examples below use
the enrolled student MSP directly to demonstrate the identity model end-to-end.

---

## 3. Identity Management (Fabric CA, MSP, OUs, cid)

### 3.1 MSPs and Organizational Units (NodeOUs)

Every org enables **NodeOUs**, so an identity's **role** is encoded in its X.509 certificate OU:

| OU (`hf.Type`) | Meaning | Examples |
|---|---|---|
| `admin` | Org administrator (channel/lifecycle governance) | `Admin@univ1.degree-attest.com` |
| `peer` | A peer node identity | `peer0.univ1.degree-attest.com` |
| `client` | An application/user identity | registrars, verifiers, students |
| `orderer` | An orderer node identity | `orderer0.degree-attest.com` |

On top of NodeOUs, the **business role** is carried in a custom **cid attribute** `degree.role`
(`registrar | admin | verifier | student`), embedded in the signing cert at registration time with
the `:ecert` flag so chaincode can read it via the Client Identity library on every transaction.

```
fabric-ca-client register --id.name registrar-univ1 --id.type client \
  --id.attrs 'degree.role=registrar:ecert' ...
```

### 3.2 Enrollment / Registration Flow

```mermaid
sequenceDiagram
    autonumber
    participant ADM as Org CA Admin
    participant CA as Fabric CA (ca.univ1)
    participant REG as Registrar (client)
    participant STU as Student (client)
    participant W as Wallet / MSP dir

    Note over ADM,CA: Bootstrap
    ADM->>CA: enroll admin (admin:adminpw)
    CA-->>ADM: CA admin ecert + TLS root
    ADM->>W: write admin MSP + config.yaml (NodeOUs)

    Note over ADM,CA: Register issuer staff
    ADM->>CA: register registrar-univ1 (type=client, degree.role=registrar:ecert)
    CA-->>ADM: enrollment secret
    REG->>CA: enroll (registrar-univ1:secret)
    CA-->>REG: X.509 ecert (OU=client, attr degree.role=registrar)
    REG->>W: store signcert + key in MSP/wallet

    Note over ADM,CA: Register a student holder
    ADM->>CA: register student-alice (type=client, degree.role=student:ecert)
    STU->>CA: enroll (student-alice:secret)
    CA-->>STU: X.509 ecert (OU=client, attr degree.role=student)
    STU->>W: store identity in wallet
```

The script `scripts/registerEnroll.sh` performs exactly this for all orgs and the three students.
For fast local bring-up, `crypto-config.yaml` + `cryptogen` is also provided (no CA round-trips).

### 3.3 Identity → Role Mapping (used by chaincode)

| MSP ID | `degree.role` | Capabilities granted by chaincode |
|---|---|---|
| `Univ1MSP` / `Univ2MSP` | `registrar` | issue, revoke (own org), verify, query, history |
| `Univ1MSP` / `Univ2MSP` | `admin` | revoke (own org), verify, query, read private data |
| `Univ1MSP` / `Univ2MSP` | `student` | read **own** degrees only |
| `Emp1MSP` / `Emp2MSP` | `verifier` | verify, query, history (read-only) |

### 3.4 Wallet / Credential Handling

- Application services keep enrolled identities in a **Fabric wallet** (filesystem/HSM-backed);
  private keys never leave the secure store. The `fabric-gateway` SDK signs proposals with the wallet
  identity.
- The sample **connection profile** (`network/connection-univ1.json`) gives an SDK/gateway client the
  peer/orderer/CA endpoints and TLS roots for `Univ1MSP`.
- TLS material and enrollment (signing) material are **separate**: the TLS cert authenticates the
  network transport; the enrollment ecert authenticates the *actor* and carries the role attribute.

---

## 4. Channel Design

### 4.1 One Application Channel + a Private Data Collection

We use a **single application channel, `degree-channel`**, joined by all four peer orgs. Degree
issuance, verification, history, and revocation all happen here. A second `audit-channel` is a common
extension (mirrored in the broader platform `ARCHITECTURE.md`); for this self-contained system the
immutable history of every degree is already available via `GetHistoryForKey`, and audit events are
emitted as chaincode events.

**Do employers join the channel?** **Yes.** Employers join `degree-channel` as **read-only**
verifiers: they commit blocks (so they hold a local, independently-verifiable copy of the ledger) and
run `evaluateTransaction` queries, but they are **not** in the write/endorsement policy and chaincode
RBAC blocks them from `issueDegree`/`revokeDegree`. This gives verifiers trustless, low-latency reads
without depending on a university being online.

**Private data for sensitive fields.** Issuer-sensitive metadata (e.g., internal registrar notes,
cohort/batch identifiers) must not reach employer peers. A **Private Data Collection**
`degreePrivateDetails` (defined in `chaincode/degree-attestation/collections_config.json`) is shared
**only between the two universities**. The public world-state record carries the hash + commitment +
status; private details are disseminated peer-to-peer among issuer peers and never written to the
shared channel ledger.

### 4.2 Channel & Data Distribution Diagram

```mermaid
flowchart LR
    subgraph degree-channel
        direction TB
        WS["Public World State<br/>(degree records: hash, commitment, status, metadata)"]
        PDC["Private Data Collection<br/>degreePrivateDetails<br/>(issuer-only)"]
    end

    U1["Univ1MSP peer<br/>(endorse writes)"] -- read/write --> WS
    U2["Univ2MSP peer<br/>(endorse writes)"] -- read/write --> WS
    E1["Emp1MSP peer<br/>(read-only verify)"] -- read --> WS
    E2["Emp2MSP peer<br/>(read-only verify)"] -- read --> WS

    U1 -- read/write --> PDC
    U2 -- read/write --> PDC
    E1 -. no access .-x PDC
    E2 -. no access .-x PDC
```

| Collection / Store | Members | Read | Write | blockToLive | Rationale |
|---|---|---|---|---|---|
| Public world state | all 4 orgs | all members | universities | n/a | Shared proof of degree validity. |
| `degreePrivateDetails` | `Univ1MSP`, `Univ2MSP` | members only | members only | `0` (never purge) | Keep issuer-sensitive metadata off employer peers. |

---

## 5. Endorsement Policies

Endorsement (who must *sign* a write) is separate from access control (who is *allowed* to call).
Both are applied; defense in depth.

### 5.1 Concrete Policies

| Scope | Policy expression | Why |
|---|---|---|
| **Chaincode-level** (`degree-attestation`) | `OR('Univ1MSP.peer','Univ2MSP.peer')` | A **university peer** must endorse every write (`issueDegree`, `revokeDegree`). Employers cannot endorse, so they can never forge a write. A single issuing university's endorsement is sufficient because a university must not be able to mutate another university's degrees — that is prevented by chaincode RBAC + (optionally) state-based endorsement, not by forcing cross-university co-signing. |
| **Reads** (`verifyDegree`, `queryDegree`, `getDegreeHistory`) | none (evaluate) | Reads use `evaluateTransaction` against any single peer (typically the caller's own org peer). No ordering, no endorsement — fast, widely available verification. |
| **Private data collection** `degreePrivateDetails` | `OR('Univ1MSP.peer','Univ2MSP.peer')` | Only issuer peers endorse and store the private writes. |
| **Lifecycle** (approve/commit) | `MAJORITY Endorsement` (channel `Application/LifecycleEndorsement`) | Committing a chaincode definition needs a **majority of orgs** (≥3 of 4), so no single org can unilaterally change chaincode. |
| **Channel admin / config updates** | `MAJORITY Admins` | Governance changes require majority of org admins. |

### 5.2 Per-Degree Hardening (state-based endorsement)

Because a single university peer satisfies the chaincode policy, we additionally rely on **chaincode
RBAC** (`AccessControl.assertCanRevoke` requires `ctx.clientIdentity.getMSPID() === record.issuerMSP`).
For stronger, ledger-enforced guarantees you can set a **key-level (state-based) endorsement policy**
on each degree key at issuance so that only the issuing org's peer can endorse subsequent updates to
that specific degree:

```js
// optional, inside issueDegree after putState:
const ep = require('fabric-shim').KeyEndorsementPolicy;
const policy = new ep();
policy.addOrgs('PEER', record.issuerMSP);          // e.g. Univ1MSP
await ctx.stub.setStateValidationParameter(key, policy.getPolicy());
```

> **Note on "issuer AND a platform/admin org":** the canonical enterprise pattern is
> `AND(IssuingUniversity, PlatformOrg)` for issuance/revocation, so a neutral platform org co-signs
> every write. This 4-org topology has no separate platform org (per the requirement of *2 universities
> + 2 employers*), so we implement the equivalent guarantee with **issuer endorsement + chaincode RBAC
> + optional per-key state-based endorsement**. Adding a `PlatformMSP` later only changes the policy
> string to `AND('PlatformMSP.peer', OR('Univ1MSP.peer','Univ2MSP.peer'))` and the approve/commit set.

---

## 6. Ledger Structure

A Fabric ledger has two parts: the **blockchain** (append-only, hash-chained transaction log — the
immutable source of truth) and the **world state** (current value of each key, for fast reads).

### 6.1 World State DB: CouchDB vs LevelDB

**Recommendation: CouchDB.** This network configures CouchDB per peer.

| | LevelDB (embedded) | CouchDB (external) |
|---|---|---|
| Queries | key / key-range only | **rich JSON queries** (selectors, indexes) |
| Operational cost | none (in-process) | extra container per peer |
| Performance | fastest for pure KV | slightly slower writes, much richer reads |
| Fit here | OK for the demo | **Chosen** |

**Why CouchDB:** degree records are JSON documents and operators will want ad-hoc queries
("all active degrees from `Univ1MSP`", "degrees conferred in 2026"). CouchDB enables rich queries and
indexes without scanning. The composite-key indexes below work on **both** engines, so the chaincode
stays portable if a deployment prefers LevelDB.

### 6.2 Key Design (composite keys)

| Logical record | Composite key (`objectType` + attrs) | Purpose |
|---|---|---|
| Degree record | `degree` + [`degreeId`] | Primary world-state document |
| Student index | `student~degree` + [`studentId`, `degreeId`] | Range-query a student's degrees |
| Issuer index | `issuer~degree` + [`issuerMSP`, `degreeId`] | Range-query an issuer's degrees |

Composite keys are built with `ctx.stub.createCompositeKey(...)` and read back with
`getStateByPartialCompositeKey(...)` — see `getDegreesByStudent`.

### 6.3 A Degree Record as World-State JSON

```json
{
  "docType": "degree",
  "degreeId": "DEG-UNIV1-2026-0001",
  "studentId": "student-alice",
  "degreeHash": "9b74c9897bac770ffc029102a200c5de... (64 hex)",
  "commitment": "cmt-3a7bd3e2360a...",
  "metadata": { "field": "Computer Science", "level": "BSc", "conferredOn": "2026-05-30" },
  "issuerMSP": "Univ1MSP",
  "issuerId": "x509::/OU=client/CN=registrar-univ1::/CN=ca.univ1",
  "status": "ACTIVE",
  "issuedAt": "2026-05-30T14:02:11.000Z",
  "updatedAt": "2026-05-30T14:02:11.000Z",
  "revocation": null
}
```

After revocation, `status` becomes `"REVOKED"` and `revocation` is populated:

```json
"revocation": {
  "reason": "Issued in error - duplicate record",
  "revokedBy": "x509::/OU=client/CN=registrar-univ1...",
  "revokedByMSP": "Univ1MSP",
  "revokedAt": "2026-06-19T11:00:00.000Z"
}
```

**No PII** ever appears on-chain: no name, email, DOB, or national ID. The chaincode actively rejects
metadata keys that look like PII (`assertNoPII`). The `studentId` is an opaque holder reference, and
the `degreeHash`/`commitment` are computed off-chain over the full (PII-bearing) credential.

### 6.4 History via GetHistoryForKey

`getDegreeHistory(degreeId)` walks `ctx.stub.getHistoryForKey(key)` and returns the **complete,
ordered provenance** of a degree — every transaction that wrote the key, with `txId`, transaction
timestamp, `isDelete`, and the value at that point. This is sourced from the immutable blockchain log,
not the world state, so it cannot be altered:

```json
[
  { "txId": "b27e...", "timestamp": "2026-05-30T14:02:11.000Z", "isDelete": false,
    "value": { "status": "ACTIVE", "...": "..." } },
  { "txId": "f91c...", "timestamp": "2026-06-19T11:00:00.000Z", "isDelete": false,
    "value": { "status": "REVOKED", "revocation": { "...": "..." } } }
]
```

---

## 7. Chaincode Design

JavaScript, `fabric-contract-api`, organized for clear separation of concerns.

### 7.1 Files

```text
chaincode/degree-attestation/
├── index.js                  # registers contracts (module.exports.contracts)
├── package.json              # fabric-contract-api / fabric-shim deps, Node 18
├── collections_config.json   # private data collection definition
├── lib/
│   ├── degreeContract.js     # DegreeContract: issue / verify / query / history / revoke
│   ├── accessControl.js      # reusable RBAC module (MSP + cid role + OU)
│   └── utils.js              # deterministic tx-timestamp + validation + PII guard
└── test/
    └── degreeContract.test.js  # mocha/chai unit tests (issue/verify/revoke/access-denied)
```

`index.js` registers the contract(s); add more `Contract` classes to the `contracts` array to grow
the package (e.g., an `AuditContract`):

```js
const DegreeContract = require('./lib/degreeContract');
module.exports.DegreeContract = DegreeContract;
module.exports.contracts = [DegreeContract];
```

### 7.2 Functions

| Function | Type | Caller (RBAC) | Behavior |
|---|---|---|---|
| `issueDegree(degreeId, studentId, degreeHash, commitment, metadataJSON)` | submit | registrar/admin of a university | Validates input, rejects PII, creates `ACTIVE` record + indexes, optional private data via transient, emits `DegreeIssued`. |
| `verifyDegree(degreeId, presentedHash)` | evaluate | university or employer | Returns `{exists, hashMatch, statusActive, verdict}` where verdict ∈ `VERIFIED / REVOKED / INVALID / NOT_FOUND`. |
| `queryDegree(degreeId)` | evaluate | university or employer | Returns the full record. |
| `degreeExists(degreeId)` | evaluate | any | `"true"`/`"false"`. |
| `getDegreeHistory(degreeId)` | evaluate | university or employer | Full `GetHistoryForKey` provenance. |
| `getDegreesByStudent(studentId)` | evaluate | student (self only) or univ/employer | Degree ids via `student~degree` index. |
| `getDegreePrivateDetails(degreeId)` | evaluate | issuer orgs only | Reads `degreePrivateDetails` PDC. |
| `revokeDegree(degreeId, reason)` | submit | registrar/admin of the **issuing** university | Transitions to `REVOKED`, records audit, emits `DegreeRevoked`. |
| `whoAmI()` | evaluate | any | Returns caller MSP/role/id (RBAC debugging). |

### 7.3 Determinism

Chaincode runs on **every endorsing peer independently**; all endorsers must produce byte-identical
results or endorsement fails. Therefore the chaincode contains **no** `Date.now()`, `Math.random()`,
or external I/O. Timestamps come from the **transaction timestamp** (`ctx.stub.getTxTimestamp()`),
which is fixed in the signed proposal and identical across endorsers (`utils.txTimestampISO`).

### 7.4 Events

- `DegreeIssued` — `{ degreeId, studentId, issuerMSP, degreeHash, issuedAt }`
- `DegreeRevoked` — `{ degreeId, issuerMSP, revokedByMSP, revokedAt }`

Applications subscribe via the gateway block/chaincode-event listener to drive notifications,
projections, and downstream automation.

### 7.5 Access-Control Module

`accessControl.js` is a reusable guard imported by the contract. It resolves the caller's MSP
(`getMSPID`), role (`degree.role` cid attribute, OU fallback), and exposes assertions
(`assertCanIssue`, `assertCanRevoke`, `assertCanVerify`, `assertSelfStudent`). Centralizing RBAC keeps
the contract methods small and makes the policy auditable in one place.

```mermaid
flowchart TB
    CALL["Chaincode invocation"] --> AC{"AccessControl guard"}
    AC -->|"MSP in issuer set AND role in {registrar,admin}"| ISSUE["issueDegree / revokeDegree"]
    AC -->|"MSP in issuer/verifier set"| READ["verify / query / history"]
    AC -->|"role=student AND id==self"| SELF["getDegreesByStudent (own)"]
    AC -->|"otherwise"| DENY["throw AccessDenied"]
```

---

## 8. Transaction Flow

Full `propose → endorse → order → validate → commit` for an `issueDegree` submit.

```mermaid
sequenceDiagram
    autonumber
    actor REG as Registrar (Univ1 client)
    participant GW as Gateway / CLI
    participant EP as Endorsing peer (peer0.univ1)
    participant CC as degree-attestation CC
    participant ORD as Raft Orderer
    participant CP as Committing peers (all orgs)
    participant SDB as World State (CouchDB)

    REG->>GW: submit issueDegree(args), signed proposal
    GW->>EP: ProcessProposal (gRPC, mTLS)
    EP->>CC: invoke issueDegree
    CC->>CC: RBAC check + validate + assertNoPII
    CC->>EP: read/write set (PutState ACTIVE), DegreeIssued event
    EP-->>GW: endorsement (signature + RW set)
    Note over GW: RW set satisfies OR(Univ1.peer,Univ2.peer)
    GW->>ORD: broadcast endorsed tx
    ORD->>ORD: Raft consensus, batch into block
    ORD-->>CP: deliver block (to every peer)
    CP->>CP: VSCC (endorsement policy) + MVCC (read-set version) checks
    CP->>SDB: commit valid tx, update world state
    CP-->>GW: block/commit event (txId valid)
    GW-->>REG: result { txId, status: ACTIVE }
```

Reads (`verifyDegree`) short-circuit this flow: the gateway sends an **evaluate** to a single peer,
the peer runs the read-only function, and returns the result — no orderer, no block, no commit.

---

## 9. Block Creation Process

```mermaid
sequenceDiagram
    autonumber
    participant Peers as Endorsing peers
    participant Leader as Raft leader (orderer0)
    participant Followers as Raft followers (orderer1/2)
    participant All as All channel peers
    participant Ledger as Local ledger + world state

    Peers->>Leader: broadcast endorsed txns
    Note over Leader: Cut a block when ANY of:<br/>MaxMessageCount=50 reached,<br/>PreferredMaxBytes (2MB) reached,<br/>or BatchTimeout=2s elapsed
    Leader->>Followers: replicate block (Raft append-entries)
    Followers-->>Leader: ack (quorum = 2 of 3)
    Leader->>All: deliver committed block (gRPC Deliver)
    loop per transaction in block
        All->>All: VSCC: verify endorsements vs policy
        All->>All: MVCC: read-set versions still current?
        All->>Ledger: valid -> apply writes; invalid -> mark, keep in block
    end
    All->>Ledger: append block to chain (hash-linked)
    All->>All: emit block & chaincode events
```

- **Raft consensus** orders transactions into a total order and replicates each block to a quorum of
  orderers before delivery (crash-fault tolerant; 3 nodes tolerate 1 failure).
- **Block cutting** is triggered by the first of: `MaxMessageCount`, size thresholds, or
  `BatchTimeout` — balancing latency vs throughput.
- **Validation on commit**: every peer independently runs **VSCC** (endorsement-policy validation) and
  **MVCC** (read-version conflict detection). Invalid transactions remain *in* the block (immutability)
  but are flagged and do **not** update world state.
- **Commit** appends the hash-linked block to each peer's blockchain log and applies the valid writes
  to the world state (CouchDB), keeping all peers' ledgers consistent.

---

## 10. RBAC / Access-Control Model

Authorization is enforced **in chaincode** on `ctx.clientIdentity` (MSP ID + `degree.role` attribute),
complementing the **endorsement policy** (which orgs' peers must sign). Two independent layers: a
caller needs both an authorized identity *and* a satisfying endorsement.

| Action | `Univ*` registrar | `Univ*` admin | `Univ*` student | `Emp*` verifier | Other |
|---|:--:|:--:|:--:|:--:|:--:|
| `issueDegree` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `revokeDegree` (own org's degree) | ✅ | ✅ | ❌ | ❌ | ❌ |
| `revokeDegree` (other org's degree) | ❌ | ❌ | ❌ | ❌ | ❌ |
| `verifyDegree` / `queryDegree` | ✅ | ✅ | ❌* | ✅ | ❌ |
| `getDegreeHistory` | ✅ | ✅ | ❌* | ✅ | ❌ |
| `getDegreesByStudent` (self) | ✅ | ✅ | ✅ (own id) | ✅ | ❌ |
| `getDegreePrivateDetails` | ✅ | ✅ | ❌ | ❌ | ❌ |

\* Students are scoped to their own degrees through `getDegreesByStudent`; broad verify/query is for
issuers and employers. Tighten or loosen per policy in `accessControl.js`.

**Worked example (access denied):** an `Emp1MSP` verifier calling `issueDegree` fails at
`AccessControl.assertCanIssue` because `Emp1MSP` is not in `ISSUER_MSPS` → the chaincode throws
`AccessDenied`, the proposal never gets a valid endorsement, and nothing is written. See step 5 of
`scripts/invokeQueries.sh`.

---

## 11. Example CLI Invocations

All commands assume you are in `fabric/network`, sourced `../scripts/envVar.sh`, and the chaincode is
committed. `setGlobalsForUser <org> <user>` selects the acting identity (org + role).
`DEGREE_HASH` is a 64-char lowercase hex SHA-256 of the canonical off-chain credential.

**Issue (Univ1 registrar) — success**
```bash
setGlobalsForUser univ1 "registrar-univ1@univ1.degree-attest.com"
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer0.degree-attest.com \
  --tls --cafile "$ORDERER_CA" -C degree-channel -n degree-attestation \
  --peerAddresses localhost:7051 --tlsRootCertFiles "$PEER0_UNIV1_CA" \
  -c '{"function":"DegreeContract:issueDegree","Args":["DEG-UNIV1-2026-0001","student-alice","'"$DEGREE_HASH"'","cmt-001","{\"field\":\"Computer Science\",\"level\":\"BSc\",\"conferredOn\":\"2026-05-30\"}"]}'
```

**Verify (Emp1 verifier) — read-only**
```bash
setGlobalsForUser emp1 "verifier-emp1@emp1.degree-attest.com"
peer chaincode query -C degree-channel -n degree-attestation \
  -c '{"function":"DegreeContract:verifyDegree","Args":["DEG-UNIV1-2026-0001","'"$DEGREE_HASH"'"]}'
# -> {"verdict":"VERIFIED","hashMatch":true,"statusActive":true,...}
```

**History**
```bash
peer chaincode query -C degree-channel -n degree-attestation \
  -c '{"function":"DegreeContract:getDegreeHistory","Args":["DEG-UNIV1-2026-0001"]}'
```

**Revoke (Univ1 registrar)**
```bash
setGlobalsForUser univ1 "registrar-univ1@univ1.degree-attest.com"
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer0.degree-attest.com \
  --tls --cafile "$ORDERER_CA" -C degree-channel -n degree-attestation \
  --peerAddresses localhost:7051 --tlsRootCertFiles "$PEER0_UNIV1_CA" \
  -c '{"function":"DegreeContract:revokeDegree","Args":["DEG-UNIV1-2026-0001","Issued in error - duplicate record"]}'
```

**Access denied (Emp1 verifier tries to issue) — expected failure**
```bash
setGlobalsForUser emp1 "verifier-emp1@emp1.degree-attest.com"
peer chaincode invoke -o localhost:7050 --ordererTLSHostnameOverride orderer0.degree-attest.com \
  --tls --cafile "$ORDERER_CA" -C degree-channel -n degree-attestation \
  --peerAddresses localhost:11051 --tlsRootCertFiles "$PEER0_EMP1_CA" \
  -c '{"function":"DegreeContract:issueDegree","Args":["DEG-EMP1-HACK","student-x","'"$DEGREE_HASH"'","c","{}"]}'
# -> Error: AccessDenied: MSP 'Emp1MSP' is not an authorized issuing university
```

---

## 12. Enterprise Deployment Best Practices

**TLS & transport.** Enable TLS on every endpoint (peer, orderer, CA, operations). Prefer **mutual
TLS** between gateway clients and peers/orderers. Rotate TLS certs before expiry; automate renewal.

**Key custody / HSM.** Store peer/orderer/admin signing keys and the universities' credential-signing
keys in an **HSM (PKCS#11)** or cloud KMS (FIPS 140-2 L3). Fabric's BCCSP supports PKCS#11 so private
keys never leave the HSM. Never commit keys to git or images.

**Identity lifecycle.** Run Fabric CA (not cryptogen) in production. Use intermediate CAs per org,
short-lived enrollment certs, attribute-based access (`degree.role`), and **certificate revocation
lists (CRLs)** for compromised identities.

**Chaincode lifecycle governance (Fabric 2.x).** Package → install → **approveformyorg** (per org) →
**commit** with `MAJORITY` lifecycle endorsement so no single org changes business logic alone. Pin
chaincode versions and sequence numbers; treat approve/commit as an audited, gated CI/CD stage.
Consider **external chaincode builders / chaincode-as-a-service** to decouple chaincode runtime from
peers.

**Endorsement governance.** Use explicit signature policies; harden critical keys with **state-based
endorsement**. For neutral oversight, add a **PlatformMSP** and require `AND(Platform, Issuer)` on
writes.

**Private data.** Keep sensitive fields in **private data collections** (not the shared ledger); set
`memberOnlyRead/Write`, appropriate `blockToLive`, and purge policies. Share only the on-chain hash.

**Monitoring & ops.** Scrape the peer/orderer **operations endpoints** (`:9443`–`:9447`) with
Prometheus; dashboard endorsement latency, block height, tx validation codes, Raft leader changes, and
gossip health. Centralize logs; alert on endorsement failures and MVCC conflict spikes.

**Backup / DR.** Back up each peer's ledger + CouchDB and each orderer's Raft WAL/snapshots. Snapshot
CA databases and MSP material. Practice channel/ledger restore. Spread Raft nodes and peers across
**availability zones/fault domains**.

**Channel & membership management.** Govern config updates via `MAJORITY Admins`; script and review
config-update transactions. Onboard/offboard orgs through controlled channel config updates; update
anchor peers when topology changes.

**Performance tuning.** Tune `BatchTimeout`/`BatchSize` for your latency/throughput target; add
endorsing peers and CouchDB indexes; cache reads at the application tier; use the gateway service for
efficient discovery and endorsement collection.

**Upgrade strategy.** Stay on the **2.5 LTS** line for support. Roll upgrades peer-by-peer and
orderer-by-orderer (rolling, no downtime); bump capability levels only after **all** nodes are
upgraded; rehearse in staging that mirrors prod topology.

---

## 13. File Manifest & How to Run

### 13.1 Files

```text
fabric/
├── FABRIC_NETWORK.md                       # this document
├── chaincode/
│   └── degree-attestation/
│       ├── index.js
│       ├── package.json
│       ├── collections_config.json
│       ├── .eslintrc.js
│       ├── lib/{degreeContract.js, accessControl.js, utils.js}
│       └── test/degreeContract.test.js
├── network/
│   ├── configtx.yaml                       # channel/genesis profile (Fabric 2.5)
│   ├── crypto-config.yaml                  # cryptogen template (fast local path)
│   ├── docker-compose.yaml                 # 3 orderers, 4 peers, 4 CouchDB, CLI
│   ├── docker-compose-ca.yaml              # 5 Fabric CA servers
│   └── connection-univ1.json              # sample SDK/gateway connection profile
└── scripts/
    ├── envVar.sh                           # shared peer env helpers
    ├── network-up.sh                       # cryptogen + genesis + compose up
    ├── createChannel.sh                    # osnadmin join orderers + peers join
    ├── deployChaincode.sh                  # 2.x lifecycle package/install/approve/commit
    ├── registerEnroll.sh                   # Fabric CA enroll/register (+ 3 students)
    ├── invokeQueries.sh                    # issue/verify/history/revoke/access-denied
    └── network-down.sh                     # teardown + cleanup
```

### 13.2 Bring-up (cryptogen path)

```bash
cd fabric/scripts
./network-up.sh             # generate crypto + genesis, start containers
./createChannel.sh          # join orderers (osnadmin) + peers to degree-channel
./deployChaincode.sh        # package/install/approve/commit degree-attestation
./invokeQueries.sh          # exercise issue / verify / history / revoke / access-denied
./network-down.sh           # tear everything down
```

### 13.3 Bring-up (Fabric CA path)

```bash
cd fabric/scripts
CHANNEL_NAME=degree-channel ./network-up.sh -ca   # also starts the 5 CAs
./registerEnroll.sh                                # CA enroll/register identities + students
./createChannel.sh
./deployChaincode.sh
./invokeQueries.sh
```

### 13.4 Run chaincode unit tests

```bash
cd fabric/chaincode/degree-attestation
npm install
npm test            # mocha: issue / verify / revoke / PII-reject / access-denied
```

---

### Naming consistency cheat-sheet

`Univ1MSP`, `Univ2MSP`, `Emp1MSP`, `Emp2MSP`, `OrdererMSP` · domain `degree-attest.com` ·
channel `degree-channel` · chaincode `degree-attestation` (`DegreeContract`) · students
`student-alice`, `student-bob` (Univ1), `student-carol` (Univ2) · role attribute `degree.role`.
