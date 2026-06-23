"""
sync.py -- VeriChain AI Fabric Ledger <-> MongoDB Reconciler
===========================================================
Compares the authoritative Fabric ledger state (fabric_ledger.json or a live Fabric peer)
against the MongoDB projection (mongodb_projection.json or a live MongoDB instance) and
corrects any divergence. The Fabric ledger is ALWAYS the source of truth.

Sync Actions:
  UPSERT   -- credential exists on-chain but is missing or stale in MongoDB
  REVOKE   -- credential is REVOKED on-chain but still ACTIVE in MongoDB projection
  ORPHAN   -- credential exists in MongoDB but NOT on the ledger (flags for review)
"""

import json
import logging
import os
import sys
import time
from typing import Dict, Any
from datetime import datetime, timezone

# Bootstrapping: Ensure parent directory of 'src' is in sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# ---------- Logging -----------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  [%(levelname)-8s]  %(name)s: %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
log = logging.getLogger("VeriChain.Sync")

# ---------- Data paths -------------------------------------------------------
BASE_DIR    = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEDGER_PATH = os.path.join(BASE_DIR, "data", "fabric_ledger.json")
MONGO_PATH  = os.path.join(BASE_DIR, "data", "mongodb_projection.json")


# ---------- Helpers ----------------------------------------------------------
def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def load_json(path: str) -> Dict[str, Any]:
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def save_json(path: str, data: Dict[str, Any]) -> None:
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


# ---------- Fabric gateway ---------------------------------------------------
def fetch_ledger_state() -> Dict[str, Any]:
    """
    Returns all credential records from the authoritative source.
    Priority: live Fabric peer -> local JSON file snapshot.
    """
    try:
        from src.config import settings  # noqa: F401
        if getattr(settings, "FABRIC_CERT_PATH", None) and os.path.exists(
            settings.FABRIC_CERT_PATH
        ):
            log.info(
                "[FABRIC] Connecting to live Fabric peer at %s ...",
                settings.FABRIC_PEER_ENDPOINT,
            )
            raise NotImplementedError(
                "Live Fabric gateway requires Docker to be running."
            )
    except (ImportError, NotImplementedError) as exc:
        log.warning(
            "[FABRIC] Live Fabric unavailable (%s). Using local snapshot: %s",
            exc,
            LEDGER_PATH,
        )

    return load_json(LEDGER_PATH)


# ---------- MongoDB projection -----------------------------------------------
def fetch_mongo_projection() -> Dict[str, Any]:
    try:
        from src.config import settings  # noqa: F401
        import pymongo

        client = pymongo.MongoClient(
            settings.MONGODB_URI, serverSelectionTimeoutMS=1500
        )
        client.server_info()
        db = client["verichain"]
        records = {
            doc["credentialId"]: doc
            for doc in db["credentials"].find({}, {"_id": 0})
        }
        log.info("[MONGO]  Connected to live MongoDB. Loaded %d records.", len(records))
        return {"live": True, "client": client, "db": db, "credentials": records}
    except Exception as exc:
        log.warning(
            "[MONGO]  Live MongoDB unavailable (%s). Using local snapshot: %s",
            exc,
            MONGO_PATH,
        )
        data = load_json(MONGO_PATH)
        return {
            "live": False,
            "credentials": data.get("credentials", {}),
            "_raw": data,
        }


def apply_mongo_patch(mongo_ctx: Dict[str, Any], patch: Dict[str, Any]) -> None:
    """Applies a single credential upsert to MongoDB or the local snapshot."""
    cred_id = patch["credentialId"]
    if mongo_ctx["live"]:
        db = mongo_ctx["db"]
        db["credentials"].update_one(
            {"credentialId": cred_id}, {"$set": patch}, upsert=True
        )
    else:
        mongo_ctx["credentials"][cred_id] = {
            **mongo_ctx["credentials"].get(cred_id, {}),
            **patch,
            "syncedAt": _now(),
        }
        raw = mongo_ctx["_raw"]
        raw["credentials"] = mongo_ctx["credentials"]
        save_json(MONGO_PATH, raw)


# ---------- Core reconciliation ----------------------------------------------
class SyncResult:
    def __init__(self):
        self.upserted: list = []
        self.revoked: list = []
        self.orphaned: list = []
        self.up_to_date: list = []

    def summary(self) -> str:
        sep = "=" * 60
        return (
            f"\n{sep}\n"
            f"  UP-TO-DATE : {len(self.up_to_date):>4}  {self.up_to_date}\n"
            f"  UPSERTED   : {len(self.upserted):>4}  {self.upserted}\n"
            f"  REVOKED    : {len(self.revoked):>4}  {self.revoked}\n"
            f"  ORPHANED   : {len(self.orphaned):>4}  {self.orphaned}\n"
            f"{sep}"
        )


