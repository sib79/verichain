import logging
import time
import json
from typing import Dict, Any, Optional
import redis
from src.config import settings
from src.agents import supervisor

logger = logging.getLogger("VeriChainConsumer")

class EventConsumer:
    def __init__(self):
        self.redis_client = None
        self.use_mock = True
        self.mock_queue = []
        
        # Connect to Redis Event Bus
        try:
            self.redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)
            self.redis_client.ping()
            self.use_mock = False
            logger.info("Connected to Redis event bus successfully.")
        except Exception as e:
            logger.warning(f"Could not connect to Redis: {e}. Falling back to in-memory queue simulation.")
            
    def push_mock_event(self, stream: str, event_data: Dict[str, Any]):
        """Helper to queue events locally when running in local/test simulation mode."""
        self.mock_queue.append((stream, event_data))
        
    def process_event(self, stream: str, event: Dict[str, Any]) -> Dict[str, Any]:
        """Unpacks the transaction event schema, maps to target agent, and routes via Supervisor."""
        logger.info(f"[Event Consumer] Received event from stream '{stream}': {event}")
        event_type = event.get("eventType")
        
        agent_target = "nlq"
        payload = {}
        
        if event_type == "DegreeIssued":
            # Triggers Fraud Detection Agent
            agent_target = "fraud"
            payload = {
                "event_type": "DegreeIssued",
                "org_id": event.get("issuerMspId", "Unknown"),
                "credential_id": event.get("credentialId", "")
            }
        elif event_type == "VerificationRequested":
            # Triggers Verification Agent
            agent_target = "verification"
            payload = {
                "credential_id": event.get("credentialId", ""),
                "requester_role": event.get("role", "employer"),
                "requester_org": event.get("org", "unknown_org")
            }
        elif event_type == "AuditQuery":
            agent_target = "audit"
            payload = {
                "mode": "query",
                "credential_id": event.get("credentialId", "")
            }
        elif event_type == "AuditIngest":
            agent_target = "audit"
            payload = {
                "mode": "ingest",
                "event_payload": event.get("payload", {})
            }
        elif event_type == "ReportRequested":
            agent_target = "reporting"
            payload = {
                "org_scope": event.get("orgScope", "*"),
                "date_range": event.get("dateRange", "2026-06-20"),
                "report_type": event.get("reportType", "daily")
            }
        elif event_type == "NLQRequest":
            agent_target = "nlq"
            payload = {
                "question": event.get("question", ""),
                "user_role": event.get("role", "employer"),
                "user_org": event.get("org", ""),
                "session_id": event.get("sessionId", "session-001")
            }
            
        routing_input = {
            "agent_target": agent_target,
            "payload": payload
        }
        
        return supervisor.route_request(routing_input)

    def run_one_iteration(self) -> Optional[Dict[str, Any]]:
        """Processes a single event block from the active queue."""
        if self.use_mock:
            if not self.mock_queue:
                return None
            stream, event = self.mock_queue.pop(0)
            return self.process_event(stream, event)
        else:
            # Poll from Redis streams
            try:
                # Basic non-blocking streams read for demonstration purposes
                streams = {
                    "fabric.events": "0",
                    "verification.requests": "0",
                    "nlq.requests": "0"
                }
                res = self.redis_client.xread(streams, count=1, block=100)
                if not res:
                    return None
                
                for stream_name, messages in res:
                    for msg_id, fields in messages:
                        # Reconstruct dynamic json payload
                        event_data = {}
                        for k, v in fields.items():
                            try:
                                event_data[k] = json.loads(v)
                            except:
                                event_data[k] = v
                                
                        result = self.process_event(stream_name, event_data)
                        
                        # Acknowledge completion (XACK is used with XREADGROUP in production deployment)
                        # We delete elements to prevent infinite loop under xread "0"
                        self.redis_client.xdel(stream_name, msg_id)
                        return result
            except Exception as e:
                logger.error(f"Error polling Redis: {e}")
                time.sleep(1)
        return None
