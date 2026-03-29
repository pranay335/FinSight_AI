
# FinSight AI - Intelligent Financial Advisory Platform

A comprehensive AI-powered fintech solution designed for three distinct user personas: **Retail Investors**, **Financial Advisors**, and **Portfolio Managers**. FinSight AI aggregates market data, news, macroeconomic indicators, and regulatory information while leveraging LLM-powered intelligence to deliver personalized financial insights.

---

## 🎯 Core Value Proposition

**FinSight AI** eliminates information fragmentation in financial decision-making by:

1. **Unified Intelligence Layer** - AI assistant that understands market context, regulatory constraints, and portfolio dynamics
2. **Role-Based Dashboards** - Tailored UX for retail, advisor, and PM workflows
3. **Real-Time Data Integration** - Market quotes, news sentiment, macro indicators, regulatory updates
4. **Knowledge Management** - RAG (Retrieval-Augmented Generation) for document-based insights
5. **Risk & Performance Tracking** - Portfolio analytics, correlation analysis, rebalancing recommendations

---

## 📋 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│              Frontend (React + Vite)                    │
│  ┌──────────────┬──────────────┬──────────────┐         │
│  │    Retail    │   Advisor    │  Portfolio   │         │
│  │  Dashboard   │  Dashboard   │  Manager Dash│         │
│  └──────────────┴──────────────┴──────────────┘         │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│              Backend (FastAPI)                          │
│  ┌──────────────────────────────────────────────┐       │
│  │         API Router & Dependency Injection    │       │
│  └──────────────────────────────────────────────┘       │
│  ┌─────────┬──────────┬────────┬──────────┐             │
│  │   LLM   │   Chat   │  RAG   │ Market   │  Services  │
│  │ Service │ Service  │Service │ Service  │             │
│  └─────────┴──────────┴────────┴──────────┘             │
│  ┌─────────┬──────────┬────────┐                        │
│  │  News   │  Macro   │Regula- │                        │
│  │ Service │ Service  │ tory   │                        │
│  └─────────┴──────────┴────────┘                        │
└─────────────────────────────────────────────────────────┘
           ↕
┌─────────────────────────────────────────────────────────┐
│    External Data Sources & Vector DB (Chroma)          │
│  OpenAI | Finnhub | NewsAPI | Marketaux | RBI DBIE    │
└─────────────────────────────────────────────────────────┘
```

---

## 🎨 Frontend Implementation

### **Retail Investor Dashboard**
**Purpose:** Empower individual investors with market intelligence, educational content, and portfolio tracking.

**Key Features:**
- **Market Pulse Tiles** - Real-time NIFTY 50, SENSEX, BANK NIFTY indices with 7-day sparklines
- **Sentiment Gauge** - AI-powered sentiment analysis for monitored stocks
- **Watchlist Management** - Track favorite stocks with real-time price updates and change indicators
- **Learning Tips** - Contextual financial education based on market conditions
- **News Feed** - Aggregated financial news with credibility scoring
- **AI Chat Assistant** - Ask market questions with RAG-enhanced context

**Tech Stack:**
- React 18 with Hooks & Context API
- Framer Motion for animations
- Recharts for data visualization
- Zustand for state management (chatStore, marketStore, newsStore)

---

### **Financial Advisor Dashboard**
**Purpose:** Enable advisors to manage client portfolios, monitor regulatory changes, and generate insights at scale.

**Key Features:**
- **Client Table** - Multi-client view with performance metrics and alerts
- **Alert Panel** - Critical alerts for compliance, market events, and client actions
- **Sector Heatmap** - Visual representation of sector performance and correlation
- **Regulatory Updates** - Real-time RBI directives, policy changes, compliance requirements
- **KPI Cards** - Assets under management, risk metrics, compliance status
- **AI Research Assistant** - Generate client briefings, earnings summaries, risk assessments
- **Export Capabilities** - Download reports, copy insights for client communication

**Tech Stack:**
- Same as retail, plus additional visualization components
- Zustand stores: authStore, chatStore

---

### **Portfolio Manager Dashboard**
**Purpose:** Provide institutional-grade portfolio analytics, rebalancing guidance, and macro scenario analysis.

**Key Features:**
- **Portfolio Composition** - Sunburst chart showing sector allocation and individual holdings
- **Risk Metrics Panel** - Value at Risk (VaR), Sharpe Ratio, correlation analysis, drawdown tracking
- **Rebalancing Engine** - AI-driven recommendations based on drift thresholds and market conditions
- **Macro Simulator** - Scenario analysis for interest rate changes, inflation, currency fluctuations
- **Correlation Matrix** - Asset correlation heatmap for diversification assessment
- **Sentiment Timeline** - Historical sentiment trends for portfolio constituents
- **Performance Charts** - Multi-period returns, sector comparison, benchmark tracking

**Tech Stack:**
- Advanced charting with Recharts (LineChart, BarChart, PieChart)
- Real-time risk calculation
- Zustand for portfolio state management

---

## 🔧 Backend Implementation

### **API Architecture**

All endpoints are prefixed with `/api/v1` and organized by domain:

#### **1. Chat & Knowledge Management** (`/chat`)
```
POST /chat
- Query LLM with optional RAG enhancement
- Returns assistant response with tools used