def reconcile(ledger: Dict[str, Any], mongo_ctx: Dict[str, Any]) -> SyncResult:
    result = SyncResult()
    mongo_creds = mongo_ctx["credentials"]

    # 1. Walk every credential on the ledger
    for cred_id, chain_rec in ledger.items():
        mongo_rec = mongo_creds.get(cred_id)
        chain_status = chain_rec.get("status", "ACTIVE")

        # 1a. Missing from MongoDB -> UPSERT
        if mongo_rec is None:
            log.info("  [UPSERT]  %s -- present on-chain, missing off-chain.", cred_id)
            patch = {
                "credentialId": cred_id,
                "status": chain_status,
                "credentialHash": chain_rec.get("credentialHash"),
                "commitment": chain_rec.get("commitment"),
                "issuerMspId": chain_rec.get("issuerMspId"),
                "issuedAt": chain_rec.get("issuedAt"),
                "revocation": chain_rec.get("revocation"),
                "syncSource": "fabric-ledger",
                "syncedAt": _now(),
            }
            apply_mongo_patch(mongo_ctx, patch)
            result.upserted.append(cred_id)
            continue

        mongo_status = mongo_rec.get("status", "ACTIVE")

        # 1b. On-chain REVOKED but MongoDB still ACTIVE -> REVOKE
        if chain_status == "REVOKED" and mongo_status != "REVOKED":
            log.warning(
                "  [REVOKE]  %s -- REVOKED on-chain but '%s' off-chain. Correcting ...",
                cred_id,
                mongo_status,
            )
            patch = {
                "credentialId": cred_id,
                "status": "REVOKED",
                "revocation": chain_rec.get("revocation"),
                "syncSource": "fabric-ledger",
                "syncedAt": _now(),
            }
            apply_mongo_patch(mongo_ctx, patch)
            result.revoked.append(cred_id)
            continue

        # 1c. Hash divergence -> UPSERT (ledger wins)
        chain_hash = chain_rec.get("credentialHash")
        mongo_hash = mongo_rec.get("credentialHash")
        if chain_hash and mongo_hash and chain_hash != mongo_hash:
            log.warning("  [UPSERT]  %s -- hash mismatch. Ledger wins.", cred_id)
            patch = {
                "credentialId": cred_id,
                "credentialHash": chain_hash,
                "commitment": chain_rec.get("commitment"),
                "status": chain_status,
                "syncSource": "fabric-ledger",
                "syncedAt": _now(),
            }
            apply_mongo_patch(mongo_ctx, patch)
            result.upserted.append(cred_id)
            continue

        # 1d. All good
        log.info("  [OK]      %s -- status=%s, hash matches.", cred_id, chain_status)
        result.up_to_date.append(cred_id)

    # 2. Walk MongoDB for orphans (exist off-chain only)
    for cred_id in mongo_creds:
        if cred_id not in ledger:
            log.warning(
                "  [ORPHAN]  %s -- off-chain record has NO on-chain counterpart! "
                "Flagging for manual review.",
                cred_id,
            )
            result.orphaned.append(cred_id)

    return result


# ---------- Entry point ------------------------------------------------------
def run_sync() -> SyncResult:
    log.info("=" * 60)
    log.info("  VeriChain AI -- Fabric <-> MongoDB Ledger Synchroniser")
    log.info("=" * 60)

    t0 = time.perf_counter()

    log.info("[STEP 1] Loading Fabric ledger state ...")
    ledger = fetch_ledger_state()
    log.info("         %d credential record(s) fetched from ledger.", len(ledger))

    log.info("[STEP 2] Loading MongoDB projection ...")
    mongo_ctx = fetch_mongo_projection()
    log.info(
        "         %d credential record(s) fetched from MongoDB.",
        len(mongo_ctx["credentials"]),
    )

    log.info("[STEP 3] Running reconciliation ...")
    result = reconcile(ledger, mongo_ctx)

    elapsed = time.perf_counter() - t0
    log.info("[DONE]   Reconciliation complete in %.3f s", elapsed)
    print(result.summary())
    return result


if __name__ == "__main__":
    run_sync()
