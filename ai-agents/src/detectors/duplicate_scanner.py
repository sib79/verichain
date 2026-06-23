"""
src/detectors/duplicate_scanner.py
=============================================================================
Module 3 — Duplicate Degree ID Scanner
=============================================================================
Three-layer duplicate detection:
  Layer 1  In-memory Bloom filter pre-screen (FP rate < 0.1%)
  Layer 2  Exact credentialId duplicate check in MongoDB / local data store
  Layer 3  Semantic duplicate: same holder + same degree type + different issuer
  Layer 4  Temporal duplicate: same credential issued twice within 48 hours

Score contribution: 0–25 risk points
"""

import hashlib
import json
import logging
import os
import time
from datetime import datetime, timezone, timedelta
from typing import Any, Dict, List, Optional

log = logging.getLogger("VeriChain.FraudEngine.DuplicateScanner")

MAX_SCORE = 25

# Singleton Bloom filter (shared across calls for this process)
_bloom_filter = None


def _get_bloom():
    global _bloom_filter
    if _bloom_filter is None:
        try:
            from pybloom_live import ScalableBloomFilter
            _bloom_filter = ScalableBloomFilter(
                initial_capacity=10_000,
                error_rate=0.001,
                mode=ScalableBloomFilter.LARGE_SET_GROWTH,
            )
            log.info("[Duplicate] Bloom filter initialized (ScalableBloomFilter)")
        except ImportError:
            log.warning("[Duplicate] pybloom_live not installed; using set() fallback")
            _bloom_filter = set()
    return _bloom_filter


def _bloom_check_and_add(key: str) -> bool:
    """Returns True if the key was ALREADY in the filter (duplicate hit)."""
    bf = _get_bloom()
    if isinstance(bf, set):
        was_present = key in bf
        bf.add(key)
        return was_present
    # pybloom_live: add() returns True if item WAS already present
    return bf.add(key)


def _holder_degree_hash(holder_name: str, degree_type: str) -> str:
    payload = f"{holder_name.lower().strip()}::{degree_type.lower().strip()}"
    return hashlib.sha256(payload.encode()).hexdigest()


def _parse_iso(dt_str: str) -> Optional[datetime]:
    try:
        from dateutil import parser as dateparser
        return dateparser.parse(dt_str).replace(tzinfo=timezone.utc)
    except Exception:
        return None


class DuplicateScanner:
    """
    Detects duplicate credentials using Bloom filter + data-store checks.

    Usage:
        scanner = DuplicateScanner(data_path="data/fabric_ledger.json")
        result = scanner.analyze(
            credential_id="vc:cred:duplicate-007",
            holder_name="John Doe",
            degree_type="BSc Computer Science",
            issuer_msp="MITMSP",
            issued_at="2026-06-20T10:00:00Z",
        )
    """

    def __init__(self, data_path: str = "data/fabric_ledger.json"):
        self._ledger = self._load_ledger(data_path)
        self._warm_bloom()

    def _load_ledger(self, path: str) -> Dict[str, Any]:
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as exc:
            log.warning("[Duplicate] Could not load ledger from %s: %s", path, exc)
            return {}

    def _warm_bloom(self) -> None:
        """Pre-populate Bloom filter with all known credential IDs."""
        bf = _get_bloom()
        for cred_id in self._ledger:
            if isinstance(bf, set):
                bf.add(cred_id)
            else:
                bf.add(cred_id)
        log.debug("[Duplicate] Bloom filter warmed with %d entries", len(self._ledger))

    def analyze(
        self,
        credential_id: str,
        holder_name: Optional[str] = None,
        degree_type: Optional[str] = None,
        issuer_msp: Optional[str] = None,
        issued_at: Optional[str] = None,
    ) -> Dict[str, Any]:
        flags: List[str] = []
        details: Dict[str, Any] = {}
        risk_score = 0
        confidence = 0.95

        # ── Layer 1: Bloom filter pre-screen ─────────────────────────────
        bloom_hit = _bloom_check_and_add(credential_id)
        details["bloom_filter_hit"] = bloom_hit

        if bloom_hit:
            # May be a false positive — escalate to exact check
            log.info("[Duplicate] Bloom filter hit for %s — running exact check", credential_id)

        # ── Layer 2: Exact credentialId duplicate check ───────────────────
        exact_duplicate = credential_id in self._ledger
        details["exact_duplicate"] = exact_duplicate

        if exact_duplicate:
            # The credential already exists on the ledger — this is a re-submission
            existing = self._ledger[credential_id]
            existing_issuer = existing.get("issuerMspId", "unknown")
            existing_issued_at = existing.get("issuedAt", "")
            details["existing_record"] = {
                "issuerMspId": existing_issuer,
                "issuedAt": existing_issued_at,
                "status": existing.get("status"),
            }

            if issuer_msp and issuer_msp != existing_issuer:
                # Same ID, different issuer — CRITICAL
                risk_score += 25
                flags.append("CROSS_ORG_ID_COLLISION")
                confidence = 0.99
                log.warning(
                    "[Duplicate] CRITICAL: Same credentialId %s issued by DIFFERENT orgs: %s vs %s",
                    credential_id, issuer_msp, existing_issuer,
                )
            else:
                risk_score += 15
                flags.append("EXACT_DUPLICATE_ID")
                log.warning("[Duplicate] Exact duplicate credentialId: %s", credential_id)

        # ── Layer 3: Semantic duplicate (same holder + same degree) ───────
        if holder_name and degree_type:
            query_hash = _holder_degree_hash(holder_name, degree_type)
            semantic_hits = []
            for cid, rec in self._ledger.items():
                if cid == credential_id:
                    continue
                # Compare holder+degree hash stored in ledger (if present)
                stored_hash = rec.get("holderDegreeHash")
                if stored_hash and stored_hash == query_hash:
                    semantic_hits.append(cid)

            details["semantic_duplicate"] = {
                "holder_degree_hash": query_hash,
                "matching_credential_ids": semantic_hits,
            }

            if semantic_hits:
                risk_score += 10
                flags.append(f"SEMANTIC_DUPLICATE:{','.join(semantic_hits)}")
                log.warning(
                    "[Duplicate] Semantic duplicate detected: same holder+degree found in %s",
                    semantic_hits,
                )

        # ── Layer 4: Temporal duplicate (48-hour window) ──────────────────
        if issued_at:
            query_dt = _parse_iso(issued_at)
            temporal_hits = []
            if query_dt:
                window = timedelta(hours=48)
                for cid, rec in self._ledger.items():
                    if cid == credential_id:
                        continue
                    rec_issuer = rec.get("issuerMspId")
                    if rec_issuer != issuer_msp:
                        continue
                    rec_dt = _parse_iso(rec.get("issuedAt", ""))
                    if rec_dt and abs((query_dt - rec_dt).total_seconds()) < window.total_seconds():
                        temporal_hits.append(cid)

            details["temporal_duplicate"] = {
                "issued_at": issued_at,
                "window_hours": 48,
                "hits": temporal_hits,
            }

            if temporal_hits:
                risk_score += 5
                flags.append(f"TEMPORAL_DUPLICATE:{len(temporal_hits)}_in_48h")

        # ── Finalize ─────────────────────────────────────────────────────
        risk_score = min(risk_score, MAX_SCORE)
        if not flags:
            confidence = 1.0  # High confidence when clean

        log.info(
            "[Duplicate] Scan complete for %s — score=%d flags=%s",
            credential_id, risk_score, flags,
        )
        return {
            "risk_score": risk_score,
            "confidence": round(confidence, 2),
            "flags": flags,
            "details": details,
        }
