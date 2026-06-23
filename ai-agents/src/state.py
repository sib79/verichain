from typing import TypedDict, List, Dict, Any, Optional

class VerificationState(TypedDict):
    credential_id: str
    requester_role: str
    requester_org: str
    # Gathered data
    fabric_state: Optional[Dict[str, Any]]
    mongo_metadata: Optional[Dict[str, Any]]
    revocation_status: Optional[Dict[str, Any]]
    # Outputs from checks
    hash_match: Optional[bool]
    confidence_score: float
    verdict: str  # VERIFIED, TAMPERED, REVOKED, NOT_FOUND, NEEDS_REVIEW
    needs_review: bool
    evidence: List[str]
    messages: List[Any]  # LangChain messages for LLM context if needed

class FraudDetectionState(TypedDict):
    event_type: str
    org_id: str
    credential_id: str
    # Data gathered
    velocity_count: int
    structural_anomalies: List[Dict[str, Any]]
    similar_cases: List[Dict[str, Any]]
    # Analysis outputs
    risk_score: float
    risk_level: str  # LOW, MEDIUM, HIGH
    findings: List[str]
    justification: str

class AuditState(TypedDict):
    mode: str  # ingest or query
    event_payload: Optional[Dict[str, Any]]
    credential_id: Optional[str]
    # State flags
    validation_passed: bool
    sequence_number: Optional[int]
    gap_detected: bool
    discrepancy_detected: bool
    # Traces
    audit_trail: List[Dict[str, Any]]
    summary_narrative: str

class ReportingState(TypedDict):
    org_scope: str
    date_range: str
    report_type: str  # daily, weekly, compliance
    # Retrievals
    aggregates: Dict[str, Any]
    chain_counts: Dict[str, Any]
    trends: List[str]
    # Document state
    rendered_document: Optional[str]
    delivered: bool

class NLQState(TypedDict):
    question: str
    user_role: str
    user_org: str
    session_id: str
    # State tracking
    intent: str
    authorized: bool
    retrieval_plan: List[str]
    retrieved_docs: List[Dict[str, Any]]
    draft_answer: str
    grounded: bool
    final_answer: str
    citations: List[str]
    messages: List[Any]

class SupervisorState(TypedDict):
    next_node: str
    task_input: Dict[str, Any]
    task_output: Dict[str, Any]
    messages: List[Any]
