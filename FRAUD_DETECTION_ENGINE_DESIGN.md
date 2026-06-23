# Cybersecurity Architecture Specification: AI-Powered Academic Credential Fraud Detection Engine

**Platform Version:** v2.0-Enterprise  
**Target Audience:** Government Ministries of Education, Accredited Universities, High-Trust Employer Verification Hubs  
**Status:** Architecture Blueprint (Approved)  

---

## 1. Executive Summary & Design Goals

Academic credential fraud undermines trust in higher education, professional licensing, and public administration. Traditional verification relies on manual verification letters or centralized databases that represent single points of failure and are prone to administrative tampering. Modern fraud vectors have escalated to sophisticated PDF modifications, credential-mill websites resembling legitimate universities (typo-squatting), duplicate degree registration hijacking, metadata altering, and compromised registrar credentials.

This document specifies the **AI-Powered Academic Credential Fraud Detection Engine** (VeriChain AI Fraud Engine). The engine is designed to operate on a zero-trust model as a satellite service to a private, permissioned **Hyperledger Fabric 2.5** ledger (acting as the immutable cryptographically anchored source of truth) and a read-optimized off-chain **MongoDB** database.

### Core Design Principles
1. **On-Chain Proof, Off-Chain Data:** Personal Identifiable Information (PII) is kept strictly off-chain to maintain GDPR/FERPA compliance. Only cryptographic commitments and status hashes are stored on the blockchain.
2. **AI is Advisory, Cryptography is Absolute:** AI agents flag anomalies, perform semantic triage, and explain fraud vectors to human administrators. However, they cannot overwrite cryptographic ledger records.
3. **Defense in Depth:** The architecture enforces multiple layers of verification—from low-level byte-forensics on PDF files to statistical modeling of issuance behaviors and multi-agent LangGraph evaluation.
4. **Explainable AI (XAI):** Any flagged anomaly or high risk score must be accompanied by trace logs, deterministic rule violations, and a natural language justification grounded only in verified database records.

---

## 2. The 7 Core Fraud Vectors & Detection Algorithms

The Fraud Engine integrates seven specialized detector modules. Each detector assesses a specific vector, generating a localized risk rating ($s_i \in [0, 1]$) and a confidence score ($c_i \in [0, 1]$).

```mermaid
graph TD
    subgraph Input Credentials
        PDF[Raw PDF Document]
        META[Metadata Record JSON]
        REQ[Access Request Context]
    end

    subgraph Forensic Pipeline
        M1[PDF Analyzer]
        M2[Fake University Detector]
        M3[Duplicate Degree Scanner]
        M4[Metadata Tampering Detector]
        M5[Revocation Verifier]
        M6[Issuance Pattern Detector]
        M7[Access Monitor]
    end

    PDF --> M1
    PDF --> M2
    META --> M2
    META --> M3
    META --> M4
    META --> M5
    META --> M6
    REQ --> M7

    subgraph Evaluation
        RE[Risk Engine: Weighted Aggregation]
        LG[LangGraph Multi-Agent Reasoning]
    end

    M1 & M2 & M3 & M4 & M5 & M6 & M7 --> RE
    RE --> LG
    LG --> Out[Fraud Report & Risk Score]
end
```

---

### Module 1: Modified PDF Forensics (`PDFAnalyzer`)

**Vector:** Unauthorized altering of a valid degree certificate (e.g., editing names, grades, or dates in Adobe Acrobat).

#### Multi-Layer Forensic Pipeline
*   **Layer 1 (Raw Byte Integrity):** Computes $\text{SHA-256}(\text{PDF\_bytes})$ and queries the Fabric ledger. A match guarantees absolute integrity. A mismatch triggers higher-level forensic scans.
*   **Layer 2 (Text Representation Hash):** Extracts structural text using `pdfplumber`, strips whitespace, and computes a normalized text-content hash $\text{SHA-256}(\text{Text\_Content})$. This is compared against the off-chain metadata projection.
*   **Layer 3 (Metadata and Revision Analysis):** Reads the PDF's XMP (Extensible Metadata Platform) and Document Information Dictionary (DocInfo) using `pikepdf`.
    *   *Indicator 1:* If Modification Date (`/ModDate`) exists and is greater than the Creation Date (`/CreationDate`) by more than 300 seconds, the file was modified post-generation.
    *   *Indicator 2:* Check the `/Producer` and `/Creator` tags. Flag suspicious tools (e.g., `ilovepdf`, `smallpdf`, `pdfedit`, `ghostscript` re-generations, or empty strings).
