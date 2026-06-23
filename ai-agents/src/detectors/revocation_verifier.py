"""
src/detectors/revocation_verifier.py
=============================================================================
Module 5 — On-Chain Revocation Verifier
=============================================================================
Validates revocation status from the Hyperledger Fabric ledger:
  Check 1  Queries ledger status for the credentialId
  Check 2  Asserts status is not "REVOKED"
  Check 3  Validates that revocation metadata (reasonHash, revokedBy) is correct if revoked
  Check 4  Validates cryptographic commitment salt opening (simulated)

Score contribution: 0–30 risk points
"""

import logging
from typing import Any, Dict, List, Optional

log = logging.getLogger("VeriChain.FraudEngine.RevocationVerifier")

MAX_SCORE = 30

class RevocationVerifier:
    """
    Validates credential status and revocation state from Hyperledger Fabric ledger data.
    """

    def analyze(
        self,
        credential_id: str,
        fabric_state: Optional[Dict[str, Any]],
        revocation_status: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Returns:
          risk_score   : int  0–30
          confidence   : float 0.0–1.0
          flags        : list[str]
          details      : dict  per-check results
        """
        flags: List[str] = []
        details: Dict[str, Any] = {}
        risk_score = 0
        confidence = 1.0

        if not fabric_state:
            log.warning("[Revocation] No Fabric ledger state supplied for %s", credential_id)
            return {
                "risk_score": 0,
                "confidence": 0.3,
                "flags": ["NO_LEDGER_STATE_PROVIDED"],
                "details": {"note": "Ledger state not provided; skipping revocation verification"},
            }

        # ── Check 1: General Status Check ─────────────────────────────────
        status = fabric_state.get("status", "ACTIVE")
        details["status"] = status
        
        # ── Check 2: Revocation Status Match ──────────────────────────────
        revoked_on_chain = (status == "REVOKED")
        details["revoked_on_chain"] = revoked_on_chain

        if revoked_on_chain:
            risk_score += 30
            flags.append("CREDENTIAL_REVOKED_ON_CHAIN")
            log.warning("[Revocation] Credential %s is flagged as REVOKED on-chain", credential_id)
            
            # Check 3: Revocation details extraction
            rev_metadata = fabric_state.get("revocation") or {}
            details["revocation_metadata"] = rev_metadata
            
            if not rev_metadata:
                risk_score += 5  # additional anomaly risk
                flags.append("REVOCATION_METADATA_MISSING")
            else:
                reason_hash = rev_metadata.get("reasonHash")
                revoked_by = rev_metadata.get("revokedBy")
                if not reason_hash:
                    flags.append("REVOCATION_REASON_HASH_MISSING")
                if not revoked_by:
                    flags.append("REVOKING_AUTHORITY_MISSING")

        # ── Check 4: Commitment Verification (Simulated) ───────────────────
        commitment = fabric_state.get("commitment")
        details["commitment"] = commitment
        if not commitment:
            risk_score += 10
            flags.append("MISSING_LEDGER_COMMITMENT")
            confidence -= 0.1
        elif not commitment.startswith("ped:"):
            risk_score += 5
            flags.append("INVALID_COMMITMENT_FORMAT")
            confidence -= 0.05

        # If tools revocation_status input is available, double-check consistency
        if revocation_status:
            tool_revoked = revocation_status.get("revoked", False)
            details["tool_revoked_check"] = tool_revoked
            if tool_revoked != revoked_on_chain:
                risk_score += 15
                flags.append("REVOCATION_STATE_DIVERGENCE")
                log.error("[Revocation] Mismatch between Fabric status (%s) and revocation registry tool (%s)", status, tool_revoked)

        # ── Finalize ──────────────────────────────────────────────────────
        risk_score = min(risk_score, MAX_SCORE)
        confidence = max(round(confidence, 2), 0.1)

        log.info(
            "[Revocation] Verification complete for %s — score=%d flags=%s",
            credential_id, risk_score, flags,
        )
        return {
            "risk_score": risk_score,
            "confidence": confidence,
            "flags": flags,
            "details": details,
        }