POST /chat/knowledge/ingest
- Ingest documents (text, PDFs) into vector DB
- Chunk and embed for semantic search

POST /chat/knowledge/query
- Query knowledge base for document-based answers
- Returns ranked results with similarity scores
```

**Implementation:**
- LLMService integrates OpenAI GPT models with LangChain
- RAGService uses Chroma vector DB + embeddings
- Lazy-loaded dependencies prevent startup failures
- Fallback mode for LLM unavailability

---

#### **2. Portfolio Analytics** (`/portfolio`)
```
POST /portfolio/snapshot
- Calculate unrealized P&L
- Returns total market value, cost basis, gain/loss percentage
```

**Implementation:**
- Integrates with MarketService for real-time quotes
- Position-level calculations for individual stocks
- P&L calculation with cost averaging support

---

#### **3. News Aggregation** (`/news`)
```
GET /news/{symbol}?limit=5&from_days=7
- Fetch latest news for a stock
- Filter by time range (1-30 days)
- Returns enriched items with credibility scores
```

**Implementation:**
- Aggregates 3+ news sources:
  - **Finnhub** - Financial news, earnings
  - **NewsAPI** - General news coverage
  - **Marketaux** - Market-specific news
- Enriches articles with credibility scoring algorithm
- Handles rate limiting and API fallbacks

---

#### **4. Macroeconomic Indicators** (`/macro`)
```
GET /macro/indicators?country=IN
- Fetch country-level macro indicators
- Returns inflation, GDP growth, rates, unemployment, etc.
```

**Implementation:**
- Country-specific data (default: India)
- Updates synchronized with data releases
- Used by Macro Simulator for scenario analysis

---

#### **5. Regulatory Data** (`/regulatory`)
```
POST /regulatory/rbi/ingest-csv
- Ingest RBI DBIE CSV datasets
- Returns row count, columns, data preview
```

**Implementation:**
- Parses RBI economic databases
- Stores in queryable format for advisor/PM use
- Supports large-scale data ingestion with pagination
- Used for regulatory compliance tracking

---

#### **6. Market Data** (`/market` - implicit via services)
**Implementation:**
- Real-time stock quotes via MarketService
- Deterministic mock mode for testing (default)
- Fallback to mock data when external APIs unavailable
- Used by portfolio snapshot, chat context, and dashboards

---

### **Service Layer Design**

#### **LLMService**
```python
chat(query, chat_history, use_rag=True) → ChatResponse
```
- Extracts stock symbols from natural language queries
- Enriches context from multiple services:
  - Market quotes (prices, change %)
  - News sentiment
  - Macro indicators
  - RAG knowledge base
- Returns response + tools_used (transparency)
- Supports conversation history for context

**Features:**
- Intelligent tool switching based on query intent
- Graceful fallback when LLM unavailable
- Memory management for chat history
- Provider-agnostic (OpenAI by default, fallback mode available)

---

#### **RAGService**
```python
ingest_text(document_id, text, metadata) → chunks_added
query(query, top_k=5) → results
```
- Vector embeddings via LangChain
- Chroma vector DB for storage & retrieval
- Automatic fallback to in-memory store if Chroma unavailable
- Metadata support for filtering by document/sector/date

---

#### **NewsService**
```python
get_news(symbol, limit, from_days) → NewsItem[]
```
- Multi-source aggregation with deduplication
- Credibility scoring algorithm:
  - Source reliability tier
  - Article recency
  - Mention frequency across sources
  - Sentiment consistency checks
- Time-range filtering
- Mock mode for development

---

#### **MarketService**
```python
get_quote(symbol) → StockQuote
```
- Real-time or mock pricing data
- Supports multiple tickers simultaneously
- Used by portfolio snapshot, advisor dashboards
- Deterministic test data in mock mode

---

#### **MacroService**
```python
get_macro_indicators(country) → MacroIndicatorSet
```
- Country-level indicators:
  - Interest rates, inflation, GDP growth
  - Employment rates, currency strength
  - Bond yields, debt ratios
- Historical data for trend analysis
- Supports scenario modeling in PM dashboard

---

#### **RegulatoryService**
```python
ingest_rbi_csv(csv_url, max_rows) → RBIIngestResponse
```
- Parses RBI DBIE CSV datasets
- Returns structured data with column mapping
- Supports preview mode before full ingestion
- Data validation and schema enforcement

---

### **Core Infrastructure**

#### **Configuration** (`app/core/config.py`)
- Environment-driven settings (dev, staging, prod)
- API prefix configuration
- LLM provider selection
- Service URLs and credentials

#### **Security** (`app/core/security.py`)
- User authentication & authorization
- JWT token management
- Role-based access control (Retail/Advisor/PM)

#### **Database** (`app/db/`)
- SQLAlchemy session management
- Custom base models for consistency
- Connection pooling & retry logic

#### **Error Handling**
- Graceful fallbacks for service failures
- Comprehensive error responses with context
- Logging and monitoring hooks

---

## 🔄 Data Flow Examples

### **Scenario 1: Retail User Asks "What's the sentiment on TCS?"**

```
Frontend (Chat Input)
    ↓
