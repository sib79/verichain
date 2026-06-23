"""
src/detectors/__init__.py
Exposes all detector modules for the VeriChain Fraud Detection Engine.
"""
from .pdf_analyzer import PDFAnalyzer
from .fake_university import FakeUniversityDetector
from .duplicate_scanner import DuplicateScanner
from .metadata_tampering import MetadataTamperingDetector
from .revocation_verifier import RevocationVerifier
from .issuance_pattern import IssuancePatternDetector
from .access_monitor import AccessMonitor

__all__ = [
    "PDFAnalyzer",
    "FakeUniversityDetector",
    "DuplicateScanner",
    "MetadataTamperingDetector",
    "RevocationVerifier",
    "IssuancePatternDetector",
    "AccessMonitor",
]