*   **Layer 4 (Font Fingerprinting):** Scans the PDF page objects for font declarations. If the university's standard template uses *Garamond* and *Helvetica-Bold*, but the document contains *Arial* or *Calibri* embedded in specific bounding boxes (detected via page character arrays), it flags a font anomaly.
*   **Layer 5 (File Size and Heuristics):** Flat image-only PDFs claiming to contain structured text are marked as high risk (indicating a scanned paper diploma modified in Photoshop and re-saved).

#### Algorithm: PDF Forensic Scoring
```python
def analyze_pdf_integrity(pdf_bytes, expected_hash, known_fonts, expected_text_hash=None):
    risk_score = 0.0
    confidence = 1.0
    flags = []
    
    if not pdf_bytes:
        return {"risk": 0.0, "confidence": 0.3, "flags": ["NO_PDF_PROVIDED"]}
        
    # Layer 1: Cryptographic Byte Hash
    actual_hash = sha256(pdf_bytes)
    if actual_hash != expected_hash:
        risk_score += 0.50
        flags.append("PDF_BYTE_HASH_MISMATCH")
        
    # Layer 2: Text Hash (if available)
    if expected_text_hash:
        text_content = extract_normalized_text(pdf_bytes)
        text_hash = sha256(text_content)
        if text_hash != expected_text_hash:
            risk_score += 0.25
            flags.append("PDF_TEXT_HASH_MISMATCH")
            
    # Layer 3: Metadata Revision check
    metadata = extract_pdf_metadata(pdf_bytes)
    if metadata.mod_date and metadata.creation_date:
        if (metadata.mod_date - metadata.creation_date).total_seconds() > 300:
            risk_score += 0.15
            flags.append("PDF_POST_GENERATION_MODIFIED")
    if metadata.producer.lower() in BLACKLISTED_PRODUCERS:
        risk_score += 0.10
        flags.append(f"SUSPICIOUS_PDF_PRODUCER:{metadata.producer}")
        
    # Layer 4: Font validation
    detected_fonts = extract_pdf_fonts(pdf_bytes)
    if not set(detected_fonts).issubset(set(known_fonts)):
        risk_score += 0.10
        flags.append("UNSANCTIONED_FONTS_DETECTED")
        
    return {
        "risk": min(1.0, risk_score),
        "confidence": confidence,
        "flags": flags
    }
```

---

### Module 2: Fake University & Accreditation Registry (`FakeUniversityDetector`)

**Vector:** A student presents a credential issued by a non-existent university or a "credential mill" designed to impersonate a legitimate one (typo-squatting).

#### Logic & Algorithms
*   **Exact Matching:** The issuer name, domain, and Hyperledger Fabric Membership Service Provider (MSP) ID are queried against a hardened, government-maintained registry of accredited institutions (`KnownUniversityRegistry`).
*   **Fuzzy Levenshtein Distance:** Prevents typo-squatting (e.g., "Stanford University" vs. "Stanferd University"). Calculates distance $D(s_{input}, s_{registry})$.
    *   If $1 \le D(s_{input}, s_{registry}) \le 3$, typosquatting is flagged.
*   **Token-Based Naive Bayes Classification:** Uses a prior probability model trained on known credential mills (e.g., terms like "Virtual", "Online Academy", "Universal Accredited", "School of Excellence" combined with generic geographic tags) to estimate fake probability:
    $$P(\text{Fake} \mid \text{Tokens}) = \frac{P(\text{Tokens} \mid \text{Fake}) \cdot P(\text{Fake})}{P(\text{Tokens})}$$
*   **Domain & Registrar Mapping:** The domain extracting from the verification request (or OIDC redirection) is mapped against domain patterns. E.g., `mit.edu` is valid; `mit-educational-portal.com` triggers immediate failure.

---

### Module 3: Duplicate Degree ID Scanner (`DuplicateScanner`)

**Vector:** Re-use of a valid, previously registered credential ID for a different student or the issuance of the same credential multiple times.

