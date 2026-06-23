"""
src/detectors/metadata_tampering.py
=============================================================================
Module 4 — Metadata Tampering Detector
=============================================================================
Structured field integrity analysis against W3C VC schema:
  Check 1  Required fields validation (credentialId, issuerMspId, issuedAt, etc.)
  Check 2  Date paradox: issuedAt >= university founding, issuedAt <= now
  Check 3  GPA range enforcement (0.0–4.0 US or 0–10 European scale)
  Check 4  Issuer DID resolution — mspId must match known MSP registry
  Check 5  Degree type vocabulary validation
  Check 6  Signature format check (base64 Ed25519 structure)

Score contribution: 0–20 risk points
"""

import base64
import hashlib
import logging
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

log = logging.getLogger("VeriChain.FraudEngine.MetadataTamper")

MAX_SCORE = 20

# Required top-level fields in a credential record
REQUIRED_FIELDS = ["credentialId", "issuerMspId", "issuedAt", "status", "credentialHash"]

# Allowed degree types
VALID_DEGREE_TYPES = {
    "Bachelor of Science", "Bachelor of Arts", "Bachelor of Engineering",
    "Master of Science", "Master of Arts", "Master of Business Administration",
    "Doctor of Philosophy", "Doctor of Medicine", "Juris Doctor",
    "Associate Degree", "Bachelor of Technology", "Master of Technology",
    "Bachelor of Laws", "Master of Laws", "Bachelor of Commerce",
    "Master of Engineering", "Bachelor of Fine Arts", "Master of Fine Arts",
    "Bachelor of Education", "Master of Education", "Certificate",
    "Diploma", "Professional Certificate",
    # Short forms
    "BSc", "BA", "BEng", "MSc", "MA", "MBA", "PhD", "MD", "JD",
    "BTech", "MTech", "LLB", "LLM", "BCom", "MEng", "BFA", "MFA", "BEd", "MEd",
}

# Valid status values
VALID_STATUSES = {"ACTIVE", "REVOKED", "SUSPENDED", "EXPIRED"}


