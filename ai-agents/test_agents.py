import logging
import sys
import json
import os

# Bootstrapping: Ensure the script's directory is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from src.consumer import EventConsumer
from src.tools import MOCK_AUDIT_LOGS

# Setup local logs
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("VeriChainTests")

def run_tests():
    logger.info("====================================================")
    logger.info("STARTING VERICHAIN MULTI-AGENT SYSTEM TEST SUITE")
    logger.info("====================================================")
    
    consumer = EventConsumer()
    # Force use_mock true for local verification runs
    consumer.use_mock = True
    
    # ----------------------------------------------------
    # TEST 1: Verification Agent (Valid Credential)
    # ----------------------------------------------------
    logger.info("\n--- TEST 1: Verification Agent (Valid Credential) ---")
    consumer.push_mock_event("verification.requests", {
        "eventType": "VerificationRequested",
        "credentialId": "vc:cred:valid-001",
        "role": "employer",
        "org": "AcmeCorp"
    })
    res = consumer.run_one_iteration()
    assert res["status"] == "success", "Test 1 failed"
    out = res["output"]
    logger.info(f"Verdict: {out['verdict']}")
    logger.info(f"Confidence Score: {out['confidence_score']}")
    assert out["verdict"] == "VERIFIED", f"Expected VERIFIED, got {out['verdict']}"
    assert out["confidence_score"] == 1.0, f"Expected 1.0 confidence, got {out['confidence_score']}"
    assert out["hash_match"] is True
    
    # ----------------------------------------------------
    # TEST 2: Verification Agent (Tampered Credential)
    # ----------------------------------------------------
    logger.info("\n--- TEST 2: Verification Agent (Tampered Credential) ---")
    consumer.push_mock_event("verification.requests", {
        "eventType": "VerificationRequested",
        "credentialId": "vc:cred:tampered-002",
        "role": "employer",
        "org": "AcmeCorp"
    })
    res = consumer.run_one_iteration()
    assert res["status"] == "success", "Test 2 failed"
    out = res["output"]
    logger.info(f"Verdict: {out['verdict']}")
    logger.info(f"Confidence Score: {out['confidence_score']}")
    assert out["verdict"] == "TAMPERED", f"Expected TAMPERED, got {out['verdict']}"
    assert out["hash_match"] is False, "Expected hash mismatch to be caught"
    
    # ----------------------------------------------------
    # TEST 3: Fraud Detection Agent (Velocity Anomalies)
    # ----------------------------------------------------
    logger.info("\n--- TEST 3: Fraud Detection Agent (Velocity Check) ---")
    # Push 6 issuances to exceed the 5-event threshold for Stanford
    for idx in range(6):
        consumer.push_mock_event("fabric.events", {
            "eventType": "DegreeIssued",
            "issuerMspId": "StanfordMSP",
            "credentialId": f"vc:cred:mock-{idx}"
        })
        
    for idx in range(6):
        res = consumer.run_one_iteration()
        out = res["output"]
        
    logger.info(f"Issuance count processed: {out['velocity_count']}")
    logger.info(f"Risk Score: {out['risk_score']}")
    logger.info(f"Risk Level: {out['risk_level']}")
    logger.info(f"Justification: {out['justification']}")
    assert out["velocity_count"] == 6
    assert out["risk_level"] == "MEDIUM", f"Expected MEDIUM risk level for velocity 6, got {out['risk_level']}"
    
    # ----------------------------------------------------
    # TEST 4: Audit Agent (Logging and Tracing)
    # ----------------------------------------------------
    logger.info("\n--- TEST 4: Audit Agent (Ingestion and Query) ---")
    initial_log_count = len(MOCK_AUDIT_LOGS)
    
    # Ingest record
    consumer.push_mock_event("fabric.events", {
        "eventType": "AuditIngest",
        "payload": {
            "credentialId": "vc:cred:valid-001",
            "issuerMspId": "MITMSP"
        }
    })
    res = consumer.run_one_iteration()
    assert res["status"] == "success"
    assert len(MOCK_AUDIT_LOGS) == initial_log_count + 1, "Expected new audit log row to be written"
    
    # Trace trail query
    consumer.push_mock_event("fabric.events", {
        "eventType": "AuditQuery",
        "credentialId": "vc:cred:valid-001"
    })
    res = consumer.run_one_iteration()
    assert res["status"] == "success"
    out = res["output"]
    logger.info(f"Trace Narrative: {out['summary_narrative']}")
    assert len(out["audit_trail"]) == 2, "Expected 2 traces found"
    
    # ----------------------------------------------------
    # TEST 5: Reporting Agent
    # ----------------------------------------------------
    logger.info("\n--- TEST 5: Reporting Agent (KPI generation) ---")
    consumer.push_mock_event("fabric.events", {
        "eventType": "ReportRequested",
        "orgScope": "MITMSP",
        "reportType": "daily"
    })
    res = consumer.run_one_iteration()
    assert res["status"] == "success"
    out = res["output"]
    logger.info("Rendered Document Snippet:")
    print(out["rendered_document"][:200] + "...")
    assert out["delivered"] is True
    assert "VeriChain Compliance Report" in out["rendered_document"]
    
    # ----------------------------------------------------
    # TEST 6: Natural Language Query (NLQ) Agent
    # ----------------------------------------------------
    logger.info("\n--- TEST 6: NLQ Agent (Conversational query) ---")
    consumer.push_mock_event("nlq.requests", {
        "eventType": "NLQRequest",
        "question": "Is credential vc:cred:valid-001 active on-chain?",
        "role": "employer",
        "org": "StanfordMSP",
        "sessionId": "session-001"
    })
    res = consumer.run_one_iteration()
    assert res["status"] == "success"
    out = res["output"]
    logger.info(f"Draft Answer: {out['draft_answer']}")
    logger.info(f"Authorized: {out['authorized']}")
    logger.info(f"Citations: {out['citations']}")
    assert out["authorized"] is True
    assert "vc:cred:valid-001" in out["draft_answer"]
    
    logger.info("====================================================")
    logger.info("ALL TESTS COMPLETED SUCCESSFULLY!")
    logger.info("====================================================")

if __name__ == "__main__":
    try:
        run_tests()
    except AssertionError as e:
        logger.error(f"Test assertion failed: {e}")
        sys.exit(1)
    except Exception as e:
        logger.error(f"Test crashed with error: {e}")
        sys.exit(1)