#### Logic & Algorithms
*   **Bloom Filter Pre-Screen:** An in-memory, concurrent Scalable Bloom Filter ($P_{FP} < 0.001$) is checked to immediately determine if the `credentialId` has been observed before. If the Bloom filter returns `True`, the engine escalates to a database read (since Bloom filters have no false negatives, a `False` output guarantees the ID is new, avoiding unnecessary DB latency).
*   **Cross-Organization ID Collision:** If the `credentialId` exists in the ledger, but the submitting organization's MSP ID does not match the original issuer's MSP ID, it flags a `CROSS_ORG_ID_COLLISION` (Critical Risk).
*   **Semantic Holder-Degree Hashing:** Computes a unique deterministic signature over the holder's personal identity and degree properties:
    $$\text{SemanticHash} = \text{SHA-256}(\text{Normalized}(\text{HolderFullName}) \parallel \text{Normalized}(\text{DegreeType}) \parallel \text{Normalized}(\text{Major}))$$
    If this semantic hash matches an existing record but has a different `credentialId`, it flags a duplicate degree issuance to the same individual.
*   **Temporal Duplicates:** Flags if the same university issues the exact same credential key multiple times within a 48-hour window (indicates integration retry failures or registrar session hijacking).

---

### Module 4: Metadata Tampering Detector (`MetadataTamperingDetector`)

**Vector:** Malformed payloads, impossible date configurations, or mismatching numeric systems (e.g., GPAs exceeding maximum scales).

#### Validation Rules
1.  **Required Field Invariance:** Asserts structural presence of `credentialId`, `issuerMspId`, `issuedAt`, `status`, and `credentialHash` as mandated by the W3C Verifiable Credentials Data Model.
2.  **Temporal Date Paradox:**
    *   $\text{issuedAt} > \text{CurrentTime} \implies$ Future Date Paradox (Critical Alert)
    *   $\text{issuedAt} < \text{UniversityFoundingYear} \implies$ Historical Anachronism (Critical Alert)
3.  **GPA Numeric Bound Constraint:** Enforces scaling validation:
    *   US Scale: $0.0 \le \text{GPA} \le 4.0$
    *   European Scale: $0 \le \text{GPA} \le 10$ or UK classifications (First Class, Upper Second, etc.).
    *   Any out-of-bounds value (e.g., GPA = 4.2 on a 4.0 scale) raises a tampering risk.
4.  **Cryptographic Signature Structure:** Validates that `issuerSignature` uses the prefix `base64:` and represents a structurally valid Ed25519 signature payload.

---

### Module 5: On-Chain Revocation Verifier (`RevocationVerifier`)

**Vector:** A student presents a credential that was issued legitimately but has since been revoked due to academic dishonesty, non-payment, or administrative error.

#### Logic & Algorithms
*   **Ledger Status State Machine:** Queries the Hyperledger Fabric world state. The ledger record is the authoritative state machine.
```
           +-----------+        revokeDegree()        +-------------+
           |  ACTIVE   | ---------------------------> |   REVOKED   |
           +-----------+                              +-------------+
```
*   **Commitment Verification:** Verifies the cryptographic commitment using the salt stored in off-chain secret storage. If the presented verification parameters fail to reconstruct the commitment hash registered on-chain, it indicates a revoked status bypass attempt.
*   **Revocation Hash Match:** If revoked, the engine retrieves the `reasonHash` from the ledger, decrypts the reason from MongoDB Private Data Collections, and reports the justification.

---

### Module 6: Suspicious Issuance Pattern Detector (`IssuancePatternDetector`)

**Vector:** Inside threat actor (compromised registrar account) issuing fake degrees, or an automated script spawning credentials.

