# FinSight AI Backend

This backend now includes a LangChain-ready MVP architecture with:

- Chat orchestration service
- Market data tools (Twelve Data primary, Finnhub/FMP fallback)
- Financial news aggregation (Finnhub + Marketaux)
- Macro indicators (Finnhub/FMP with mock fallback)
- RBI CSV ingestion endpoint for regulatory context
- In-memory RAG ingestion and retrieval endpoints
- Portfolio valuation snapshot endpoint

## Running locally
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Configuration

1. Copy `.env.example` to `.env`.
2. Keep mock flags enabled for low-limit testing:
	 - `USE_MOCK_MARKET_DATA=true`
	 - `USE_MOCK_NEWS_DATA=true`
	 - `USE_MOCK_MACRO_DATA=true`
	 - `USE_MOCK_REGULATORY_DATA=true`
	 - `USE_LLM_FALLBACK=true`
3. Later, add real provider keys and switch flags off.

Suggested keys for your stack:

- `TWELVE_DATA_API_KEY`
- `FINNHUB_API_KEY`
- `MARKETAUX_API_KEY`
- `FMP_API_KEY`

## API endpoints

- `GET /` basic health message
- `GET /health` service status
- `POST /api/v1/chat` chat with optional tool/RAG context
- `POST /api/v1/chat/knowledge/ingest` ingest text into in-memory RAG index
- `POST /api/v1/chat/knowledge/query` query RAG index directly
- `GET /api/v1/market/quote/{symbol}` quote lookup
- `GET /api/v1/market/ohlc/{symbol}?interval=1day&limit=30` OHLCV lookup
- `GET /api/v1/market/fundamentals/{symbol}` fundamentals lookup
- `GET /api/v1/news/{symbol}?limit=5&from_days=7` aggregated news lookup
- `GET /api/v1/macro/indicators?country=IN` macro indicators
- `POST /api/v1/regulatory/rbi/ingest-csv` parse RBI/DBIE CSV
- `POST /api/v1/portfolio/snapshot` simple portfolio valuation

## Quick test examples

```bash
curl -X POST http://127.0.0.1:8000/api/v1/chat/knowledge/ingest \
	-H "Content-Type: application/json" \
	-d '{"document_id":"master-plan","text":"FinSight helps users monitor stocks and risks."}'
```

```bash
curl -X POST http://127.0.0.1:8000/api/v1/chat \
	-H "Content-Type: application/json" \
	-d '{"query":"Give me latest news and price for AAPL", "use_rag": true, "chat_history": []}'
```
