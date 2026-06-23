import os
from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    AGENT_ENVIRONMENT: str = "development"

    # LLM Keys
    OPENAI_API_KEY: Optional[str] = None
    OPENROUTER_API_KEY: Optional[str] = None
    GROQ_API_KEY: Optional[str] = None

    # Database URIs
    MONGODB_URI: str = "mongodb://localhost:27017/verichain"
    REDIS_URL: str = "redis://localhost:6379/0"

    # Fabric Certs & Endpoints
    FABRIC_PEER_ENDPOINT: str = "localhost:7051"
    FABRIC_MSPID: str = "PlatformMSP"
    FABRIC_CERT_PATH: Optional[str] = None
    FABRIC_KEY_PATH: Optional[str] = None
    FABRIC_SSL_TARGET_NAME_OVERRIDE: Optional[str] = None

    # ── Fraud Detection Engine ─────────────────────────────────────────────────
    FRAUD_ENGINE_ENABLED: bool = True

    # Feature flags for individual detector modules
    PDF_ANALYSIS_ENABLED: bool = True
    FAKE_UNIV_DETECTION_ENABLED: bool = True
    DUPLICATE_SCAN_ENABLED: bool = True
    METADATA_TAMPER_ENABLED: bool = True
    REVOCATION_CHECK_ENABLED: bool = True
    ISSUANCE_PATTERN_ENABLED: bool = True
    ACCESS_MONITOR_ENABLED: bool = True

    # Risk scoring thresholds
    RISK_BAND_MEDIUM_THRESHOLD: int = 26
    RISK_BAND_HIGH_THRESHOLD: int = 50
    RISK_BAND_CRITICAL_THRESHOLD: int = 75

    # Velocity limits (events per org per hour before flagging)
    VELOCITY_WARN_THRESHOLD: int = 10
    VELOCITY_CRITICAL_THRESHOLD: int = 30

    # Rate limiting (fraud engine calls per org per minute)
    FRAUD_RATE_LIMIT_PER_MIN: int = 100

    # Geo anomaly detection API key (ipinfo.io or ipstack.com)
    GEO_API_KEY: Optional[str] = None

    # Report output directory (relative to ai-agents/)
    REPORT_OUTPUT_DIR: str = "data/reports"

    # Known universities registry JSON path
    KNOWN_UNIVERSITIES_PATH: str = "data/known_universities.json"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
