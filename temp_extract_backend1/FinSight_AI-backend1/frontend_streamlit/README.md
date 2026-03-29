# FinSight QA Console (Streamlit)

This Streamlit app is a complete QA frontend to test all currently implemented FinSight backend features before building your production frontend.

## Run

```bash
cd frontend_streamlit
pip install -r requirements.txt
streamlit run app.py
```

Default connection values:

- Backend base URL: `http://127.0.0.1:8000`
- API prefix: `/api/v1`

Start backend first:

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## What you can test

### System

- `GET /`
- `GET /health`
- `GET /api/v1/health/integration`

### Chat + Knowledge

- `POST /api/v1/chat`
- `POST /api/v1/chat/knowledge/ingest`
- `POST /api/v1/chat/knowledge/query`

### Market

- `GET /api/v1/market/quote/{symbol}`
- `GET /api/v1/market/ohlc/{symbol}`
- `GET /api/v1/market/fundamentals/{symbol}`

### News + Credibility

- `GET /api/v1/news/{symbol}`
- `POST /api/v1/news/credibility/score`

### Portfolio

- `POST /api/v1/portfolio/snapshot`

### Macro

- `GET /api/v1/macro/indicators`

### Regulatory

- `POST /api/v1/regulatory/rbi/ingest-csv`

### API Playground

- Send custom requests to any path with JSON params/body.

## Notes

- The app includes a sidebar quick-check section for immediate backend connectivity tests.
- Most endpoints support live providers plus automatic mock fallback, depending on backend settings.