LLMService.chat(query="What's the sentiment on TCS?")
    ↓
Extract Symbol: TCS
    ↓
MarketService.get_quote("TCS") → {price: 3950, change: +1.2%}
    ↓
NewsService.get_news("TCS", limit=5) → [news items with credibility scores]
    ↓
RAGService.query("TCS sentiment") → [relevant documents]
    ↓
LLM generates response with context:
    "TCS is trading at ₹3,950 (+1.2%), with positive sentiment from 4/5 
     featured articles. Recent news highlights digital transformation 
     contracts and Q3 beat on margins..."
    ↓
Frontend displays with sources & timestamps
```

---

### **Scenario 2: Advisor Generates Client Briefing**

```
Advisor Dashboard → Request: "Summarize HDFC Q3 earnings"
    ↓
LLMService with RAG-enhanced context
    ↓
Enriches with:
    - HDFC stock quote (real-time price)
    - Q3 earnings data from documents
    - RBI rate outlook
    - Sector performance (Banking)
    - Regulatory updates
    ↓
Generates structured briefing:
    - Executive Summary
    - Key Financial Metrics
    - Risk Assessment
    - Recommendation
    ↓
Export as PDF/Copy to clipboard for client distribution
```

---

### **Scenario 3: PM Runs Macro Scenario**

```
Portfolio Manager Dashboard → MacroSimulator
    ↓
Input: Interest rate +50bps, Inflation +2%
    ↓
MacroService provides base indicators
    ↓
Correlation Matrix shows which assets move with macro factors
    ↓
Rebalancing Engine calculates new allocation:
    - Duration adjustment (fixed income)
    - Sector rotation
    - Currency hedging
    ↓
Risk Metrics updated: VAR, Sharpe, drawdown forecasted
    ↓
Display recommendations with backtested outcomes
```

---

## 🚀 Quick Start

### **Backend Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m app.main  # or: uvicorn app.main:app --reload
```

### **Frontend Setup**
```bash
cd frontend
npm install
npm run dev  # Vite dev server on http://localhost:5173
```

### **Environment Variables**
```
# Backend (.env)
OPENAI_API_KEY=sk-...
FINNHUB_API_KEY=...
NEWSAPI_KEY=...
MARKETAUX_API_KEY=...
USE_LLM_FALLBACK=true  # Enable fallback if LLM unavailable
```

---

## 🔐 Authentication Flow

1. User registers/logs in via `/api/v1/auth` endpoints
2. Backend returns JWT token
3. Frontend stores token in authStore
4. Protected routes require valid JWT in headers
5. Role-based access control enforced per endpoint

**Roles:**
- `retail` - Access to retail dashboard, basic chat, watchlist
- `advisor` - Client management, regulatory updates, advanced briefing
- `pm` - Full portfolio analytics, rebalancing, macro simulation

---

## 📊 Data Freshness & Reliability

| Service | Data Source | Refresh | Fallback |
|---------|------------|---------|----------|
| Market | Finnhub API | Real-time | Mock data |
| News | 3x APIs aggregated | Hourly | Cached results |
| Macro | Government DBs | Daily/Weekly | Historical data |
| Regulatory | RBI DBIE | Manual ingest | Cached documents |
| LLM | OpenAI | On-demand | Rule-based responses |

---

## 🛠️ Technology Stack

**Frontend:**
- React 18 + Hooks
- Vite (build tool)
- Framer Motion (animations)
- Recharts (charts & graphs)
- Zustand (state management)
- Tailwind CSS (styling)

**Backend:**
- FastAPI (Python web framework)
- SQLAlchemy (ORM)
- LangChain (LLM orchestration)
- Chroma (vector DB)
- OpenAI (LLM provider)
- Finnhub, NewsAPI, Marketaux (data sources)

**Infrastructure:**
- Docker & Docker Compose
- PostgreSQL/SQLite (database)
- Redis (optional caching)

---

## 📈 Future Roadmap

1. **Advanced Portfolio Analytics** - Monte Carlo simulations, stress testing
2. **Composite Indices** - Custom benchmarks for advisor clients
3. **Alerts & Notifications** - SMS/Email triggers for price/news events
4. **Mobile Apps** - Native iOS/Android for retail users
5. **Voice Interface** - Conversational AI via voice input
6. **Blockchain Integration** - Tokenized portfolios, settlement tracking
7. **ESG Scoring** - Environmental, social, governance factor analysis
8. **Multi-Currency Support** - Cross-border portfolio management

---

## 📜 License

Proprietary - FinSight AI Hackathon Project

---

## 👥 Team

- **Hackathon Evaluation:** Pranay, Gaurav, Vinay, Umesh
- **Development:** Code Crafters

---

**Last Updated:** March 29, 2026