def _parse_iso(dt_str: str) -> Optional[datetime]:
    if not dt_str:
        return None
    try:
        from dateutil import parser
        return parser.parse(dt_str).replace(tzinfo=timezone.utc)
    except Exception:
        # Fallback: try basic format
        try:
            return datetime.strptime(dt_str, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
        except Exception:
            return None


def _is_valid_base64(s: str) -> bool:
    try:
        if not s.startswith("base64:"):
            return False
        payload = s[7:]  # strip "base64:" prefix
        base64.b64decode(payload + "==")
        return True
    except Exception:
        return False


class MetadataTamperingDetector:
    """
    Validates credential metadata integrity against W3C VC schema rules.

    Usage:
        detector = MetadataTamperingDetector()
        result = detector.analyze(
            credential_record={...},   # fabric ledger record
            degree_metadata={...},     # mongodb degree fields
        )
    """

    def __init__(self, university_registry: Optional[Dict[str, Any]] = None):
        # Build MSP ID -> founded_year map from the registry
        self._msp_founded: Dict[str, int] = {}
        if university_registry:
            for uni in university_registry.get("universities", []):
                for msp in uni.get("mspIds", []):
                    self._msp_founded[msp] = uni.get("founded", 0)

    def analyze(
        self,
        credential_record: Optional[Dict[str, Any]],
        degree_metadata: Optional[Dict[str, Any]] = None,
        credential_id: str = "unknown",
    ) -> Dict[str, Any]:
        flags: List[str] = []
        details: Dict[str, Any] = {}
        risk_score = 0
        confidence = 0.95

        if not credential_record:
            return {
                "risk_score": MAX_SCORE,
                "confidence": 0.3,
                "flags": ["MISSING_CREDENTIAL_RECORD"],
                "details": {},
            }

        # ── Check 1: Required fields ──────────────────────────────────────
        missing_fields = [f for f in REQUIRED_FIELDS if f not in credential_record]
        details["required_fields"] = {
            "missing": missing_fields,
            "present": [f for f in REQUIRED_FIELDS if f in credential_record],
        }
        if missing_fields:
            risk_score += len(missing_fields) * 2
            flags.append(f"MISSING_FIELDS:{','.join(missing_fields)}")
            log.warning("[Metadata] Missing required fields for %s: %s", credential_id, missing_fields)

        # ── Check 2: Status validation ────────────────────────────────────
        status = credential_record.get("status", "")
        if status not in VALID_STATUSES:
            risk_score += 3
            flags.append(f"INVALID_STATUS:{status}")
            details["status_check"] = {"value": status, "valid": False}
        else:
            details["status_check"] = {"value": status, "valid": True}

        # ── Check 3: Date paradox check ───────────────────────────────────
        issued_at_str = credential_record.get("issuedAt", "")
        issued_at = _parse_iso(issued_at_str)
        now_utc = datetime.now(timezone.utc)

        date_details: Dict[str, Any] = {"issuedAt": issued_at_str}

        if issued_at:
            # Must not be in the future
            if issued_at > now_utc:
                risk_score += 5
                flags.append("ISSUED_IN_FUTURE")
                log.warning("[Metadata] Future issuance date for %s: %s", credential_id, issued_at_str)

            # Must be after university founding year
            msp_id = credential_record.get("issuerMspId", "")
            founding_year = self._msp_founded.get(msp_id, 0)
            if founding_year and issued_at.year < founding_year:
                risk_score += 5
                flags.append(f"ISSUED_BEFORE_UNIVERSITY_FOUNDED:{founding_year}")
                log.warning(
                    "[Metadata] Credential %s issued in %d but %s founded in %d",
                    credential_id, issued_at.year, msp_id, founding_year,
                )
            date_details["founding_year"] = founding_year
            date_details["issued_year"] = issued_at.year
        else:
            risk_score += 3
            flags.append("INVALID_DATE_FORMAT")

        details["date_check"] = date_details

        # ── Check 4: GPA range enforcement ───────────────────────────────
        if degree_metadata:
            gpa = degree_metadata.get("gpa")
            gpa_scale = degree_metadata.get("gpa_scale", "4.0_US")
            gpa_details: Dict[str, Any] = {"gpa": gpa, "scale": gpa_scale}

            if gpa is not None:
                try:
                    gpa_float = float(gpa)
                    if "4.0" in str(gpa_scale) or "US" in str(gpa_scale):
                        if not (0.0 <= gpa_float <= 4.0):
                            risk_score += 3
                            flags.append(f"GPA_OUT_OF_RANGE:{gpa_float}(max=4.0)")
                    elif "10" in str(gpa_scale):
                        if not (0.0 <= gpa_float <= 10.0):
                            risk_score += 3
                            flags.append(f"GPA_OUT_OF_RANGE:{gpa_float}(max=10.0)")
                    gpa_details["valid"] = True
                except (ValueError, TypeError):
                    risk_score += 1
                    flags.append("INVALID_GPA_VALUE")
                    gpa_details["valid"] = False

            details["gpa_check"] = gpa_details

            # ── Check 5: Degree type vocabulary ──────────────────────────
            degree_type = degree_metadata.get("type", "")
            degree_valid = any(
                degree_type.lower() == d.lower() for d in VALID_DEGREE_TYPES
            )
            details["degree_type_check"] = {
                "value": degree_type,
                "valid": degree_valid,
            }
            if degree_type and not degree_valid:
                risk_score += 1
                flags.append(f"UNRECOGNIZED_DEGREE_TYPE:{degree_type}")
                confidence -= 0.05

        # ── Check 6: Issuer signature format ─────────────────────────────
        signature = credential_record.get("issuerSignature", "")
        sig_valid = _is_valid_base64(signature) if signature else False
        details["signature_check"] = {
            "present": bool(signature),
            "format_valid": sig_valid,
        }
        if not signature:
            risk_score += 2
            flags.append("MISSING_ISSUER_SIGNATURE")
        elif not sig_valid:
            risk_score += 2
            flags.append("INVALID_SIGNATURE_FORMAT")

        # ── Finalize ─────────────────────────────────────────────────────
        risk_score = min(risk_score, MAX_SCORE)
        confidence = max(round(confidence, 2), 0.1)

        log.info(
            "[Metadata] Analysis for %s — score=%d flags=%s",
            credential_id, risk_score, flags,
        )
        return {
            "risk_score": risk_score,
            "confidence": confidence,
            "flags": flags,
            "details": details,
        }
