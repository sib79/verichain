"""
src/detectors/fake_university.py
=============================================================================
Module 2 — Fake University Detector
=============================================================================
Multi-source institution validation pipeline:
  Check 1  Exact-match against KnownUniversityRegistry (JSON + optional API)
  Check 2  Fuzzy name match (Levenshtein distance) to catch typo-squatting
  Check 3  MSP ID registry verification
  Check 4  Domain pattern matching
  Check 5  Naive Bayes classifier on institution name tokens

Score contribution: 0–30 risk points
"""

import json
import logging
import os
import re
from typing import Any, Dict, List, Optional

log = logging.getLogger("VeriChain.FraudEngine.FakeUniversity")

MAX_SCORE = 30

# Typo-squatting patterns commonly seen in fake credentials
TYPOSQUAT_PATTERNS = [
    (r"harverd", "Harvard"),
    (r"stanferd", "Stanford"),
    (r"masachusetts", "Massachusetts"),
    (r"massachusets", "Massachusetts"),
    (r"oxfard", "Oxford"),
    (r"cambrige", "Cambridge"),
    (r"univeristy", "University"),
    (r"univerity", "University"),
    (r"univesity", "University"),
    (r"collage", "College"),
    (r"institue", "Institute"),
    (r"instutute", "Institute"),
]

# Token features associated with fake institution names (Naive Bayes prior)
FAKE_NAME_SIGNALS = {
    "international", "global", "world", "online", "virtual", "open",
    "american", "european", "asian", "pacific",       # when combined with vague modifiers
    "academy", "college of", "school of excellence",
    "certified", "accredited", "approved",             # self-promotional
}

LEGIT_NAME_SIGNALS = {
    "institute of technology", "university of", "college of arts",
    "faculty of", "school of engineering", "graduate school",
}


def _load_registry(path: str) -> List[Dict[str, Any]]:
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data.get("universities", [])
    except Exception as exc:
        log.warning("[FakeUniv] Could not load registry from %s: %s", path, exc)
        return []


def _levenshtein(s1: str, s2: str) -> int:
    """Pure-Python Levenshtein distance (fallback if python-Levenshtein not installed)."""
    if len(s1) < len(s2):
        return _levenshtein(s2, s1)
    if not s2:
        return len(s1)
    prev = list(range(len(s2) + 1))
    for i, c1 in enumerate(s1):
        curr = [i + 1]
        for j, c2 in enumerate(s2):
            curr.append(min(prev[j + 1] + 1, curr[j] + 1, prev[j] + (c1 != c2)))
        prev = curr
    return prev[-1]


def _fuzzy_distance(a: str, b: str) -> int:
    try:
        from Levenshtein import distance
        return distance(a, b)
    except ImportError:
        return _levenshtein(a, b)


def _naive_bayes_score(name: str) -> float:
    """
    Simplified log-odds Naive Bayes: returns probability [0,1] of being FAKE.
    Higher = more likely fake.
    """
    name_lower = name.lower()
    tokens = set(re.split(r"[\s\-]+", name_lower))
    fake_hits = sum(1 for sig in FAKE_NAME_SIGNALS if sig in name_lower)
    legit_hits = sum(1 for sig in LEGIT_NAME_SIGNALS if sig in name_lower)
    # Prior: P(fake) = 0.2
    log_odds = 0.0
    log_odds += fake_hits * 0.5   # each fake signal adds 0.5 log-odds
    log_odds -= legit_hits * 0.6  # each legit signal reduces log-odds
    # Sigmoid to probability
    import math
    prob_fake = 1 / (1 + math.exp(-log_odds))
    return round(prob_fake, 3)


