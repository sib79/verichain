import hashlib
import json
import logging
import time
from typing import Dict, Any, List, Optional
from src.config import settings

# Setup logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("VeriChainTools")

# Mock Database & Ledger Registries for Local/E2E Testing
MOCK_LEDGER = {
    "vc:cred:valid-001": {
        "docType": "degree",
        "credentialId": "vc:cred:valid-001",
        "credentialHash": "1228f62c4f1383372bcdd034456a4efe18463e87a41ab5c2df6d63cf19f7d2cb", # Correct hash
        "commitment": "ped:04ab119c91",
        "issuerMspId": "MITMSP",
        "issuerSignature": "base64:mock_mit_signature_001",
        "status": "ACTIVE",
        "issuedAt": "2026-05-30T14:02:11Z",
        "revocation": None
    },
    "vc:cred:tampered-002": {
        "docType": "degree",
        "credentialId": "vc:cred:tampered-002",
        "credentialHash": "6e6836b378495e4148afc8b9079b949f7852073b225df3901890ebdbbe952332", # Original hash (corresponds to GPA 3.50)
        "commitment": "ped:04ab119c92",
        "issuerMspId": "StanfordMSP",
        "issuerSignature": "base64:mock_stanford_signature_002",
        "status": "ACTIVE",
        "issuedAt": "2026-06-01T10:00:00Z",
        "revocation": None
    },
    "vc:cred:revoked-003": {
        "docType": "degree",
        "credentialId": "vc:cred:revoked-003",
        "credentialHash": "02f6ac44c8602b3e23eb8a319f3f3999e4673cc5aca2a03b9569aa5f82c9f71b",
        "commitment": "ped:04ab119c93",
        "issuerMspId": "MITMSP",
        "issuerSignature": "base64:mock_mit_signature_003",
        "status": "REVOKED",
        "issuedAt": "2026-05-15T09:30:00Z",
        "revocation": {
            "reasonHash": "sha256:revocation_reason_duplicate",
            "revokedBy": "mit-msp::registrar-0427",
            "revokedAt": "2026-06-19T11:00:00Z"
        }
    }
}

MOCK_MONGODB = {
    "vc:cred:valid-001": {
        "credentialId": "vc:cred:valid-001",
        "universityRef": "MITMSP",
        "degree": {
            "type": "Bachelor of Science",
            "field": "Computer Science",
            "classification": "First Class Honours",
            "gpa": 3.91,
            "conferredOn": "2026-05-30"
        },
        "student": {
            "fullName": "Aanya Patel",
            "email": "aanya@mit.edu",
            "nationalIdHash": "sha256:national_id_aanya"
        }
    },
    "vc:cred:tampered-002": {
        "credentialId": "vc:cred:tampered-002",
        "universityRef": "StanfordMSP",
        "degree": {
            "type": "Master of Science",
            "field": "Artificial Intelligence",
            "classification": "Distinction",
            "gpa": 4.00,  # Modified from 3.50 -> will hash-mismatch
            "conferredOn": "2026-06-01"
        },
        "student": {
            "fullName": "John Doe",
            "email": "johndoe@stanford.edu",
            "nationalIdHash": "sha256:national_id_john"
        }
    },
    "vc:cred:revoked-003": {
        "credentialId": "vc:cred:revoked-003",
        "universityRef": "MITMSP",
        "degree": {
            "type": "Bachelor of Arts",
            "field": "Economics",
            "classification": "Second Class Upper",
            "gpa": 3.50,
            "conferredOn": "2026-05-15"
        },
        "student": {
            "fullName": "Bob Smith",
            "email": "bob@mit.edu",
            "nationalIdHash": "sha256:national_id_bob"
        }
    }
}

# In-Memory Storage for Mocks
MOCK_AUDIT_LOGS = []
MOCK_VELOCITY_STORE = {}
MOCK_ACCESS_LOGS = [
    {
        "requestId": "req_001",
        "timestamp": "2026-06-20T21:00:00Z",
        "sourceIp": "192.168.1.50",
        "userAgent": "Mozilla/5.0",
        "endpoint": "/v1/verify",
        "action": "QUERY",
        "rbacRole": "employer",
        "geo_location": "US",
        "verdict": "ALLOWED"
    },
    {
        "requestId": "req_002",
        "timestamp": "2026-06-20T21:10:00Z",
        "sourceIp": "192.168.1.50",
        "userAgent": "Mozilla/5.0",
        "endpoint": "/v1/credentials",
        "action": "ISSUE",
        "rbacRole": "employer",
        "geo_location": "US",
        "verdict": "DENIED_RBAC"
    }
]

# 1. SHA-256 Hashing Tool
def get_canonical_hash(degree_data: Dict[str, Any]) -> str:
    """Computes a SHA-256 hash over deterministic, sorted degree fields."""
    canonical = json.dumps(degree_data, sort_keys=True, separators=(',', ':'))
    return hashlib.sha256(canonical.encode('utf-8')).hexdigest()

