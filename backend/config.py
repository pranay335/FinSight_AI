# FinSight AI — Configuration
# Copy this file to .env and fill in your API keys

import os
from dotenv import load_dotenv

# Always prefer the latest values from .env for local runs.
load_dotenv(override=True)

import re
# ─── LLM ──────────────────────────────────────────────────────
GROQ_API_KEYS = []
try:
    with open(".env", "r") as f:
        content = f.read()
        # Find all keys like GROQ_API_KEY, GROQ_API_KEY1, GROQ_API_KEYS=...
        matches = re.findall(r"GROQ_API_KEY.*=(.+)", content)
        for m in matches:
            for key in m.split(","):
                if key.strip() and key.strip() not in GROQ_API_KEYS:
                    GROQ_API_KEYS.append(key.strip())
except Exception:
    pass

if not GROQ_API_KEYS:
    GROQ_API_KEYS = [os.getenv("GROQ_API_KEY", "")]

GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

# ─── Market Data APIs ─────────────────────────────────────────
TWELVE_DATA_API_KEY = os.getenv("TWELVE_DATA_API_KEY", "")
FINNHUB_API_KEY     = os.getenv("FINNHUB_API_KEY", "")
FMP_API_KEY         = os.getenv("FMP_API_KEY", "")
MARKETAUX_API_KEY   = os.getenv("MARKETAUX_API_KEY", "")

# ─── ChromaDB ─────────────────────────────────────────────────
CHROMA_DB_PATH      = os.getenv("CHROMA_DB_PATH", "./chroma_db")
CHROMA_COLLECTION   = "finsight_rag"

# ─── Embedding Model ──────────────────────────────────────────
EMBEDDING_MODEL     = "all-MiniLM-L6-v2"
EMBEDDING_LOCAL_ONLY = os.getenv("EMBEDDING_LOCAL_ONLY", "true").lower() == "true"
EMBEDDING_ALLOW_ONLINE_FALLBACK = os.getenv("EMBEDDING_ALLOW_ONLINE_FALLBACK", "false").lower() == "true"

# ─── Knowledge Base ───────────────────────────────────────────
KB_PATH = os.path.join(os.path.dirname(__file__),
                       "knowledge_base", "finsight_rag_knowledge_base.json")

# ─── Trust Score Thresholds ───────────────────────────────────
TRUST_SCORE_OFFICIAL   = 95   # RBI / SEBI official docs
TRUST_SCORE_EXCHANGE   = 85   # NSE / BSE data
TRUST_SCORE_NEWS       = 70   # Financial news portals
TRUST_SCORE_COMPUTED   = 60   # Agent-computed values

# ─── Agent ────────────────────────────────────────────────────
AGENT_VERBOSE      = True
MEMORY_WINDOW_K    = 10       # last 10 turns remembered
MAX_ITERATIONS     = 8        # max agent tool calls per query