class FakeUniversityDetector:
    """
    Validates whether the credential issuer is a recognized institution.

    Usage:
        detector = FakeUniversityDetector(registry_path="data/known_universities.json")
        result = detector.analyze(
            institution_name="Harverd University",
            msp_id="MITMSP",
            domain="harverd.edu",
        )
    """

    def __init__(self, registry_path: str = "data/known_universities.json"):
        self._registry = _load_registry(registry_path)
        self._all_names: List[str] = []
        self._msp_map: Dict[str, str] = {}
        self._domain_map: Dict[str, str] = {}
        self._build_indexes()

    def _build_indexes(self) -> None:
        for uni in self._registry:
            if uni.get("name"):
                self._all_names.append(uni["name"].lower())
            for alias in uni.get("aliases", []):
                self._all_names.append(alias.lower())
            for msp in uni.get("mspIds", []):
                self._msp_map[msp] = uni["id"]
            for pattern in uni.get("domainPatterns", []):
                clean = pattern.lstrip("*.")
                self._domain_map[clean] = uni["id"]

    def analyze(
        self,
        institution_name: Optional[str],
        msp_id: Optional[str] = None,
        domain: Optional[str] = None,
        credential_id: str = "unknown",
    ) -> Dict[str, Any]:
        flags: List[str] = []
        details: Dict[str, Any] = {}
        risk_score = 0
        confidence = 0.9

        if not institution_name:
            return {
                "risk_score": 15,
                "confidence": 0.5,
                "flags": ["MISSING_INSTITUTION_NAME"],
                "details": {},
            }

        name_lower = institution_name.strip().lower()
        details["queried_name"] = institution_name

        # ── Check 1: Exact / alias match ─────────────────────────────────
        exact_match = any(name_lower == known for known in self._all_names)
        details["exact_match"] = exact_match

        if not exact_match:
            risk_score += 10
            flags.append("NOT_IN_REGISTRY")
            log.info("[FakeUniv] '%s' not found in known registry", institution_name)

        # ── Check 2: Fuzzy match — typo-squatting detection ───────────────
        best_distance = 999
        closest_match = None
        for known in self._all_names:
            # Only fuzzy-compare similarly-lengthed strings for efficiency
            if abs(len(name_lower) - len(known)) > 5:
                continue
            d = _fuzzy_distance(name_lower, known)
            if d < best_distance:
                best_distance = d
                closest_match = known

        details["fuzzy"] = {
            "closest_match": closest_match,
            "distance": best_distance,
        }

        if not exact_match and best_distance <= 3:
            risk_score += 15
            flags.append(f"TYPOSQUAT_SUSPECTED:{closest_match}(dist={best_distance})")
            log.warning(
                "[FakeUniv] Typo-squat suspected: '%s' resembles '%s' (Lev=%d)",
                institution_name, closest_match, best_distance,
            )

        # ── Check 3: Regex typosquat patterns ─────────────────────────────
        for pattern, intended in TYPOSQUAT_PATTERNS:
            if re.search(pattern, name_lower):
                risk_score += 5
                flags.append(f"REGEX_TYPOSQUAT:{intended}")
                log.warning("[FakeUniv] Regex typosquat matched: %s", pattern)
                break

        # ── Check 4: MSP ID verification ─────────────────────────────────
        if msp_id:
            msp_known = msp_id in self._msp_map
            details["msp_check"] = {"msp_id": msp_id, "recognized": msp_known}
            if not msp_known:
                risk_score += 5
                flags.append(f"UNRECOGNIZED_MSP:{msp_id}")

        # ── Check 5: Domain pattern matching ─────────────────────────────
        if domain:
            domain_clean = domain.lstrip("*.")
            domain_known = any(
                domain_clean.endswith(k) for k in self._domain_map
            )
            details["domain_check"] = {
                "domain": domain,
                "recognized": domain_known,
            }
            if not domain_known:
                risk_score += 2
                flags.append(f"UNRECOGNIZED_DOMAIN:{domain}")

        # ── Check 6: Naive Bayes fake-name classifier ─────────────────────
        fake_prob = _naive_bayes_score(institution_name)
        details["naive_bayes"] = {"fake_probability": fake_prob}
        if fake_prob > 0.7:
            risk_score += 8
            flags.append(f"NB_CLASSIFIER_FAKE_PROB:{fake_prob}")
            confidence -= 0.1

        # ── Finalize ─────────────────────────────────────────────────────
        risk_score = min(risk_score, MAX_SCORE)
        confidence = max(round(confidence, 2), 0.1)

        log.info(
            "[FakeUniv] Analysis for '%s' — score=%d flags=%s",
            institution_name, risk_score, flags,
        )
        return {
            "risk_score": risk_score,
            "confidence": confidence,
            "flags": flags,
            "details": details,
        }
