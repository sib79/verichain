"""
src/detectors/access_monitor.py
=============================================================================
Module 7 — Unauthorized Access & Verification Monitor
=============================================================================
Analyzes security metrics from access logs:
  Check 1  RBAC access violations and rate limit breaches
  Check 2  Brute-force verification probing checks
  Check 3  Geographical impossible travel anomalies

Score contribution: 0–10 risk points
"""

import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

log = logging.getLogger("VeriChain.FraudEngine.AccessMonitor")

MAX_SCORE = 10

def _parse_time(dt_val: Any) -> Optional[datetime]:
    if not dt_val:
        return None
    if isinstance(dt_val, datetime):
        return dt_val
    try:
        from dateutil import parser
        return parser.parse(str(dt_val))
    except Exception:
        return None

class AccessMonitor:
    """
    Monitors access request parameters and flags unauthorized access attempts.
    """

    def analyze(
        self,
        request_context: Optional[Dict[str, Any]],
        access_history: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        """
        Returns:
          risk_score   : int  0–10
          confidence   : float 0.0–1.0
          flags        : list[str]
          details      : dict  per-check results
        """
        flags: List[str] = []
        details: Dict[str, Any] = {}
        risk_score = 0
        confidence = 0.95

        if not request_context:
            return {
                "risk_score": 0,
                "confidence": 0.5,
                "flags": ["NO_ACCESS_CONTEXT_PROVIDED"],
                "details": {},
            }

        details["request"] = request_context

        # ── Check 1: Rate Limit and RBAC Breaches ────────────────────────
        verdict = request_context.get("verdict", "ALLOWED")
        role = request_context.get("rbacRole", "unknown")
        
        if verdict == "DENIED_RBAC":
            risk_score += 4
            flags.append("RBAC_PRIVILEGE_BYPASS_ATTEMPT")
            log.warning("[Access] Unauthorized RBAC access attempt by role %s to %s", role, request_context.get("endpoint"))
        elif verdict == "DENIED_RATE_LIMIT":
            risk_score += 3
            flags.append("RATE_LIMIT_EXCEEDED")
            log.warning("[Access] Source IP %s rate limit exceeded", request_context.get("sourceIp"))

        # ── Check 2: Brute-Force Probing Checks ───────────────────────────
        if access_history:
            denied_count = 0
            current_ip = request_context.get("sourceIp")
            
            for log_entry in access_history:
                entry_ip = log_entry.get("sourceIp")
                entry_verdict = log_entry.get("verdict")
                
                # Check for failed requests from the same IP
                if current_ip and entry_ip == current_ip and entry_verdict in ["DENIED_RBAC", "DENIED_RATE_LIMIT", "FAILED"]:
                    denied_count += 1
            
            details["history_denied_count"] = denied_count
            if denied_count >= 5:
                risk_score += 4
                flags.append("BRUTE_FORCE_PROBING_SUSPECTED")
                log.warning("[Access] Multiple verification lookup failures from IP %s: %d failures", current_ip, denied_count)

        # ── Check 3: Geographical Travel Anomalies ────────────────────────
        if access_history and len(access_history) >= 1:
            current_geo = request_context.get("geo_location")
            current_time = _parse_time(request_context.get("timestamp"))
            
            if current_geo and current_time:
                for entry in access_history:
                    entry_geo = entry.get("geo_location")
                    entry_time = _parse_time(entry.get("timestamp"))
                    
                    if entry_geo and entry_time and current_geo != entry_geo:
                        time_diff_hours = abs((current_time - entry_time).total_seconds()) / 3600.0
                        if time_diff_hours < 1.0:
                            # Impossibly fast travel (e.g. log in from US and JP in < 1 hour)
                            risk_score += 5
                            flags.append("IMPOSSIBLE_TRAVEL_VELOCITY")
                            log.warning(
                                "[Access] Geographical travel anomaly: travel from %s to %s in %.2f hours",
                                entry_geo, current_geo, time_diff_hours
                            )
                            break

        # ── Finalize ──────────────────────────────────────────────────────
        risk_score = min(risk_score, MAX_SCORE)
        confidence = max(round(confidence, 2), 0.1)

        log.info(
            "[Access] Analysis complete — score=%d flags=%s",
            risk_score, flags,
        )
        return {
            "risk_score": risk_score,
            "confidence": confidence,
            "flags": flags,
            "details": details,
        }
