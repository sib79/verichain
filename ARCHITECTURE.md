# VeriChain AI — Architecture Design

> **VeriChain AI** is an AI-powered academic credential trust platform built on a private, permissioned **Hyperledger Fabric** network. Universities issue tamper-evident digital degrees whose cryptographic commitments live immutably on-chain, while all personally identifiable information (PII) is kept off-chain in **MongoDB**. Students hold and share their credentials via signed QR codes, employers verify them in seconds without contacting the issuing university, and platform administrators govern the network. A **LangGraph multi-agent system** continuously screens issuance and verification traffic for fraud, anomalies, and data-quality issues, and assists verifiers with natural-language explanations. The platform turns "trust me, here is my PDF diploma" into "verify the math" — instant, privacy-preserving, and cryptographically provable.

---

## Table of Contents

1. [High-Level Architecture](#1-high-level-architecture)
2. [Service Architecture](#2-service-architecture)
3. [Database Architecture](#3-database-architecture)
4. [Hyperledger Network Topology](#4-hyperledger-network-topology)
5. [Sequence Diagrams](#5-sequence-diagrams)
6. [Security Architecture](#6-security-architecture)
7. [Folder Structure](#7-folder-structure)
8. [API Architecture](#8-api-architecture)
9. [Event-Driven Architecture](#9-event-driven-architecture)
10. [Deployment Architecture](#10-deployment-architecture)

---

## 1. High-Level Architecture

VeriChain AI is organized into six logical layers. The browser-based **client layer** talks only to the **API/gateway layer**; the gateway is the single trust boundary that fans out to the **AI layer**, the **blockchain layer** (via the Fabric Gateway SDK), and the **data layer** (MongoDB + Redis + object storage). The **infrastructure layer** (Kubernetes, observability, secrets) underpins everything.

### 1.1 System Context (C4 Level 1)

```mermaid
flowchart TB
    subgraph Actors
        U["University Registrar (Issuer)"]
        S["Student (Holder)"]
        E["Employer (Verifier)"]
        A["Platform Admin (Governance)"]
    end

    VC["VeriChain AI Platform"]

    U -->|"Issue and revoke degrees"| VC
    S -->|"Hold, view, share via QR"| VC
    E -->|"Scan QR, verify credential"| VC
    A -->|"Govern network, manage orgs and roles"| VC

    VC -->|"Email and webhook notifications"| NOTIF["External Notification Channels"]
    VC -->|"KMS and HSM signing"| KMS["Cloud KMS / HSM"]
    VC -->|"Identity federation (optional)"| IDP["University SSO / OIDC"]
```

### 1.2 Container View (C4 Level 2)

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        WEB["Next.js + TypeScript + Tailwind Web App"]
        R3F["React Three Fiber / Three.js 3D Trust Graph"]
        QR["QR Scanner (PWA camera)"]
    end

    subgraph Gateway["API / Gateway Layer"]
        API["Node.js + Express API Gateway"]
        AUTHZ["AuthN/AuthZ Middleware (JWT + RBAC)"]
        RL["Rate Limiter (Redis)"]
    end

    subgraph AILayer["AI Layer"]
        ORCH["AI Orchestration Service"]
        LG["LangGraph Multi-Agent Runtime"]
    end

    subgraph Chain["Blockchain Layer"]
        FGW["Fabric Gateway Service (fabric-gateway SDK)"]
        CC["Chaincode (JavaScript): credential-cc, audit-cc"]
        PEER["Endorsing / Committing Peers"]
        ORD["Raft Ordering Service"]
        CA["Fabric CA per Org"]
    end

    subgraph Data["Data Layer"]
        MDB[("MongoDB (PII + projections)")]
        REDIS[("Redis (cache, streams, sessions)")]
        OBJ[("Object Storage (diploma assets)")]
    end

    subgraph Infra["Infrastructure Layer"]
        K8S["Kubernetes"]
        OBS["Logging / Metrics / Tracing"]
        SEC["Secrets Manager / KMS"]
    end

    WEB --> API
    R3F --> API
    QR --> API
    API --> AUTHZ --> RL
    API --> ORCH --> LG
    API --> FGW --> PEER
    FGW --> ORD
    FGW --> CA
    PEER --> CC
    API --> MDB
    API --> REDIS
    API --> OBJ
    LG --> MDB
    LG --> FGW
    Gateway -.runs on.-> K8S
    AILayer -.runs on.-> K8S
    Chain -.runs on.-> K8S
    Data -.managed/HA.-> K8S
    K8S --> OBS
    K8S --> SEC
```

### 1.3 Layer Responsibilities

| Layer | Components | Responsibility |
|---|---|---|
| **Client** | Next.js (App Router), R3F/Three.js, QR scanner PWA | Role-aware dashboards, credential wallet, 3D trust-graph visualization, QR scan/share, server components for SEO-safe public verification pages. |
| **API / Gateway** | Express API, JWT+RBAC middleware, Redis rate limiter, request validation (Zod) | Single ingress, authentication, authorization, input validation, orchestration, response shaping, idempotency. |
| **AI** | AI Orchestration Service, LangGraph runtime | Fraud/anomaly detection, data-quality checks, verifier assistant, batch issuance validation. Subscribes to domain events. |
| **Blockchain** | Fabric Gateway service, JS chaincode, peers, Raft orderer, Fabric CA | Authoritative source of truth for credential commitments, revocation state, and immutable audit references. |
| **Data** | MongoDB, Redis, Object Storage | Off-chain PII, read-optimized ledger projections, sessions, cache, event streams, diploma asset blobs. |
| **Infrastructure** | Kubernetes, observability stack, KMS/Secrets | Runtime, scaling, HA, signing key custody, secrets, telemetry. |

### 1.4 Data Flow Narrative

1. A registrar authenticates (JWT issued after OIDC/credential login) and submits a degree. The API validates payload, builds a **canonical credential object**, and computes a `credentialHash` (SHA-256 over canonical JSON) plus a salted **commitment**.
2. The API asks the **Fabric Gateway service** to submit `issueDegree` — only the hash, commitment, issuer MSP ID, status, and metadata go on-chain. **No PII touches the ledger.**
3. On commit, Fabric emits a `DegreeIssued` block event. The API persists the full PII record + on-chain reference in MongoDB and pushes a `DegreeIssued` event onto the internal bus.
4. AI agents subscribed to `DegreeIssued` run fraud/anomaly screening asynchronously and write findings back to MongoDB; high-risk cases raise admin alerts.
5. For verification, an employer scans a QR. The API recomputes the hash from the disclosed payload and queries the ledger (`verifyDegree`) to compare commitments and check revocation — returning a verified/revoked/invalid verdict without any university round-trip.

### 1.5 Key Design Principles

- **On-chain = proof, off-chain = data.** The ledger stores hashes, commitments, status, and audit references only. PII lives in MongoDB. This is enforced at the chaincode schema level (no PII fields exist).
- **Privacy by design.** Selective disclosure via salted commitments; Fabric **private data collections** for issuer-sensitive metadata; PII encrypted at rest.
- **Issuer-signed, holder-controlled, verifier-trustless.** Universities sign with custodied keys; students decide what to share; employers need nothing but the QR.
- **Eventual consistency, ledger-authoritative.** MongoDB is a fast projection; on any conflict the ledger wins. Reconciliation jobs replay block events.
- **AI is advisory, never authoritative.** Agents flag and explain; they never mutate credential truth on the ledger.
- **Start as a modular monolith** (see §2) to ship fast, with seams that allow extraction into services as scale demands.

---

## 2. Service Architecture

### 2.1 Architectural Style Decision

VeriChain launches as a **modular monolith** (a single deployable Express application composed of strongly bounded modules) rather than microservices.

**Justification for a startup:**
- One deployable unit → dramatically lower operational overhead (no service mesh, no distributed tracing complexity on day one).
- In-process calls remove network failure modes while the domain model is still churning.
- Clear module boundaries (own folder, own interface, own data access) preserve the option to extract a module into its own service later with minimal refactor.
- The genuinely independent workloads — the **AI Orchestration runtime** and the **Fabric Gateway** — run as **separate processes/containers** from the start because they have different scaling, dependency, and security profiles. So the topology is "modular monolith + two satellites."

### 2.2 Module / Service Decomposition

```mermaid
flowchart TB
    subgraph Monolith["Express Modular Monolith"]
        AUTH["Auth / Identity Module"]
        CRED["Credential Module"]
        VERIFY["Verification Module"]
        REVOKE["Revocation Module"]
        QRS["QR Module"]
        NOTIF["Notification Module"]
        AUDIT["Audit Module"]
        EVT["Event Bus Adapter"]
    end

    FGW["Fabric Gateway Service (satellite process)"]
    AIO["AI Orchestration Service (satellite process)"]

    subgraph Stores
        MDB[("MongoDB")]
        REDIS[("Redis Streams")]
        LEDGER[("Fabric Ledger")]
    end

    AUTH --> MDB
    CRED --> FGW
    CRED --> MDB
    CRED --> EVT
    VERIFY --> FGW
    VERIFY --> MDB
    REVOKE --> FGW
    REVOKE --> EVT
    QRS --> REDIS
    QRS --> VERIFY
    NOTIF --> REDIS
    AUDIT --> FGW
    AUDIT --> MDB
    EVT --> REDIS
    FGW --> LEDGER
    AIO --> REDIS
    AIO --> MDB
    AIO --> FGW
    EVT -. DegreeIssued .-> AIO
    AIO -. RiskFlagged .-> NOTIF
```

### 2.3 Module Responsibilities and Boundaries

| Module / Service | Responsibility | Sync / Async | Talks to |
|---|---|---|---|
| **Auth / Identity** | Login, JWT issuance/refresh, OIDC federation, RBAC policy evaluation, API key + Fabric wallet mapping. | Sync | MongoDB, Redis (sessions), Fabric CA |
| **Credential** | Build canonical credential, compute hash/commitment, orchestrate `issueDegree`, persist PII, emit `DegreeIssued`. | Sync write + async fan-out | Fabric Gateway, MongoDB, Event Bus |
| **Verification** | Recompute hash from disclosed payload, query ledger, compare commitment, evaluate revocation, return verdict. | Sync (read-only, cacheable) | Fabric Gateway, MongoDB, Redis |
| **Revocation** | Issuer-only `revokeDegree`, reason capture, emit `DegreeRevoked`, invalidate caches. | Sync write + async fan-out | Fabric Gateway, MongoDB, Event Bus |
| **QR** | Generate signed, short-lived QR tokens (JWS) encoding credential ref + disclosure scope; resolve scans. | Sync | Redis, Verification module |
| **Fabric Gateway** *(satellite)* | Sole owner of `fabric-gateway` connections, identity/wallet handling, transaction submission, block-event listening. | Sync RPC + async event stream | Peers, Orderer, CA |
| **Notification** | Email/webhook/in-app notifications driven by events. | Async (consumer) | Redis Streams, email/webhook providers |
| **AI Orchestration** *(satellite)* | Host LangGraph graphs; consume domain events; run fraud/anomaly/data-quality agents; verifier assistant. | Async + sync (assistant) | Redis Streams, MongoDB, Fabric Gateway, LLM provider |
| **Audit** | Read/aggregate the on-chain audit channel; expose immutable audit trails; mirror into MongoDB for querying. | Async (event-driven) + sync read | Fabric Gateway (audit-cc), MongoDB |
| **Event Bus Adapter** | Publish/subscribe abstraction over Redis Streams (consumer groups, retries, DLQ). | Async | Redis Streams |

### 2.4 Sync vs Async Boundaries

- **Synchronous (request/response):** auth, credential issuance submit, verification queries, QR resolution, admin reads. These must be fast and consistent for the user-facing flow.
- **Asynchronous (event-driven):** AI screening, notifications, audit mirroring, MongoDB↔ledger reconciliation. These tolerate eventual consistency and must never block the issuance critical path.
- The boundary rule: **the user gets a committed ledger result synchronously; everything that can wait is fanned out via the event bus.**

---

## 3. Database Architecture

MongoDB is the off-chain store for PII and read-optimized projections of on-chain state. It is **never the source of truth** for credential validity — the ledger is.

### 3.1 Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : "has"
    USERS ||--o{ API_KEYS : "owns"
    UNIVERSITIES ||--o{ USERS : "employs (registrars)"
    UNIVERSITIES ||--o{ CREDENTIALS : "issues"
    STUDENTS ||--o{ CREDENTIALS : "holds"
    EMPLOYERS ||--o{ VERIFICATION_REQUESTS : "submits"
    CREDENTIALS ||--o{ VERIFICATION_REQUESTS : "is verified by"
    CREDENTIALS ||--o| REVOCATIONS : "may have"
    CREDENTIALS ||--o{ AUDIT_LOGS : "generates"
    AI_AGENT_RUNS }o--|| CREDENTIALS : "screens"
    USERS ||--o{ AUDIT_LOGS : "acts in"

    USERS {
        ObjectId _id
        string email
        string role
        ObjectId orgRef
        string fabricIdentityRef
        string status
    }
    UNIVERSITIES {
        ObjectId _id
        string legalName
        string mspId
        string domain
        string status
    }
    STUDENTS {
        ObjectId _id
        string fullName
        string email
        string nationalIdHash
    }
    EMPLOYERS {
        ObjectId _id
        string companyName
        string verifiedDomain
    }
    CREDENTIALS {
        ObjectId _id
        string credentialId
        string credentialHash
        string commitment
        ObjectId universityRef
        ObjectId studentRef
        object degree
        string status
        object onChainRef
    }
    VERIFICATION_REQUESTS {
        ObjectId _id
        string credentialId
        ObjectId employerRef
        string result
        date verifiedAt
    }
    REVOCATIONS {
        ObjectId _id
        string credentialId
        string reason
        ObjectId revokedByRef
        date revokedAt
    }
    AUDIT_LOGS {
        ObjectId _id
        string action
        string onChainTxId
        ObjectId actorRef
        date createdAt
    }
    AI_AGENT_RUNS {
        ObjectId _id
        string graphName
        string credentialId
        string riskLevel
        object findings
    }
    API_KEYS {
        ObjectId _id
        ObjectId ownerRef
        string hashedKey
        array scopes
    }
    SESSIONS {
        ObjectId _id
        ObjectId userRef
        string refreshTokenHash
        date expiresAt
    }
```

### 3.2 Collection Schemas and Example Documents

**`users`**
```json
{
  "_id": "ObjectId('66a1...')",
  "email": "registrar@mit.edu",
  "passwordHash": "argon2id$...",
  "role": "university_registrar",
  "orgRef": "ObjectId('66u_mit')",
  "fabricIdentityRef": "mit-msp::registrar-0427",
  "mfaEnabled": true,
  "status": "active",
  "createdAt": "2026-01-04T10:00:00Z",
  "updatedAt": "2026-06-01T08:12:00Z"
}
```

**`universities`**
```json
{
  "_id": "ObjectId('66u_mit')",
  "legalName": "Massachusetts Institute of Technology",
  "shortName": "MIT",
  "mspId": "MITMSP",
  "domain": "mit.edu",
  "publicKeyFingerprint": "SHA256:9f2a...",
  "accreditation": { "body": "NECHE", "validUntil": "2030-12-31" },
  "status": "active",
  "onboardedAt": "2025-11-20T00:00:00Z"
}
```

**`credentials`** (PII + projection of on-chain commitment)
```json
{
  "_id": "ObjectId('66c_001')",
  "credentialId": "vc:cred:8f14e45fceea",
  "credentialHash": "sha256:3a7bd3e2360a...e9f2",
  "commitment": "ped:04ab...c91",
  "salt": "enc:vault:kv/credentials/8f14...",
  "universityRef": "ObjectId('66u_mit')",
  "studentRef": "ObjectId('66s_aanya')",
  "degree": {
    "type": "Bachelor of Science",
    "field": "Computer Science",
    "classification": "First Class Honours",
    "gpa": 3.91,
    "conferredOn": "2026-05-30",
    "diplomaAssetKey": "s3://verichain-assets/dipl/8f14.pdf.enc"
  },
  "status": "active",
  "onChainRef": {
    "channel": "credential-channel",
    "chaincode": "credential-cc",
    "key": "CRED_8f14e45fceea",
    "txId": "b27e...",
    "blockNumber": 10472
  },
  "createdAt": "2026-05-30T14:02:11Z"
}
```

**`verificationRequests`**
```json
{
  "_id": "ObjectId('66v_771')",
  "credentialId": "vc:cred:8f14e45fceea",
  "employerRef": "ObjectId('66e_acme')",
  "disclosureScope": ["degree.type", "degree.field", "universityRef", "status"],
  "result": "verified",
  "ledgerMatched": true,
  "revoked": false,
  "verifiedAt": "2026-06-18T09:31:00Z",
  "sourceIp": "203.0.113.7",
  "qrTokenId": "qr_9b2..."
}
```

**`revocations`**
```json
{
  "_id": "ObjectId('66r_03')",
  "credentialId": "vc:cred:8f14e45fceea",
  "reason": "Issued in error - duplicate record",
  "revokedByRef": "ObjectId('66a1...')",
  "onChainTxId": "f91c...",
  "revokedAt": "2026-06-19T11:00:00Z"
}
```

**`auditLogs`** (queryable mirror of on-chain audit channel)
```json
{
  "_id": "ObjectId('66l_5521')",
  "action": "DEGREE_ISSUED",
  "credentialId": "vc:cred:8f14e45fceea",
  "actorRef": "ObjectId('66a1...')",
  "actorRole": "university_registrar",
  "onChainTxId": "b27e...",
  "auditChannelTxId": "ad88...",
  "metadata": { "mspId": "MITMSP", "blockNumber": 10472 },
  "createdAt": "2026-05-30T14:02:12Z"
}
```

**`aiAgentRuns`**
```json
{
  "_id": "ObjectId('66ai_900')",
  "graphName": "fraud-screening-v1",
  "trigger": "DegreeIssued",
  "credentialId": "vc:cred:8f14e45fceea",
  "riskLevel": "low",
  "score": 0.07,
  "findings": [
    { "check": "issuer_rate_anomaly", "passed": true },
    { "check": "duplicate_student_degree", "passed": true },
    { "check": "gpa_distribution_outlier", "passed": true }
  ],
  "durationMs": 1840,
  "createdAt": "2026-05-30T14:02:18Z"
}
```

**`apiKeys`**
```json
{
  "_id": "ObjectId('66k_12')",
  "ownerRef": "ObjectId('66e_acme')",
  "label": "ACME ATS integration",
  "hashedKey": "sha256:c0ffee...",
  "scopes": ["verification:read", "qr:resolve"],
  "lastUsedAt": "2026-06-18T09:31:00Z",
  "revoked": false
}
```

**`sessions`**
```json
{
  "_id": "ObjectId('66ses_44')",
  "userRef": "ObjectId('66a1...')",
  "refreshTokenHash": "sha256:9aa1...",
  "userAgent": "Mozilla/5.0",
  "expiresAt": "2026-06-26T11:00:00Z",
  "createdAt": "2026-06-19T11:00:00Z"
}
```

### 3.3 Indexes

| Collection | Index | Purpose |
|---|---|---|
| `users` | `{ email: 1 }` unique; `{ orgRef: 1, role: 1 }` | login, org member queries |
| `credentials` | `{ credentialId: 1 }` unique; `{ credentialHash: 1 }`; `{ studentRef: 1 }`; `{ universityRef: 1, status: 1 }` | lookup, verification, dashboards |
| `verificationRequests` | `{ credentialId: 1, verifiedAt: -1 }`; `{ employerRef: 1, verifiedAt: -1 }` | history, analytics |
| `revocations` | `{ credentialId: 1 }` unique | revocation check |
| `auditLogs` | `{ credentialId: 1, createdAt: -1 }`; `{ onChainTxId: 1 }` | audit trails |
| `aiAgentRuns` | `{ credentialId: 1 }`; `{ riskLevel: 1, createdAt: -1 }` | risk triage |
| `apiKeys` | `{ hashedKey: 1 }` unique | auth |
| `sessions` | `{ refreshTokenHash: 1 }`; `{ expiresAt: 1 }` TTL | session + auto-expiry |

### 3.4 On-Chain vs Off-Chain Mapping

| Data element | On-chain (Fabric) | Off-chain (MongoDB) | Rationale |
|---|---|---|---|
| Student name, email, national ID | ❌ | ✅ (national ID hashed) | PII must never be public/immutable |
| Degree GPA, classification, diploma PDF | ❌ | ✅ (PDF encrypted in object storage) | Sensitive academic data |
| `credentialHash` | ✅ | ✅ (mirror) | Proof of integrity |
| `commitment` (salted) | ✅ | ✅ (mirror) | Selective disclosure proof |
| Credential status (active/revoked) | ✅ (authoritative) | ✅ (projection) | Revocation must be tamper-proof |
| Issuer MSP ID + timestamp | ✅ | ✅ | Provenance |
| Revocation reason text | ❌ (only flag + hash of reason) | ✅ | Reason may be sensitive |
| Audit events | ✅ (audit channel) | ✅ (queryable mirror) | Immutable + searchable |

### 3.5 Ledger ↔ MongoDB Consistency

- **Write path:** MongoDB PII is written **only after** the ledger transaction commits successfully (read-your-write via `txId`). If the ledger submit fails, no PII row is created (no orphan).
- **Block-event reconciliation:** The Fabric Gateway service listens to block events. A reconciler upserts MongoDB projections keyed by `onChainRef.key`, making the projection self-healing.
- **Conflict rule:** On divergence, ledger state overwrites the MongoDB projection fields (`status`, `commitment`, `blockNumber`).
- **Idempotency:** Projection writes are idempotent upserts keyed by `(channel, key, txId)`.
- **Periodic full sweep:** A nightly job ranges over chaincode `getDegreeHistory` for a sample to detect drift and alert.

---

## 4. Hyperledger Network Topology

### 4.1 Organizations and Channels

- **Orgs (one per participant class + ordering):**
  - `UniversityOrg` (issuers; in production each large university can be its own sub-org/MSP — e.g., `MITMSP`, `StanfordMSP`).
  - `EmployerOrg` (verifiers — read-mostly).
  - `PlatformOrg` (VeriChain administrators, governance, AI service identity).
  - `OrdererOrg` (Raft ordering service).
  - *(Students are not Fabric orgs — they are off-chain holders represented by the platform; they interact through the API, not directly with peers.)*
- **Channels:**
  - `credential-channel` — degree issuance, verification queries, revocation. Members: University, Employer, Platform.
  - `audit-channel` — immutable audit log of all privileged actions. Members: Platform, University, Orderer (Employer read-restricted).
- **MSPs:** one MSP per org, X.509 identities issued by each org's Fabric CA. Roles encoded via OU (`registrar`, `admin`, `verifier`, `ai-agent`).

### 4.2 Topology Diagram

```mermaid
flowchart TB
    subgraph OrdererOrg["OrdererOrg (Raft)"]
        O1["orderer0"]
        O2["orderer1"]
        O3["orderer2"]
        OCA["Orderer CA"]
    end

    subgraph UniOrg["UniversityOrg (MITMSP)"]
        UP1["peer0 (endorsing+committing)"]
        UP2["peer1 (committing)"]
        UCA["Fabric CA (University)"]
    end

    subgraph EmpOrg["EmployerOrg"]
        EP1["peer0 (committing, query)"]
        ECA["Fabric CA (Employer)"]
    end

    subgraph PlatOrg["PlatformOrg"]
        PP1["peer0 (endorsing+committing)"]
        PCA["Fabric CA (Platform)"]
        AIID["AI Agent Identity"]
    end

    subgraph Channels
        CRED["credential-channel"]
        AUD["audit-channel"]
    end

    UP1 --- CRED
    PP1 --- CRED
    EP1 --- CRED
    UP1 --- AUD
    PP1 --- AUD

    O1 --- CRED
    O1 --- AUD
    O1 --- O2 --- O3

    UCA --> UP1
    UCA --> UP2
    ECA --> EP1
    PCA --> PP1
    PCA --> AIID
    OCA --> O1
```

### 4.3 Chaincode Data Model (`credential-cc`, JavaScript)

```javascript
// World-state record stored under key CRED_<credentialId>. Contains NO PII.
const DegreeRecord = {
  docType: 'degree',
  credentialId: 'vc:cred:8f14e45fceea',
  credentialHash: 'sha256:3a7bd3e2360a...e9f2', // integrity proof
  commitment: 'ped:04ab...c91',                  // selective-disclosure commitment
  issuerMspId: 'MITMSP',
  issuerSignature: 'base64:...',                 // issuer digital signature over hash
  status: 'ACTIVE',                              // ACTIVE | REVOKED
  issuedAt: '2026-05-30T14:02:11Z',
  revocation: null                               // { reasonHash, revokedBy, revokedAt }
};

// Issuer-sensitive metadata lives in a Private Data Collection (PDC),
// shared only between UniversityOrg and PlatformOrg peers.
const DegreePrivate = {
  credentialId: 'vc:cred:8f14e45fceea',
  internalRegistrarNote: 'enc:...',
  cohortBatchId: 'mit-2026-spring'
};
```

### 4.4 Key Chaincode Function Signatures

```javascript
// All functions enforce caller identity/role via ctx.clientIdentity (MSP + OU).

async issueDegree(ctx, credentialId, credentialHash, commitment, issuerSignature, issuedAt) { /* PutState ACTIVE; emit DegreeIssued */ }

async verifyDegree(ctx, credentialId, presentedHash) {
  // Read-only: returns { exists, statusMatch: status === 'ACTIVE', hashMatch: presentedHash === record.credentialHash }
}

async revokeDegree(ctx, credentialId, reasonHash) { /* issuer-only; set status REVOKED; emit DegreeRevoked */ }

async getDegreeHistory(ctx, credentialId) {
  // Returns full GetHistoryForKey() chain: every tx that touched this credential (immutable provenance)
}

async putAuditEntry(ctx, action, refId, actorMsp, payloadHash) { /* audit-cc on audit-channel */ }
```

### 4.5 Endorsement Policies and Private Data

| Artifact | Policy / Config | Rationale |
|---|---|---|
| `credential-cc` issuance (`issueDegree`, `revokeDegree`) | `AND('UniversityOrg.peer', 'PlatformOrg.peer')` | Issuance/revocation requires both the issuing university and the platform to endorse — prevents unilateral forgery or rogue revocation. |
| `credential-cc` queries (`verifyDegree`, `getDegreeHistory`) | `OR(...)` any member peer | Reads are cheap and need wide availability for fast verification. |
| `audit-cc` (`putAuditEntry`) | `OR('PlatformOrg.peer', 'UniversityOrg.peer')` | Either privileged actor can append audit; appends only, never updates. |
| Private Data Collection `degreePrivateMITPlatform` | members `MITMSP`, `PlatformMSP`; `requiredPeerCount: 1`, `maxPeerCount: 2`, `blockToLive: 0` | Keeps issuer-sensitive metadata off the shared ledger while preserving hash-on-chain. |
| Ordering | Raft, 3 orderer nodes, 5 in prod | Crash-fault tolerant consensus. |
| Block params | `BatchTimeout: 1s`, `MaxMessageCount: 50` | Low-latency issuance while batching for throughput. |

---

## 5. Sequence Diagrams

### 5.1 Degree Issuance

```mermaid
sequenceDiagram
    actor REG as University Registrar
    participant API as Express API
    participant CRED as Credential Module
    participant KMS as KMS/HSM
    participant FGW as Fabric Gateway
    participant CC as credential-cc
    participant MDB as MongoDB
    participant BUS as Event Bus

    REG->>API: POST /v1/credentials (degree payload, JWT)
    API->>API: AuthN + RBAC (role=university_registrar)
    API->>CRED: buildCanonicalCredential()
    CRED->>CRED: credentialHash = SHA256(canonical), commitment = salt+hash
    CRED->>KMS: sign(credentialHash) with issuer key
    KMS-->>CRED: issuerSignature
    CRED->>FGW: submit issueDegree(id, hash, commitment, sig, issuedAt)
    FGW->>CC: endorse + order + commit
    CC-->>FGW: txId + DegreeIssued event
    FGW-->>CRED: { txId, blockNumber }
    CRED->>MDB: insert credential (PII + onChainRef)
    CRED->>BUS: publish DegreeIssued
    API-->>REG: 201 Created { credentialId, txId }
    BUS-->>API: (async) Notification + AI screening
```

### 5.2 Degree Verification via QR

```mermaid
sequenceDiagram
    actor EMP as Employer
    participant SCAN as QR Scanner (PWA)
    participant API as Express API
    participant QRS as QR Module
    participant VER as Verification Module
    participant FGW as Fabric Gateway
    participant CC as credential-cc
    participant MDB as MongoDB

    EMP->>SCAN: Scan student QR (JWS token)
    SCAN->>API: POST /v1/verify/qr { qrToken }
    API->>QRS: validate JWS signature + expiry
    QRS-->>API: { credentialId, disclosedPayload, scope }
    API->>VER: verify(credentialId, disclosedPayload)
    VER->>VER: recompute presentedHash = SHA256(disclosedPayload)
    VER->>FGW: query verifyDegree(credentialId, presentedHash)
    FGW->>CC: evaluateTransaction (read-only)
    CC-->>FGW: { exists, hashMatch, statusMatch }
    VER->>MDB: log verificationRequest
    VER-->>API: verdict (VERIFIED | REVOKED | INVALID)
    API-->>EMP: 200 { result, issuer, degreeSummary }
```

### 5.3 Degree Revocation

```mermaid
sequenceDiagram
    actor REG as University Registrar
    participant API as Express API
    participant REV as Revocation Module
    participant FGW as Fabric Gateway
    participant CC as credential-cc
    participant MDB as MongoDB
    participant BUS as Event Bus

    REG->>API: POST /v1/credentials/{id}/revoke (reason, JWT)
    API->>API: AuthN + RBAC + ownership check (issuer == credential.issuer)
    API->>REV: revoke(id, reason)
    REV->>REV: reasonHash = SHA256(reason)
    REV->>FGW: submit revokeDegree(id, reasonHash)
    FGW->>CC: endorse(AND University+Platform) + commit
    CC-->>FGW: txId + DegreeRevoked event
    REV->>MDB: insert revocation + set status=revoked
    REV->>BUS: publish DegreeRevoked
    API-->>REG: 200 { status: revoked, txId }
    BUS-->>API: (async) invalidate verification cache + notify holder
```

### 5.4 AI Agent Fraud-Detection Flow (LangGraph)

```mermaid
sequenceDiagram
    participant BUS as Event Bus (Redis Streams)
    participant AIO as AI Orchestration
    participant LG as LangGraph Runtime
    participant MDB as MongoDB
    participant FGW as Fabric Gateway
    participant ADM as Admin Alerts

    BUS-->>AIO: DegreeIssued { credentialId }
    AIO->>LG: invoke fraud-screening graph
    LG->>MDB: fetch issuer history + student records
    LG->>FGW: query getDegreeHistory(credentialId)
    Note over LG: Nodes - ingest -> issuer_rate_check -> duplicate_check -> gpa_outlier -> LLM_reasoner -> decide
    LG->>LG: aggregate scores, compute riskLevel
    LG->>MDB: write aiAgentRuns { riskLevel, findings }
    alt riskLevel == high
        LG->>ADM: raise alert + suggest manual review
    else low/medium
        LG-->>AIO: complete (no action)
    end
```

### 5.5 User Auth + RBAC Check

```mermaid
sequenceDiagram
    actor U as User
    participant API as Express API
    participant AUTH as Auth Module
    participant MDB as MongoDB
    participant REDIS as Redis

    U->>API: POST /v1/auth/login { email, password, otp }
    API->>AUTH: verify credentials + MFA
    AUTH->>MDB: load user + role + orgRef
    AUTH->>AUTH: issue access JWT (15m) + refresh token
    AUTH->>REDIS: store session (refreshTokenHash)
    AUTH-->>U: 200 { accessToken, refreshToken }
    U->>API: GET /v1/credentials (Bearer accessToken)
    API->>AUTH: verify JWT signature + expiry
    API->>AUTH: RBAC.can(role, 'credential:read', resourceOrg)
    alt authorized
        API-->>U: 200 data
    else denied
        API-->>U: 403 Forbidden
    end
```

---

## 6. Security Architecture

### 6.1 RBAC Model — Roles and Permissions Matrix

| Permission \ Role | Student | Univ. Registrar | Univ. Admin | Employer | Platform Admin | AI Agent |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| `credential:issue` | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| `credential:read:own` | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ (read) |
| `credential:revoke` | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| `verification:perform` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `qr:generate` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `university:manage` | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ |
| `org:onboard` | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| `audit:read` | ❌ | ✅ (own) | ✅ (own) | ❌ | ✅ (all) | ✅ |
| `ai:run` | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |

RBAC is enforced at **two layers**: the API (policy engine evaluating `role × action × resourceOwnership`) and the **chaincode** (verifying `ctx.clientIdentity` MSP ID + OU). Defense in depth — a compromised API token still cannot endorse an issuance without the correct Fabric identity.

### 6.2 Authentication

- **End users:** password (Argon2id) + TOTP MFA → short-lived **JWT (15 min)** + rotating refresh token stored hashed in Redis. Optional **OIDC federation** with university SSO.
- **Service-to-service / employers (machine):** scoped **API keys** (hashed at rest) or OAuth2 client-credentials.
- **Blockchain identities:** every privileged actor maps to an **X.509 Fabric identity** issued by its org's Fabric CA, stored in a server-side **wallet** managed by the Fabric Gateway service. The mapping `user → fabricIdentityRef` lives in `users`. Private keys never leave the HSM/KMS-backed wallet.

### 6.3 Digital Signatures and Key Custody

- The `credentialHash` is signed by the **issuing university's signing key**, which is custodied in **Cloud KMS / HSM** (FIPS 140-2 Level 3). The API requests a sign operation; the raw key never enters application memory.
- The signature is stored on-chain (`issuerSignature`) and is independently verifiable against the university's published public-key fingerprint (`universities.publicKeyFingerprint`).
- Fabric transaction signing uses the org's enrollment key (separate from the credential-content signing key) — separation of "who submitted the tx" from "who attests the degree".

### 6.4 Data Encryption

- **In transit:** TLS 1.3 everywhere (client↔API, API↔peers via mutual TLS, API↔MongoDB).
- **At rest:** MongoDB encryption-at-rest (WiredTiger + KMS-managed keys); **field-level encryption** for the most sensitive PII (`nationalIdHash` source, salts) using MongoDB CSFLE; diploma PDFs encrypted (envelope encryption) in object storage.
- **Salts/commitment secrets** stored in the secrets manager, referenced (not inlined) from MongoDB documents.

### 6.5 Credential Hashing & Commitment Scheme

1. Canonicalize the credential to deterministic JSON (sorted keys, normalized dates).
2. `credentialHash = SHA-256(canonicalJSON)`.
3. `commitment = HMAC/Pedersen(credentialHash, salt)` enabling **selective disclosure**: a student can disclose a subset and prove it matches the commitment without revealing everything.
4. On verification, the recomputed hash from the disclosed payload must equal the on-chain hash (full) or open the commitment (partial) — forgery requires breaking SHA-256.

### 6.6 Immutable Audit Logs

Every privileged action (`issue`, `revoke`, `role change`, `org onboard`, `AI high-risk flag`) writes an **append-only entry on `audit-channel`** via `audit-cc` (hash of payload + actor MSP). A queryable mirror lands in MongoDB `auditLogs`. Because it is a separate Fabric channel, audit integrity is preserved even if the credential channel is compromised, and entries can never be edited or deleted.

### 6.7 Threat Model (STRIDE)

| Threat | Example | Mitigation |
|---|---|---|
| **Spoofing** | Fake university issues degrees | Org onboarding via PlatformOrg governance; X.509 MSP identity required; dual endorsement (Univ+Platform). |
| **Tampering** | Alter a degree after issuance | Hash + commitment on immutable ledger; any change breaks hash match. |
| **Repudiation** | Issuer denies issuing | Issuer signature on-chain + audit channel with MSP-attributed tx. |
| **Information Disclosure** | PII leak | No PII on-chain; CSFLE + encryption at rest; private data collections; selective disclosure. |
| **Denial of Service** | Flood verify endpoint | Redis rate limiting, API keys, autoscaling, read caching. |
| **Elevation of Privilege** | Employer tries to issue | Two-layer RBAC (API + chaincode identity/OU checks). |
| **Forged QR** | Reused/edited QR | QR is a **signed JWS**, short TTL, one-time `qrTokenId`; verification still hits ledger. |

### 6.8 Trust Boundaries

```mermaid
flowchart TB
    subgraph Internet["Untrusted - Internet"]
        BROWSER["Browser / Employer Scanner"]
    end
    subgraph DMZ["DMZ - Edge"]
        WAF["WAF + TLS Termination"]
    end
    subgraph AppTrust["Trusted - Application Zone"]
        API["Express API (JWT + RBAC)"]
        AIO["AI Orchestration"]
    end
    subgraph ChainTrust["Highly Trusted - Blockchain Zone (mTLS)"]
        FGW["Fabric Gateway"]
        PEERS["Peers + Orderer"]
    end
    subgraph KeyTrust["Critical - Key Custody"]
        KMS["KMS / HSM"]
        VAULT["Secrets Manager"]
    end
    DATA[("MongoDB (encrypted)")]

    BROWSER -->|TLS 1.3| WAF --> API
    API -->|mTLS| FGW --> PEERS
    API --> AIO
    API --> DATA
    API -->|sign request| KMS
    API --> VAULT
    FGW -->|enrollment keys| KMS
```

### 6.9 Secrets Management

All secrets (DB creds, JWT signing keys, Fabric wallet keys, API provider keys) live in a **secrets manager** (HashiCorp Vault or cloud-native, e.g., AWS Secrets Manager) and are injected at runtime via Kubernetes CSI secret store. **No secrets in env files, images, or git.** Automatic rotation for DB and JWT keys.

---

## 7. Folder Structure

```text
verichain-ai/
├── apps/
│   ├── web/                          # Next.js (App Router) + TS + Tailwind
│   │   ├── app/
│   │   │   ├── (auth)/login/page.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── university/page.tsx
│   │   │   │   ├── student/page.tsx
│   │   │   │   ├── employer/page.tsx
│   │   │   │   └── admin/page.tsx
│   │   │   ├── verify/[qr]/page.tsx   # public verification page
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── three/                # React Three Fiber
│   │   │   │   ├── TrustGraph.tsx     # 3D issuer-credential graph
│   │   │   │   ├── CredentialBadge3D.tsx
│   │   │   │   └── SceneCanvas.tsx
│   │   │   ├── credentials/
│   │   │   └── ui/                    # Tailwind primitives
│   │   ├── lib/ (api-client, hooks)
│   │   └── tailwind.config.ts
│   │
│   ├── api/                          # Node.js + Express modular monolith
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/             # controller, service, rbac, routes
│   │   │   │   ├── credential/
│   │   │   │   ├── verification/
│   │   │   │   ├── revocation/
│   │   │   │   ├── qr/
│   │   │   │   ├── notification/
│   │   │   │   └── audit/
│   │   │   ├── platform/
│   │   │   │   ├── event-bus/        # Redis Streams adapter
│   │   │   │   ├── db/               # MongoDB connection + models
│   │   │   │   ├── middleware/       # jwt, rbac, rateLimit, validation
│   │   │   │   └── crypto/           # hashing, commitments
│   │   │   ├── app.ts
│   │   │   └── server.ts
│   │   └── package.json
│   │
│   ├── fabric-gateway/               # Satellite service
│   │   ├── src/
│   │   │   ├── gateway.ts            # fabric-gateway connection mgmt
│   │   │   ├── wallet/               # identity/wallet handling
│   │   │   ├── submitters/           # issueDegree, revokeDegree
│   │   │   ├── queries/              # verifyDegree, getDegreeHistory
│   │   │   └── events/               # block-event listener -> bus
│   │   └── package.json
│   │
│   └── ai-agents/                    # LangGraph multi-agent runtime
│       ├── src/
│       │   ├── graphs/
│       │   │   ├── fraudScreening.ts
│       │   │   ├── dataQuality.ts
│       │   │   └── verifierAssistant.ts
│       │   ├── nodes/               # issuerRateCheck, duplicateCheck, gpaOutlier, llmReasoner
│       │   ├── consumers/           # event subscriptions
│       │   └── tools/               # mongo + fabric query tools
│       └── package.json
│
├── chaincode/
│   ├── credential-cc/                # JavaScript chaincode
│   │   ├── lib/
│   │   │   ├── credentialContract.js # issue/verify/revoke/history
│   │   │   └── models.js
│   │   ├── index.js
│   │   └── package.json
│   └── audit-cc/
│       ├── lib/auditContract.js
│       └── index.js
│
├── packages/                         # shared
│   ├── types/                        # shared TS types (Credential, Verdict, Events)
│   ├── config/                       # eslint, tsconfig, env schema (zod)
│   └── sdk/                          # internal client SDK for web<->api
│
├── infrastructure/
│   ├── docker/                       # Dockerfiles per app
│   ├── k8s/
│   │   ├── base/                     # deployments, services, hpa
│   │   ├── overlays/{dev,staging,prod}/
│   │   └── secrets/                  # CSI secret store refs
│   ├── fabric/
│   │   ├── organizations/           # crypto-config, CA configs
│   │   ├── configtx/                # channel + policies
│   │   ├── channel-artifacts/
│   │   └── compose/                 # local fabric network
│   └── terraform/                   # cloud infra (K8s, Atlas, KMS, buckets)
│
├── .github/workflows/               # CI/CD pipelines
├── turbo.json                       # monorepo task runner
├── package.json
└── README.md
```

---

## 8. API Architecture

REST, resource-oriented, JSON, versioned under `/v1`. The API is the only public surface; it brokers all blockchain and AI access.

### 8.1 Endpoint Catalog

| Method | Path | Auth / Role | Description |
|---|---|---|---|
| POST | `/v1/auth/login` | public | Login, returns JWT + refresh |
| POST | `/v1/auth/refresh` | refresh token | Rotate access token |
| POST | `/v1/auth/logout` | authenticated | Revoke session |
| GET | `/v1/universities` | admin | List universities |
| POST | `/v1/universities` | platform_admin | Onboard a university (creates MSP/CA enrollment) |
| GET | `/v1/students/me` | student | Own profile + held credentials |
| POST | `/v1/students` | registrar/admin | Register a student record |
| POST | `/v1/credentials` | registrar | **Issue degree** |
| GET | `/v1/credentials/{id}` | owner/issuer/admin | Get credential (PII gated by RBAC) |
| GET | `/v1/credentials` | registrar/admin | List/paginate issued credentials |
| POST | `/v1/credentials/{id}/revoke` | registrar (issuer) | **Revoke degree** |
| GET | `/v1/credentials/{id}/history` | issuer/admin | On-chain provenance (`getDegreeHistory`) |
| POST | `/v1/verify` | employer/public(scoped) | **Verify** by credentialId + payload |
| POST | `/v1/verify/qr` | public (rate-limited) | **Verify via QR token** |
| POST | `/v1/qr/generate` | student | Generate signed QR token (scope + TTL) |
| GET | `/v1/audit` | admin | Query immutable audit logs |
| GET | `/v1/ai/runs/{credentialId}` | admin | AI screening results |
| POST | `/v1/ai/assist` | employer/admin | Verifier assistant (NL Q&A over a verification) |
| GET | `/v1/health` | public | Liveness/readiness |

### 8.2 Request/Response Examples

**Issue — `POST /v1/credentials`**
```json
// Request
{
  "studentRef": "66s_aanya",
  "degree": {
    "type": "Bachelor of Science",
    "field": "Computer Science",
    "classification": "First Class Honours",
    "gpa": 3.91,
    "conferredOn": "2026-05-30"
  }
}
// 201 Response
{
  "credentialId": "vc:cred:8f14e45fceea",
  "credentialHash": "sha256:3a7bd3e2360a...e9f2",
  "status": "active",
  "onChain": { "txId": "b27e...", "blockNumber": 10472, "channel": "credential-channel" }
}
```

**Verify via QR — `POST /v1/verify/qr`**
```json
// Request
{ "qrToken": "eyJhbGciOiJFUzI1NiJ9...." }
// 200 Response
{
  "result": "VERIFIED",
  "issuer": { "name": "MIT", "mspId": "MITMSP" },
  "degree": { "type": "Bachelor of Science", "field": "Computer Science" },
  "checks": { "exists": true, "hashMatch": true, "statusMatch": true },
  "verifiedAt": "2026-06-18T09:31:00Z"
}
```

**Revoke — `POST /v1/credentials/{id}/revoke`**
```json
// Request
{ "reason": "Issued in error - duplicate record" }
// 200 Response
{ "credentialId": "vc:cred:8f14e45fceea", "status": "revoked", "onChain": { "txId": "f91c..." } }
```

### 8.3 Conventions

- **Versioning:** URI prefix `/v1`; breaking changes → `/v2`. Deprecations announced via `Sunset` header.
- **Error format (RFC 9457 problem+json):**
```json
{ "type": "https://verichain.ai/errors/forbidden", "title": "Forbidden",
  "status": 403, "detail": "Role employer cannot issue credentials", "instance": "/v1/credentials", "traceId": "..." }
```
- **Rate limiting:** Redis token-bucket per API key/IP; headers `X-RateLimit-Limit/Remaining/Reset`; `/v1/verify/qr` has a stricter public quota.
- **Pagination:** cursor-based — `?limit=20&cursor=<opaque>`; response `{ data: [...], page: { nextCursor, hasMore } }`.
- **Idempotency:** `Idempotency-Key` header on `POST /v1/credentials` to make issuance retry-safe.
- **GraphQL / Webhooks:** A read-only **GraphQL** gateway is a fit later for the rich dashboard/3D graph (flexible nested reads). **Webhooks** notify employer ATS systems on `VerificationCompleted` and universities on `CredentialRevoked`.

---

## 9. Event-Driven Architecture

### 9.1 Bus Choice

**Redis Streams** is the internal event bus for MVP.

**Justification:** Redis is already in the stack (cache, sessions, rate limiting), so a startup avoids operating a separate Kafka/NATS cluster. Streams provide consumer groups, at-least-once delivery, acknowledgements, and a dead-letter pattern — sufficient for thousands of events/sec. The Event Bus Adapter abstracts the broker so migrating to **NATS JetStream** or **Kafka** at scale is a config-level change, not an app rewrite.

### 9.2 Event Sources

1. **Fabric block/chaincode events** — `DegreeIssued`, `DegreeRevoked` emitted by chaincode, captured by the Fabric Gateway event listener and re-published onto the internal bus.
2. **Internal domain events** — verification, auth, AI outcomes published directly by modules.

### 9.3 Event Catalog

| Event | Producer | Consumers | Payload (key fields) |
|---|---|---|---|
| `DegreeIssued` | Fabric Gateway (block event) | AI fraud agent, Notification, Projection reconciler | `credentialId, issuerMspId, txId, blockNumber` |
| `DegreeRevoked` | Fabric Gateway / Revocation | Notification, Cache invalidator, Audit mirror | `credentialId, reasonHash, txId` |
| `VerificationCompleted` | Verification module | Analytics, Employer webhook, AI assistant cache | `credentialId, employerRef, result, verifiedAt` |
| `AIRiskFlagged` | AI Orchestration | Notification (admin), Audit | `credentialId, riskLevel, score, findings` |
| `UserRoleChanged` | Auth module | Audit, Cache invalidator | `userRef, oldRole, newRole, actorRef` |
| `OrgOnboarded` | Admin/Auth | Audit, Fabric provisioning | `mspId, orgType` |

### 9.4 Event-Flow Diagram

```mermaid
flowchart LR
    CC["Chaincode"] -->|block event| FGW["Fabric Gateway Listener"]
    FGW -->|DegreeIssued / DegreeRevoked| BUS["Redis Streams Bus"]
    CREDM["Credential Module"] -->|domain events| BUS
    VERM["Verification Module"] -->|VerificationCompleted| BUS

    BUS --> AI["AI Fraud Agent (LangGraph)"]
    BUS --> NOTIF["Notification Consumer"]
    BUS --> RECON["Projection Reconciler"]
    BUS --> AUDIT["Audit Mirror"]
    BUS --> WH["Employer Webhook Dispatcher"]

    AI -->|AIRiskFlagged| BUS
    RECON --> MDB[("MongoDB")]
    AUDIT --> MDB
    NOTIF --> EMAIL["Email / In-app"]
```

### 9.5 AI Agent Subscriptions

The AI Orchestration service registers consumer groups: `DegreeIssued → fraud-screening graph`, `DegreeIssued/DegreeRevoked → data-quality graph`. Each graph run is idempotent (keyed by `credentialId + txId`), writes to `aiAgentRuns`, and on high risk emits `AIRiskFlagged` back to the bus for admin notification — a closed feedback loop where AI never mutates the ledger.

### 9.6 Eventual Consistency

The **Projection Reconciler** consumes `DegreeIssued`/`DegreeRevoked` and upserts MongoDB projections idempotently. If a consumer is down, events accumulate in the stream and are processed on recovery (at-least-once). A nightly **ledger-sweep** reconciler compares `getDegreeHistory` against projections to catch any drift. The ledger remains authoritative; MongoDB converges.

---

## 10. Deployment Architecture

### 10.1 Environments

| Env | Purpose | Fabric | MongoDB | Notes |
|---|---|---|---|---|
| **dev** | Local + CI | Fabric in Docker Compose (single org) | Local container | Fast loop, ephemeral |
| **staging** | Pre-prod, full topology | Multi-org Fabric on K8s | Atlas (shared tier) | Mirrors prod, synthetic data |
| **prod** | Live | Multi-org Fabric on K8s, 5 Raft orderers | Atlas (dedicated, multi-region) | HA, autoscaling, KMS-backed |

### 10.2 Containerization & Orchestration

- **Docker** images for `web`, `api`, `fabric-gateway`, `ai-agents`; multi-stage builds, distroless runtime, non-root.
- **Kubernetes** runs all stateless apps. **Fabric peers/orderers/CAs** run on K8s using the official Fabric Helm/operator patterns with persistent volumes for ledger data; ordering and peer pods are pinned/anti-affinity'd across nodes/AZs.
- **MongoDB Atlas** (managed, multi-AZ replica set) instead of self-hosting — a startup shouldn't run a DB on day one.
- **Object storage** (S3/GCS) for encrypted diploma assets; **KMS** for keys; **Secrets manager** via CSI driver.

### 10.3 Deployment Diagram

```mermaid
flowchart TB
    subgraph Edge
        CDN["CDN / Static (Next.js)"]
        WAF["WAF + Ingress + TLS"]
    end

    subgraph K8s["Managed Kubernetes (multi-AZ)"]
        subgraph AppNS["namespace: app"]
            WEBP["web (SSR) pods + HPA"]
            APIP["api pods + HPA"]
            AIP["ai-agents pods + HPA"]
            FGWP["fabric-gateway pods"]
            REDISP["Redis (managed/HA)"]
        end
        subgraph FabricNS["namespace: fabric"]
            PEERS["peers (PVC)"]
            ORDS["orderers x5 (Raft, PVC)"]
            CAS["Fabric CAs"]
        end
    end

    subgraph Managed["Managed Cloud Services"]
        ATLAS[("MongoDB Atlas (multi-AZ)")]
        OBJ[("Object Storage")]
        KMS["KMS / HSM"]
        SEC["Secrets Manager"]
    end

    subgraph Obs["Observability"]
        LOGS["Loki / CloudWatch"]
        METRICS["Prometheus + Grafana"]
        TRACE["OpenTelemetry + Jaeger"]
    end

    CDN --> WAF --> WEBP --> APIP
    APIP --> FGWP --> PEERS
    FGWP --> ORDS
    FGWP --> CAS
    APIP --> AIP
    APIP --> ATLAS
    APIP --> REDISP
    APIP --> OBJ
    APIP --> KMS
    APIP --> SEC
    K8s --> LOGS
    K8s --> METRICS
    K8s --> TRACE
```

### 10.4 CI/CD Pipeline

```mermaid
flowchart LR
    DEV["Push / PR"] --> CI["CI: lint, typecheck, unit"]
    CI --> CCTEST["Chaincode tests + fabric-samples e2e"]
    CCTEST --> BUILD["Build + scan Docker images"]
    BUILD --> REG["Push to registry"]
    REG --> STG["Deploy to staging (Argo CD / Helm)"]
    STG --> E2E["Integration + contract tests"]
    E2E --> APPROVE{"Manual approval"}
    APPROVE -->|yes| PROD["Progressive deploy to prod (canary)"]
    PROD --> SMOKE["Smoke tests + rollback gate"]
```

- **GitOps** via Argo CD; images promoted by digest. Chaincode lifecycle (`approveformyorg`/`commit`) is a gated, audited pipeline stage. DB migrations run as pre-deploy jobs.

### 10.5 Scaling & HA

- Stateless `web`/`api`/`ai-agents` scale horizontally via **HPA** (CPU + custom queue-depth metrics). Verification is read-heavy and **cached in Redis** with short TTL keyed by `credentialId+statusVersion`.
- Fabric: multiple endorsing peers per org behind service discovery; **5-node Raft** orderer for CFT; peers across AZs.
- MongoDB Atlas multi-AZ replica set with automated failover; read projections can use secondaries.
- Bus: Redis with replicas + Sentinel/managed HA; consumer groups scale consumers independently.

### 10.6 Observability

- **Logs:** structured JSON, correlation/`traceId` propagated from API → gateway → chaincode invocation metadata.
- **Metrics:** Prometheus — issuance latency, endorsement time, verification cache hit rate, AI run duration, bus lag.
- **Tracing:** OpenTelemetry spans across API → Fabric Gateway → AI; Jaeger UI.
- **Alerting:** on endorsement failures, bus DLQ growth, ledger/projection drift, AI high-risk spikes.

### 10.7 Phased Rollout (MVP → Scale)

| Phase | Scope | Topology |
|---|---|---|
| **MVP (0-3 mo)** | 1-2 pilot universities, issuance + QR verification + basic fraud agent | Single-org Fabric (Univ+Platform combined), modular monolith, Atlas shared, Redis Streams, no GraphQL/webhooks |
| **Beta (3-9 mo)** | Multiple universities, employer accounts, full RBAC, audit channel, AI suite | Multi-org Fabric, dedicated Atlas, HPA, observability stack |
| **Scale (9+ mo)** | Many issuers, high verification volume, integrations | Extract Verification + AI into dedicated services, GraphQL read gateway, webhooks, NATS/Kafka if bus pressure, multi-region |

---

## Summary

- **What this document contains:** a complete, opinionated, production-grade architecture for **VeriChain AI** across all 10 requested sections — high-level/container views, service decomposition, MongoDB schemas + ER model, Hyperledger Fabric topology and chaincode design, five sequence diagrams, a full security architecture (RBAC, signing, encryption, STRIDE, trust boundaries), monorepo folder structure, REST API catalog with examples, an event-driven design, and deployment/CI-CD/scaling plans — every section backed by Mermaid diagrams and/or substantial tables.
- **Key architectural decisions:**
  - **On-chain = hashes/commitments + status + audit refs; PII stays off-chain in MongoDB** — enforced at the chaincode schema level.
  - **Modular monolith + two satellites** (Fabric Gateway, AI Orchestration) — fast to ship, cleanly extractable to microservices at scale.
  - **Dual-layer RBAC** (API policy engine + Fabric MSP/OU identity) with **dual endorsement** (`AND(University, Platform)`) for issuance/revocation.
  - **Issuer-signed credentials with KMS/HSM key custody**, SHA-256 hashing + salted commitments for **selective disclosure**, and signed short-lived **JWS QR tokens** that still hit the ledger.
  - **Separate Fabric `audit-channel`** for tamper-proof, append-only audit logs, mirrored to MongoDB for querying.
  - **Redis Streams event bus** (justified for a startup, broker-abstracted) driving **eventual consistency** between ledger and MongoDB, with **AI agents as event subscribers that flag/explain but never mutate ledger truth**.
  - **Managed-first deployment** (K8s + MongoDB Atlas + KMS) with GitOps CI/CD, canary deploys, full observability, and a concrete **MVP → Beta → Scale** rollout.
- **File path:** `C:\Users\Shoppydoo.pk\Downloads\Blockchain ccp\ARCHITECTURE.md`