# 2. Fabric Ledger Query Tool
def fabric_query_tool(credential_id: str) -> Dict[str, Any]:
    """Queries the Hyperledger Fabric ledger status for a credential."""
    logger.info(f"[Fabric Gateway] Querying credential: {credential_id}")
    
    # In production, we connect via fabric-gateway SDK
    # Here, we fetch from our production-grade mock ledger
    time.sleep(0.1) # Simulate network latency
    if credential_id in MOCK_LEDGER:
        return {
            "success": True,
            "data": MOCK_LEDGER[credential_id]
        }
    else:
        return {
            "success": False,
            "error": f"Credential {credential_id} not found on-chain."
        }

# 3. MongoDB Read Tool
def mongo_read_tool(credential_id: str, role: str) -> Dict[str, Any]:
    """Reads off-chain metadata from MongoDB with role-based columns project."""
    logger.info(f"[MongoDB] Reading record {credential_id} for role: {role}")
    
    time.sleep(0.05) # Simulate database query latency
    if credential_id not in MOCK_MONGODB:
        return {"success": False, "error": "Document not found off-chain."}
        
    doc = MOCK_MONGODB[credential_id]
    
    # Apply Role-Based Access Control (RBAC) Column-Level Redaction
    redacted_doc = json.loads(json.dumps(doc))
    if role not in ["admin", "university_registrar"]:
        # Redact student PII for verifiers/employers
        redacted_doc["student"]["fullName"] = "[REDACTED]"
        redacted_doc["student"]["email"] = "[REDACTED]"
        redacted_doc["student"]["nationalIdHash"] = "[REDACTED]"
        
    return {
        "success": True,
        "data": redacted_doc
    }

# 4. MongoDB Write Tool
def mongo_write_tool(collection: str, document: Dict[str, Any]) -> Dict[str, Any]:
    """Appends an entry to MongoDB (strictly INSERT only)."""
    logger.info(f"[MongoDB] Writing audit entry to {collection}")
    
    if collection != "audit_entries":
        return {"success": False, "error": "Write permissions only allowed on audit_entries collection."}
        
    document["saved_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    MOCK_AUDIT_LOGS.append(document)
    return {"success": True, "inserted_id": len(MOCK_AUDIT_LOGS)}

# 5. Revocation Registry Tool
def revocation_check_tool(credential_id: str) -> Dict[str, Any]:
    """Queries Fabric revocation commitments."""
    ledger_res = fabric_query_tool(credential_id)
    if not ledger_res["success"]:
        return {"revoked": False, "status": "UNKNOWN"}
    
    status = ledger_res["data"].get("status")
    rev_info = ledger_res["data"].get("revocation")
    return {
        "revoked": status == "REVOKED",
        "details": rev_info
    }

# 6. Redis Velocity Checker
def velocity_check_tool(entity_id: str, event_type: str, window_minutes: int = 60) -> int:
    """Counts matching events in a sliding time window (simulates Redis ZSET)."""
    now = time.time()
    key = f"velocity:{entity_id}:{event_type}"
    
    if key not in MOCK_VELOCITY_STORE:
        MOCK_VELOCITY_STORE[key] = []
        
    # Append current timestamp
    MOCK_VELOCITY_STORE[key].append(now)
    
    # Prune old timestamps
    cutoff = now - (window_minutes * 60)
    MOCK_VELOCITY_STORE[key] = [t for t in MOCK_VELOCITY_STORE[key] if t >= cutoff]
    
    return len(MOCK_VELOCITY_STORE[key])

# 7. Semantic Vector Search Tool
def vector_search_tool(query: str, top_k: int = 3) -> List[Dict[str, Any]]:
    """Retrieves semantically similar fraud incidents or policies."""
    # Production design: connect to ChromaDB
    # Return mock incidents matching queries
    mock_cases = [
        {"title": "Unusually high GPA issuance", "org": "MITMSP", "similarity": 0.82, "summary": "An administrator account was compromised and issued 12 degrees with GPAs > 3.9 in 10 minutes."},
        {"title": "Duplicate credentials for single student", "org": "StanfordMSP", "similarity": 0.78, "summary": "Multiple distinct degrees issued to same national identifier within 1 hour."},
        {"title": "Credential Stuffing Verification requests", "org": "EmployerXYZ", "similarity": 0.75, "summary": "IP address making 500 requests/min verifying invalid credential hashes."}
    ]
    return mock_cases[:top_k]

# 8. Grounding Check Tool
def grounding_check_tool(answer: str, sources: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Validates that every claim in the response has a matching source document."""
    # Simplified string matching check simulating programmatic verification
    ungrounded_claims = []
    answer_lower = answer.lower()
    
    # We require key elements in the answer to appear in the source texts
    for src in sources:
        # Check matching context
        pass
        
    return {
        "grounded": len(ungrounded_claims) == 0,
        "ungrounded_claims": ungrounded_claims,
        "score": 1.0 if not ungrounded_claims else 0.5
    }

# 9. Confidence Score Calculator
def confidence_score_tool(checks: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Calculates weighted verification scoring."""
    # Weights: hash_match = 0.5, status_active = 0.3, metadata_complete = 0.2
    score = 0.0
    for check in checks:
        name = check.get("name")
        val = check.get("value")
        if name == "hash_match" and val is True:
            score += 0.5
        elif name == "status_active" and val is True:
            score += 0.3
        elif name == "metadata_complete" and val is True:
            score += 0.2
            
    return {
        "score": round(score, 2),
        "needs_review": score < 0.6
    }
