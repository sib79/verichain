"""
src/detectors/issuance_pattern.py
=============================================================================
Module 6 — Suspicious Issuance Pattern Detector
=============================================================================
Analyzes operational issuance patterns and highlights anomalies:
  Check 1  Rolling velocity rate checking per organization
  Check 2  GPA cohort outlier checks (excessive high grades)
  Check 3  Out-of-office hour issuance checks

Score contribution: 0–15 risk points
"""

import logging
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

log = logging.getLogger("VeriChain.FraudEngine.IssuancePattern")

MAX_SCORE = 15

def _parse_iso_hour(dt_str: str) -> Optional[int]:
    if not dt_str:
        return None
    try:
        from dateutil import parser
        dt = parser.parse(dt_str)
        return dt.hour
    except Exception:
        # Simple extraction via regex
        # format: 2026-05-30T14:02:11Z
        match = re.search(r'T(\d{2}):', dt_str)
        if match:
            return int(match.group(1))
    return None

class IssuancePatternDetector:
    """
    Evaluates institutional issuance rates, grade distribution outliers, and temporal parameters.
    """

    def analyze(
        self,
        org_id: str,
        event_type: str,
        velocity_count: int,
        degree_metadata: Optional[Dict[str, Any]] = None,
        issued_at: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Returns:
          risk_score   : int  0–15
          confidence   : float 0.0–1.0
          flags        : list[str]
          details      : dict  per-check results
        """
        flags: List[str] = []
        details: Dict[str, Any] = {}
        risk_score = 0
        confidence = 0.95

        details["org_id"] = org_id
        details["event_type"] = event_type
        details["velocity_count"] = velocity_count

        # ── Check 1: Velocity Rate Checks ─────────────────────────────────
        # Spikes: >10 in 60min is high, >50 is critical (scaled to this module's score contribution)
        if velocity_count > 10:
            risk_score += 10
            flags.append("CRITICAL_ISSUANCE_RATE_EXCEEDED")
            log.warning("[Pattern] CRITICAL issuance velocity detected for %s: %d events", org_id, velocity_count)
        elif velocity_count > 5:
            risk_score += 5
            flags.append("HIGH_ISSUANCE_RATE_DETECTED")
            log.warning("[Pattern] Moderate issuance velocity detected for %s: %d events", org_id, velocity_count)

        # ── Check 2: GPA Cohort / Outlier Distribution Checks ───────────────
        if degree_metadata:
            gpa = degree_metadata.get("gpa")
            details["gpa"] = gpa
            if gpa is not None:
                try:
                    gpa_val = float(gpa)
                    # Flag single degree with maximum GPA (possible self-promotion anomaly/insider grade inflating)
                    if gpa_val >= 3.99:
                        risk_score += 2
                        flags.append("GPA_COHORT_CEILING_OUTLIER")
                        log.info("[Pattern] Class-honours GPA outlier flagged (GPA: %.2f)", gpa_val)
                except (ValueError, TypeError):
                    pass

        # ── Check 3: Off-Hours Issuance checks ──────────────────────────────
        if issued_at:
            hour = _parse_iso_hour(issued_at)
            details["issuance_hour_utc"] = hour
            if hour is not None:
                # Issuances between 22:00 (10 PM) and 05:00 (5 AM) are flagged as suspicious off-hours activity
                if hour >= 22 or hour <= 5:
                    risk_score += 3
                    flags.append("SUSPICIOUS_OFF_HOURS_ISSUANCE")
                    log.warning("[Pattern] Off-hours issuance detected for %s at UTC hour %d", org_id, hour)

        # ── Finalize ──────────────────────────────────────────────────────
        risk_score = min(risk_score, MAX_SCORE)
        confidence = max(round(confidence, 2), 0.1)

        log.info(
            "[Pattern] Analysis complete for %s — score=%d flags=%s",
            org_id, risk_score, flags,
        )
        return {
            "risk_score": risk_score,
            "confidence": confidence,
            "flags": flags,
            "details": details,
        }