#### Heuristics & Anomaly Scoring
*   **Rolling Velocity Analysis:** Uses Redis Sorted Sets (`ZSET`) to count issuances per university MSP ID over rolling 1-hour and 24-hour windows.
    *   Threshold: If $V_{1h} > \mu_{1h} + 3\sigma_{1h}$ (where $\mu$ is the historic mean and $\sigma$ is the standard deviation for that university's issuance rate), it flags an issuance spike.
*   **Cohort GPA Distribution Outliers:** If a university registrar issues a batch of degrees where the average GPA is $\ge 3.95$ for a class of more than 20 students, it flags a cohort distribution anomaly (statistical outlier compared to the historically validated GPA distribution curves).
*   **Out-of-Hours Issuance:** Issuances occurring between 22:00 and 05:00 local university timezone raise the anomalous issuance indicator.

---

### Module 7: Unauthorized Access & Verification Monitor (`AccessMonitor`)

**Vector:** External attackers attempting to harvest student data (credential stuffing) or brute-force guess credential hashes.

#### Security Analytics
*   **Brute-Force Verification Detection:** Tracks the number of failed verification requests (non-existent IDs or hash mismatches) from a single source IP address or client API Key.
    *   Threshold: $>10$ failed requests within 5 minutes results in IP rate-limiting and flags an active attack vector.
*   **RBAC Privilege Mismatch:** Flags if an account with `employer` role attempts to invoke endpoints reserved for `university_registrar` (e.g., probing `/v1/credentials` write endpoints).
*   **Geographical Improbability (Velocity Shift):** Flags if a registrar logs in and submits a transaction from New York, and 10 minutes later makes a request from Tokyo (indicates credentials sharing or session theft).

---

## 3. Risk & Confidence Scoring Systems

The engine outputs two primary metrics: the **Risk Score ($S_{risk}$)** and the **Confidence Score ($C_{conf}$)**.

### Mathematical Formulation: Risk Score ($S_{risk}$)

The Risk Score represents the probability and severity of fraud. It is calculated as a weighted sum of the individual risk outputs from the 7 active detection modules:

$$S_{risk} = \min\left(1.0, \sum_{i=1}^{7} w_i \cdot s_i\right)$$

Where:
*   $s_i \in [0.0, 1.0]$ is the raw risk output of module $i$.
*   $w_i \in [0.0, 1.0]$ is the assigned architectural weight of module $i$, representing its severity.

#### Default Weight Distribution Matrix ($\sum w_i = 1.60$, scaled to a max of $1.0$)
| Module ($i$) | Detector Description | Weight ($w_i$) | Architectural Justification |
| :--- | :--- | :---: | :--- |
| **$s_1$** | Modified PDF Forensics | $0.35$ | High frequency; PDF alterations are the primary fraud vector. |
| **$s_2$** | Fake University Detector | $0.25$ | High severity; fake institutions bypass cryptographic checks. |
| **$s_3$** | Duplicate Degree ID Scanner | $0.25$ | Critical; double-issuance indicates database or key compromise. |
| **$s_4$** | Metadata Tampering Detector | $0.20$ | Moderate; detects validation bypassing and structural anomalies. |
| **$s_5$** | Revocation Verifier | $0.30$ | Critical; prevents the use of compromised or canceled degrees. |
| **$s_6$** | Suspicious Issuance Patterns | $0.15$ | Low-medium; detects operational anomalies and insider threats. |
| **$s_7$** | Access Monitor Anomalies | $0.10$ | Low; tracks platform abuse and brute-force probing. |

---

### Mathematical Formulation: Confidence Score ($C_{conf}$)

The Confidence Score reflects the completeness and reliability of the data evaluated. If critical documents (such as the original PDF) are missing, or if the Fabric ledger is unavailable, the confidence in the verification verdict drops.

$$C_{conf} = \prod_{j=1}^{m} c_j$$

Where $c_j \in [0.1, 1.0]$ represents the availability coefficient of critical verification vectors:

*   **$c_1$ (PDF Payload Availability):** $1.0$ if the raw PDF is provided for byte-level analysis; $0.3$ if verification is run only on metadata parameters.
*   **$c_2$ (Ledger Connection State):** $1.0$ if the Fabric Ledger is online and queryable; $0.1$ if the ledger is unreachable (forces immediate degradation).
*   **$c_3$ (Metadata Completeness):** $1.0$ if all MongoDB schema projections are present; $0.7$ if partial fields are missing.
*   **$c_4$ (Accreditation Source State):** $1.0$ if the government registry is queryable; $0.8$ if matching relies on local cache.

---

### Risk Classification Thresholds

The aggregate score determines the system action and routing:

```
+------------------------------------+--------------------------+-------------------------------------+
| Risk Score (S_risk)                | Classification Category  | System Action                       |
+------------------------------------+--------------------------+-------------------------------------+
| 0.00 - 0.49                        | LOW RISK                 | Auto-verify; log transaction.       |
| 0.50 - 0.74                        | MEDIUM RISK              | Flag for manual verification review.|
| 0.75 - 1.00                        | HIGH RISK                | Auto-block; alert security admins.  |
+------------------------------------+--------------------------+-------------------------------------+
```

---

## 4. Database Schema & Projections

MongoDB acts as the read-optimized projection store. PII is encrypted at the field level. Below are the complete JSON Schema specifications for the database collections.

### Collection 1: `credentials` (Degree and Holder Data)
```json
{
  "$jsonSchema": {
    "bsonType": "object",
    "required": ["credentialId", "credentialHash", "commitment", "universityRef", "studentRef", "degree", "status", "createdAt"],
    "properties": {
      "credentialId": { "bsonType": "string", "pattern": "^vc:cred:[a-f0-9]{12,64}$" },
      "credentialHash": { "bsonType": "string", "pattern": "^[a-f0-9]{64}$" },
      "commitment": { "bsonType": "string" },
      "salt": { "bsonType": "string" }, 
      "universityRef": { "bsonType": "objectId" },
      "studentRef": { "bsonType": "objectId" },
      "degree": {
        "bsonType": "object",
        "required": ["type", "field", "gpa", "gpa_scale", "conferredOn"],
        "properties": {
          "type": { "bsonType": "string" },
          "field": { "bsonType": "string" },
          "classification": { "bsonType": "string" },
          "gpa": { "bsonType": "double" },
          "gpa_scale": { "bsonType": "string", "enum": ["4.0_US", "10.0_EU", "UK_Class"] },
          "conferredOn": { "bsonType": "string", "pattern": "^\\d{4}-\\d{2}-\\d{2}$" },
          "diplomaAssetKey": { "bsonType": "string" }
        }
      },
      "status": { "bsonType": "string", "enum": ["ACTIVE", "REVOKED", "SUSPENDED", "EXPIRED"] },
      "onChainRef": {
        "bsonType": "object",
        "required": ["channel", "chaincode", "key", "txId", "blockNumber"],
        "properties": {
          "channel": { "bsonType": "string" },
          "chaincode": { "bsonType": "string" },
          "key": { "bsonType": "string" },
          "txId": { "bsonType": "string" },
          "blockNumber": { "bsonType": "long" }
        }
      },
      "createdAt": { "bsonType": "date" }
    }
  }
}
```

### Collection 2: `aiAgentRuns` (Forensic Logs)
```json
{
  "$jsonSchema": {
    "bsonType": "object",
    "required": ["graphName", "trigger", "credentialId", "riskLevel", "score", "findings", "durationMs", "createdAt"],
    "properties": {
      "graphName": { "bsonType": "string" },
      "trigger": { "bsonType": "string" },
      "credentialId": { "bsonType": "string" },
      "riskLevel": { "bsonType": "string", "enum": ["LOW", "MEDIUM", "HIGH"] },
      "score": { "bsonType": "double" },
      "findings": {
        "bsonType": "array",
        "items": {
          "bsonType": "object",
          "required": ["detector", "passed", "risk_contribution", "flags"],
          "properties": {
            "detector": { "bsonType": "string" },
            "passed": { "bsonType": "boolean" },
            "risk_contribution": { "bsonType": "double" },
            "flags": { "bsonType": "array", "items": { "bsonType": "string" } },
            "details": { "bsonType": "object" }
          }
        }
      },
      "durationMs": { "bsonType": "int" },
      "createdAt": { "bsonType": "date" }
    }
  }
}
```

### Collection 3: `accessLogs` (Audit Monitoring)
```json
{
  "$jsonSchema": {
    "bsonType": "object",
    "required": ["requestId", "timestamp", "sourceIp", "userAgent", "clientRef", "endpoint", "action"],
    "properties": {
      "requestId": { "bsonType": "string" },
      "timestamp": { "bsonType": "date" },
      "sourceIp": { "bsonType": "string" },
      "userAgent": { "bsonType": "string" },
      "clientRef": { "bsonType": "objectId" },
      "endpoint": { "bsonType": "string" },
      "action": { "bsonType": "string" },
      "rbacRole": { "bsonType": "string" },
      "requestPayloadHash": { "bsonType": "string" },
      "verdict": { "bsonType": "string", "enum": ["ALLOWED", "DENIED_RBAC", "DENIED_RATE_LIMIT"] }
    }
  }
}
```

---

## 5. Data Flows & Sequence Diagrams

### Ingestion, Issuance & Real-Time Fraud Triage
The process of issuing a credential invokes synchronous ledger creation, followed by asynchronous event-driven multi-agent fraud screening.

```mermaid
sequenceDiagram
    autonumber
    actor Registrar as University Registrar
    participant API as API Gateway (Node.js)
    participant Fabric as Fabric Gateway
    participant DB as MongoDB
    participant Bus as Redis Streams Bus
    participant AI as AI Orchestration (LangGraph)

    Registrar->>API: POST /v1/credentials (Degree Data, Auth JWT)
    API->>API: Evaluate Auth & RBAC (Role = university_registrar)
    API->>API: Compute SHA-256 Hash & Salted Commitment
    API->>Fabric: submitTransaction("issueDegree", Hash, Commitment)
    Fabric-->>API: returns TxID, BlockNumber, Event
    API->>DB: insertOne(Credential Document + TxID)
    API->>Bus: XADD fabric.events (DegreeIssued, credentialId)
    API-->>Registrar: 201 Created (credentialId, TxID)
    
    Note over Bus, AI: Asynchronous Processing Loop
    Bus-->>AI: Read event (DegreeIssued)
    AI->>AI: Execute Multi-Agent Fraud Screening Graph
    AI->>DB: insertOne(aiAgentRuns Audit Logs)
    alt Risk Score >= 0.75 (HIGH)
        AI->>Bus: XADD admin.alerts (RiskFlagged Event)
    end
```

---

### Verification Flow & Risk Assessment
When a verifier scans a credential QR code, the verification process recalculates the cryptographic commitments and executes the fraud engine check.

```mermaid
sequenceDiagram
    autonumber
    actor Verifier as Employer / Verifier
    participant API as API Gateway (Node.js)
    participant DB as MongoDB
    participant Fabric as Fabric Gateway
    participant FE as Fraud Engine (Python)

    Verifier->>API: POST /v1/verify (Disclosed Payload, Salt)
    API->>API: Recompute presentedHash
    API->>Fabric: evaluateTransaction("verifyDegree", ID, presentedHash)
    Fabric-->>API: Return {exists, hashMatch, statusActive}
    API->>DB: Log Verification Request
    API->>FE: invoke_screening_graph(payload)
    FE->>FE: Evaluate PDF, duplicates, patterns, and access anomalies
    FE-->>API: Return {RiskScore, ConfidenceScore, Explanation}
    API-->>Verifier: 200 OK (Verdict, Details, Explainable Narrative)
```

---

## 6. AI Workflows (LangGraph Multi-Agent Runtime)

The fraud engine uses the **Supervisor-Specialist** design pattern to coordinate specialized analysis tasks across multiple agents.

```mermaid
flowchart TD
    subgraph Orchestrator
        SUP[Supervisor Agent]
    end

    subgraph Specialists
        VA[Verification Agent]
        FDA[Fraud Detection Agent]
        AA[Audit Agent]
        RA[Reporting Agent]
        NLQ[NL Query Agent]
    end

    subgraph Data Layer
        MDB[("MongoDB")]
        LEDGER[("Hyperledger Fabric")]
        VEC[("Vector Store (Chroma)")]
    end

    SUP -->|Dispatch Tasks| VA & FDA & AA & RA & NLQ
    VA -->|Read| MDB & LEDGER
    FDA -->|Read / Pattern Query| MDB & LEDGER & VEC
    AA -->|Write Audit Logs| MDB
    RA -->|Read / Summarize| MDB & LEDGER
    NLQ -->|RAG Query| VEC & MDB
```

### Specialist Agent Responsibilities & Actions
1.  **Supervisor Agent:** Receives event payloads from Redis Streams. Decodes the event metadata, verifies the requester's RBAC claims, plans the required forensic runs, triggers specialists in parallel using LangGraph `Send` functions, and aggregates the findings.
2.  **Verification Agent:** Connects to the Hyperledger Fabric Gateway and MongoDB. Performs cryptographic checks, computes metadata hash matches, and evaluates status flags.
3.  **Fraud Detection Agent:** Runs duplicate scanners, checks Bloom filters, performs sliding-window velocity checks, and looks up historical incident patterns in ChromaDB.
4.  **Audit Agent:** The only agent with write authorization. Writes structured, tamper-evident audit records into the `audit_entries` MongoDB collection.
5.  **Reporting Agent:** Compiles monthly compliance reports, cross-references transaction counts, and generates formatted reports.
6.  **NL Query Agent (NLQ):** Translates questions (e.g., "Why was credential vc:cred:002 flagged?") into database queries, retrieves raw findings, and generates grounded, citation-backed answers.

---

### LLM Routing & Fallback Execution Logic
To ensure high availability in production, the engine implements a multi-stage fallback strategy. If a commercial API is unavailable or rate-limited, the system degrades gracefully rather than failing entirely.

```
[Trigger Event]
       │
       ▼
┌──────────────┐
│  OpenAI      │ ── (Success) ──> [Return LLM Output]
│  GPT-4o      │
└──────────────┘
       │
  (HTTP 429 / 500 / Timeout > 8s)
       │
       ▼
┌──────────────┐
│  Anthropic   │ ── (Success) ──> [Return LLM Output]
│  Claude 3.5  │
└──────────────┘
       │
  (Connection Failure / Timeout > 15s)
       │
       ▼
┌──────────────┐
│Deterministic │
│Rule-Based    │ ── (Output marked as [DEGRADED_MODE]) ──> [Return Core Forensic Metrics]
│Fallback      │
└──────────────┘
```

---

## 7. Security Architecture & Threat Modeling

### Cryptographic Signing & HSM Pipeline
All signature operations for credential issuance use the university's private signing key. This key is custodied in a cloud-based **Hardware Security Module (HSM)** or Key Management Service (KMS) conforming to FIPS 140-2 Level 3.
*   The raw private key is never loaded into the application gateway memory.
*   The gateway requests the KMS to perform a sign operation over the computed `credentialHash`.
*   The resulting signature is stored in the ledger state under the field `issuerSignature`. It can be validated by anyone using the university's public key certificate registered on the platform.

```
┌─────────────────┐             Sign Request              ┌────────────────────────┐
│  API/App Zone   | ────────────────────────────────────> |   Cloud KMS / HSM      │
│                 |                                       | (FIPS 140-2 Level 3)   │
│                 | <──────────────────────────────────── |                        │
│                 |           Digital Signature           | Raw private keys       │
└─────────────────┘                                       | never leave boundaries │
                                                          └────────────────────────┘
```

### Client-Side Field-Level Encryption (CSFLE)
To ensure FERPA and GDPR compliance, sensitive student PII is encrypted before it is sent to MongoDB. This is implemented via **MongoDB CSFLE**:
*   The API gateway retrieves the data key from HashiCorp Vault.
*   Fields such as `fullName`, `email`, and `nationalIdHash` are encrypted using AEAD (Authenticated Encryption with Associated Data).
*   Even if the off-chain MongoDB storage is compromised, the encrypted fields remain unreadable without access to the keys managed in Vault.

---

### Threat Model Matrix (STRIDE)

| Threat Category | Description | Specific Mitigation |
| :--- | :--- | :--- |
| **Spoofing** | Compromised user key attempts to issue a fake university credential. | Dual-endorsement policy: Fabric requires endorsements from both the issuing university MSP and the Platform Org MSP to commit a block. |
| **Tampering** | Attacker edits degree classifications or GPAs in the database. | Cryptographic mismatch check: The verification gateway re-hashes the database record. If it diverges from the on-chain hash, it is flagged as `TAMPERED`. |
| **Repudiation** | An accredited university denies issuing a flagged credential. | Immutable ledger history: All issuances are anchored on the Fabric blockchain, signed by the issuer's certificate. |
| **Information Disclosure** | Unpermitted third party harvests student grade records. | RBAC and Column-level projection: The API gateway redacts PII fields for non-admin requests. |
| **Denial of Service** | Botnet floods the verify endpoint to overwhelm DB nodes. | Rate limiting via Redis: Requests are restricted by IP and API key. |
| **Elevation of Privilege** | An employer account attempts to trigger degree revoking. | Verification at chaincode level: Fabric checkcodes inspect the client's X.509 certificate attributes. |

---

## 8. Explainable AI (XAI) & Fraud Investigation Reports

When a credential is flagged with medium or high risk, the system generates a detailed **Fraud Investigation Report**. This document explains the reasons for the risk score to human administrators.

### Grounding and Hallucination Mitigation (NLQ)
To prevent LLM hallucinations, the Natural Language Query Agent uses a strict grounding pipeline:
1.  **Retrieve Evidence:** The system queries MongoDB and Hyperledger Fabric for the specific credential's audit trail, PDF analysis flags, and access logs.
2.  **Constraint Enforcement:** The system prompt limits the LLM's context: *"You must base your explanation only on the provided facts. Do not assume or extrapolate. If the logs are empty, state that no records were found."*
3.  **Grounding Validation Check:** The agent executes a programmatic validation pass:
    $$\text{Grounding Score} = \frac{\text{Claims matching source documents}}{\text{Total claims in draft response}}$$
    Any response with a score $< 1.0$ is rejected, and the system falls back to a deterministic, template-filled report.

---

### Fraud Investigation Report Template (Markdown/PDF Export Structure)

```markdown
# VERICHAIN AI — FRAUD INVESTIGATION REPORT
Report Generated: 2026-06-20T17:09:00Z  |  Case ID: Case-vc:cred:tampered-002
--------------------------------------------------------------------------------

## 1. EXECUTIVE VERDICT
*   Target Credential ID: vc:cred:tampered-002
*   Evaluated Issuer: StanfordMSP (Registry Match: YES)
*   Subject Name: John Doe (PII Redacted: NO)
*   AGGREGATE RISK SCORE: 0.75 [HIGH RISK]
*   CONFIDENCE SCORE: 1.00 [HIGH CONFIDENCE]
*   CASE STATUS: Escalated to University Registrar / Platform Admin Review

## 2. DETAILED FORENSIC ANOMALY ANALYSIS
*   [CRITICAL] PDF_BYTE_HASH_MISMATCH: The byte-hash of the submitted document does not match the hash committed to the Hyperledger Fabric ledger (Block #10472, Tx: b27e...).
*   [WARNING] METADATA_GPA_OUT_OF_RANGE: The database projection holds a GPA value of 4.00, which diverges from the hash computation derived from the historical ledger commitment (original GPA was 3.50).
*   [INFO] PDF_PRODUCER_VALID: The PDF was generated using Adobe Acrobat. No suspicious software signatures were identified.

## 3. EVIDENCE RECORD SUMMARY
*   On-Chain Commitment Hash: 6e6836b378495e4148afc8b9079b949f7852073b225df3901890ebdbbe952332
*   Computed Presentation Hash: 3a7bd3e2360a4f526c8b9079b949f7852073b225df3901890ebdbbe952332
*   Status: ACTIVE
*   Revocation Flag: FALSE

## 4. SYSTEM RECOMMENDATIONS
1.  Block automatic verification responses for credential `vc:cred:tampered-002`.
2.  Revoke the active status of this key on the ledger due to database tampering.
3.  Suspend the administrative session credentials that modified the GPA record in the off-chain database pending a security audit.
```

---

## 9. Verification & Code Alignment

The current python-based LangGraph multi-agent test suite verifies the functionality of this architecture:

*   **Verification Agent Graph:** Executes the data gathering steps (`fabric_query_tool`, `mongo_read_tool`) and evaluates confidence using `confidence_score_tool`.
*   **Fraud Detection Agent Graph:** Evaluates velocity spikes using `velocity_check_tool` and runs incident trend analysis.
*   **Audit Agent Graph:** Implements the insert-only flow for event tracing and cross-validates records.
*   **NLQ Agent Graph:** Evaluates input queries, enforces role-based access, and performs grounding checks.

All modules conform to the zero-trust design model. They only query the ledger and databases, and do not write transaction blocks directly. This guarantees that ledger integrity is maintained at the blockchain protocol level.
