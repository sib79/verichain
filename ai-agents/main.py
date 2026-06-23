import logging
import sys
import time
import os

# Bootstrapping: Ensure the script's directory is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from src.consumer import EventConsumer

# Set up logging configuration
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger("VeriChainDaemon")

def main():
    logger.info("Initializing VeriChain AI Multi-Agent Service Daemon...")
    consumer = EventConsumer()
    
    logger.info("VeriChain AI worker running. Polling events (Ctrl+C to exit)...")
    try:
        while True:
            # Poll one event from stream
            consumer.run_one_iteration()
            time.sleep(0.5)  # Rest to prevent high CPU utilization
    except KeyboardInterrupt:
        logger.info("Shutting down VeriChain AI worker cleanly...")
        sys.exit(0)

if __name__ == "__main__":
    main()
