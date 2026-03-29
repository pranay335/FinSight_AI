# FinSight AI — Full Database Architecture Plan

## Tech Stack Decision

| Layer | Choice | Why |
|---|---|---|
| **Database** | **MongoDB** (via `motor` async driver) | Schema-flexible, perfect for nested portfolio/holdings/chat data. Already compatible with Python backend. |
| **ODM** | **Beanie** (Pydantic-Mongo ODM) | Native Pydantic v2, async, works with FastAPI out-of-the-box |
| **Auth** | **JWT (python-jose)** | Stateless, no session server needed |
| **Cache** | **Redis** (optional) | Cache live price/ticker data, not essential for MVP |

---

## User Role Map

FinSight has **3 user types**, each with their own sidebar:

| Role | File | Sidebar Tabs |
|---|---|---|
| **Retail Investor** | `FinSightAI.jsx` | Overview, News Feed, Ask AI, My Portfolio, Alerts, Settings |
| **Financial Advisor** | `advisor.jsx` | Overview, Client Management, AI Research, Portfolio Builder, Reports, Compliance, Market Intel |
| **Portfolio Manager** | `pm.jsx` | Command Center, Risk Engine, Optimization, Fund Universe, Stress Testing, Attribution, Compliance, AI Research, Market Intel |

---

## Collections Overview

```
finsight_db
 ├── users                    → All three user types + auth
 ├── portfolios               → Holdings, sector weights, performance
 ├── chat_sessions            → Persistent AI conversation threads
 ├── alerts                   → User alerts + notification config
 ├── news_signals             → Verified / Unverified / Suspicious news
 ├── advisor_clients          → Advisor → Client relationships
 ├── compliance_records       → SEBI audit logs + checklist state
 ├── fund_universe            → Fund catalog (PM: Fund Universe tab)
 ├── stress_scenarios         → Saved scenario runs (PM: Stress Testing)
 ├── attribution_reports      → Attribution snapshots (PM: Attribution)
 └── settings                 → Per-user notification + app preferences
```

---

## Collection 1 — `users`

**Used by:** All three roles for auth, profile, sidebar greeting  
**Sidebar relevance:** Sidebar greeting card, user switcher dropdown

```js
{
  _id:           ObjectId,
  email:         String,           // unique, login
  password_hash: String,           // bcrypt
  name:          String,           // "Arjun Sharma"
  role:          Enum("retail_investor", "financial_advisor", "portfolio_manager"),
  avatar_initials: String,         // "AS" — top right nav avatar
  created_at:    DateTime,
  last_login:    DateTime,

  // Sidebar greeting block values
  greeting_name: String,           // "Good morning, Arjun 👋"
  portfolio_summary: {             // Cached, refreshed daily
    total_value: Decimal,          // ₹42.8L
    daily_change_pct: Float,       // +1.2%
    currency: String,              // "INR"
  },

  // For Advisor role
  aum_managed:   Decimal,          // ₹24.7Cr (shown in advisor sidebar)
  client_count:  Int,              // 18 (badge on Client Management tab)

  // For PM role
  total_aum:     Decimal,          // ₹482Cr
  ai_health_score: Int,            // 88 (Command Center KPI)
}
```

**API Endpoints:**
- `POST /auth/register` — Create user
- `POST /auth/login` → returns JWT
- `GET /auth/me` → current user profile for sidebar

---

## Collection 2 — `portfolios`

**Used by:** All roles  
**Sidebar relevance:**
- **Retail:** My Portfolio tab — holdings table, sector pie, P&L
- **Advisor:** Portfolio Builder tab — client portfolio construction
- **PM:** Command Center KPIs, Risk Engine, Optimization, Attribution

```js
{
  _id:         ObjectId,
  user_id:     ObjectId,           // ref → users._id
  owner_role:  String,             // "retail_investor" etc.
  portfolio_name: String,          // "Main Portfolio"
  benchmark:   String,             // "NIFTY 500"
  created_at:  DateTime,

  // Live snapshot (updated on each poll / market open)
  total_value:    Decimal,         // ₹42,82,350
  daily_pnl:      Decimal,         // ₹3,240
  daily_pnl_pct:  Float,           // 0.67
  total_pnl:      Decimal,         // Lifetime P&L
  total_pnl_pct:  Float,

  // Risk metrics (computed by agent / quant engine)
  metrics: {
    var_95:        Decimal,        // ₹1.24L — VaR at 95% confidence
    cvar_95:       Decimal,        // ₹1.87L — Conditional VaR
    sharpe_ratio:  Float,          // 2.41
    sortino_ratio: Float,
    beta:          Float,          // 0.84
    alpha_ytd:     Float,          // +4.8%
    volatility:    Float,          // 14.2% (σ)
    max_drawdown:  Float,          // 8.4%
    tracking_error: Float,         // 3.2%
    info_ratio:    Float,          // 1.46
  },

  // Holdings array
  holdings: [
    {
      ticker:      String,         // "RELIANCE"
      isin:        String,         // "INE002A01018"
      exchange:    String,         // "NSE"
      sector:      String,         // "Energy & Retail"
      category:    String,         // "Large Cap"
      qty:         Int,            // 120
      avg_buy:     Decimal,        // ₹2,450.00
      cmp:         Decimal,        // ₹2,982.40 (live, from market feed)
      pnl:         Decimal,        // +₹63,888
      pnl_pct:     Float,          // +21.7%
      weight_pct:  Float,          // 18.3% of portfolio
      beta:        Float,          // 0.92
      var_contrib: Decimal,        // ₹22,400 (risk contribution)
    }
  ],

  // Sector allocation (computed from holdings)
  sector_allocation: [
    { sector: "Banking & Finance", weight_pct: 32.4, color: "#006B5C" },
    { sector: "IT Services",       weight_pct: 18.2, color: "#00BFA5" },
    { sector: "Energy",            weight_pct: 14.1, color: "#46BBAC" },
    { sector: "Consumer",          weight_pct: 10.5, color: "#85F6E5" },
    { sector: "Others",            weight_pct: 24.8, color: "#E2E8F0" },
  ],

  // Equity curve data (historical value snapshots)
  equity_curve: [
    { date: "2025-01-01", value: 3200000, benchmark_value: 3180000 },
    { date: "2025-02-01", value: 3650000, benchmark_value: 3510000 },
    // ...monthly snapshots
  ],

  // Compliance status (used by Advisor + PM pages)
  compliance_status: Enum("compliant", "tech_overweight", "rebalance_available"),
  health_score:      Int,          // 76 — circular score badge
}
```

**API Endpoints:**
- `GET /portfolio/me` — Retail investor's own portfolio
- `POST /portfolio/holdings/add` — Add a stock
- `GET /portfolio/{id}/metrics` — Fetch freshly computed risk stats
- `GET /portfolio/{id}/equity-curve` — For the bar chart

---

## Collection 3 — `chat_sessions`

**Used by:** All roles (AI Research / Ask AI tab)  
**Sidebar relevance:** Ask AI (Retail), AI Research (Advisor + PM)

```js
{
  _id:         ObjectId,
  user_id:     ObjectId,           // ref → users
  role:        String,             // "retail_investor" | "financial_advisor" | "portfolio_manager"
  title:       String,             // Auto-generated, e.g. "Green Energy Analysis"
  created_at:  DateTime,
  updated_at:  DateTime,

  messages: [
    {
      msg_id:     String,          // UUID
      role:       Enum("user", "ai"),
      content:    String,
      timestamp:  DateTime,
      tool_trace: [                // What tools the agent used
        { tool: "market_data", query: "RELIANCE price" }
      ],
      citations:  [String],        // Source chips shown under AI messages
      is_flagged: Boolean,         // "Suspicious Report Detected" card
      flag_reason: String,
    }
  ],

  // Quick suggestions (auto-generated based on portfolio)
  quick_suggestions: [String],     // ["Run VaR analysis", "Compliance check"]
}
```

**API Endpoints:**
- `GET /chat/sessions` — List user's conversation threads
- `POST /chat/sessions` — Start new session
- `POST /chat/sessions/{id}/message` — Send message (calls Agent)
- `DELETE /chat/sessions/{id}` — Clear session

**Frontend change needed:** Pass `session_id` with each `sendChatMessage` call instead of the full history array.

---

## Collection 4 — `alerts`

**Used by:** Retail (Alerts tab), Advisor (Compliance badge), PM (Compliance tab)  
**Sidebar relevance:** Badge counts on Alerts tab (retail: 3), Compliance tab (advisor: 2)

```js
{
  _id:        ObjectId,
  user_id:    ObjectId,
  type:       Enum("portfolio_risk", "news_verified", "compliance", "suspicious"),
  severity:   Enum("critical", "warning", "info"),
  title:      String,             // "Portfolio Risk: Tech Overweight"
  body:       String,             // Full message
  ticker:     String,             // Related stock, if any
  action_url: String,             // "See Rebalancing"
  is_read:    Boolean,
  created_at: DateTime,

  // Configuration (Settings page)
  user_alert_prefs: {             // stored separately in settings, ref here
    portfolio_risk:   Boolean,
    new_rbi_sebi:     Boolean,
    suspicious_stocks: Boolean,
    portfolio_rebalancing: Boolean,
  }
}
```

**API Endpoints:**
- `GET /alerts?unread=true` — Returns count for badge
- `PATCH /alerts/{id}/read` — Mark as read
- `GET /alerts/feed` — Full alerts list for Alerts tab

---

## Collection 5 — `news_signals`

**Used by:** Retail (News Feed), Advisor (Market Intel), PM (Market Intel)  
**Sidebar relevance:** Badge "42 NEW" on News Feed tab

```js
{
  _id:           ObjectId,
  published_at:  DateTime,
  source:        String,          // "Reuters", "Bloomberg"
  headline:      String,
  summary:       String,
  full_text_url: String,
  image_url:     String,

  // AI Verification
  verification:  Enum("verified", "unverified", "suspicious"),
  credibility_score: Int,         // 0–100 (shown as badge)
  category:      Enum("equities", "crypto", "global_macro", "regulatory"),
  tags:          [String],        // ["RBI", "monetary_policy"]

  // Related tickers
  related_tickers: [String],      // ["RELIANCE", "HDFC"]

  // Suspicious signal extra
  flag_reason:   String,          // "Bot-farm detected. Voice biometric fail."
  do_not_trade:  Boolean,

  // Stats
  views:         Int,
  sources_count: Int,             // "cross-verified from 8 sources"
}
```

**API Endpoints:**
- `GET /news?category=all&verified=true` — For News Feed tab
- `GET /news?verification=suspicious` — For Suspicious column in Market Intel
- `GET /news/count/new?since={last_visit}` — Badge count

---

## Collection 6 — `advisor_clients`

**Used by:** Financial Advisor only  
**Sidebar relevance:** Client Management tab — table of clients + badge count

```js
{
  _id:          ObjectId,
  advisor_id:   ObjectId,         // ref → users
  client_name:  String,           // "Rahul Mehta"
  client_email: String,
  risk_profile: Enum("conservative", "moderate", "aggressive"),
  portfolio_id: ObjectId,         // ref → portfolios (client's portfolio)

  // Display data
  aum:          Decimal,          // ₹1.2Cr (shown in client row)
  ytd_return:   Float,            // +14.2%
  health_score: Int,              // 76

  // Status flags (drive the badge counts)
  compliance_flag: Boolean,       // Orange badge on tab
  rebalance_flag:  Boolean,
  onboarded_at: DateTime,
  last_review:  DateTime,

  suitability: {
    risk_score:   Int,
    objectives:   [String],       // ["income", "growth"]
    horizon_yrs:  Int,
    kyc_verified: Boolean,
  },

  contact: {
    phone:  String,
    dob:    Date,
    pan:    String,               // Masked: ABCDE1234F
  }
}
```

**API Endpoints:**
- `GET /advisor/clients` — List with summary for Client Management tab
- `GET /advisor/clients/{id}` — Full client detail panel
- `POST /advisor/clients` — Add new client
- `PATCH /advisor/clients/{id}` — Update flags / run rebalance

---

## Collection 7 — `compliance_records`

**Used by:** Advisor (Compliance tab), PM (Compliance tab)  
**Sidebar relevance:** Amber badge count on Compliance tab

```js
{
  _id:          ObjectId,
  user_id:      ObjectId,
  user_role:    String,           // "financial_advisor" | "portfolio_manager"
  audit_date:   DateTime,
  score:        Int,              // 94 — shown in ring dial
  status:       Enum("compliant", "review_required", "breach"),

  checklist: [
    {
      rule_code:  String,         // "sebi_min_ticket_size"
      rule_label: String,         // "Min Ticket Size ₹50L"
      status:     Enum("pass", "review", "fail"),
      last_checked: DateTime,
      notes:      String,
    }
  ],

  audit_trail: [
    {
      action:    String,          // "Portfolio rebalanced — HDFC → Reliance"
      actor:     String,          // "System" | user name
      timestamp: DateTime,
      category:  Enum("trade", "report", "alert", "kyc"),
    }
  ],

  deadlines: [
    {
      label:      String,         // "Monthly Report"
      due_date:   Date,
      days_left:  Int,            // Computed on read
      is_urgent:  Boolean,        // < 3 days
    }
  ]
}
```

**API Endpoints:**
- `GET /compliance/score` — Score + checklist for the tab
- `GET /compliance/audit-trail` — Audit log list
- `GET /compliance/deadlines` — Deadline panel

---

## Collection 8 — `fund_universe`

**Used by:** PM only (Fund Universe tab)

```js
{
  _id:           ObjectId,
  fund_name:     String,          // "HDFC Flexi Cap"
  fund_house:    String,          // "HDFC AMC"
  category:      Enum("large_cap", "mid_cap", "small_cap", "debt", "hybrid", "thematic"),
  aum_cr:        Decimal,         // 42300 Cr
  nav:           Decimal,
  inception_date: Date,

  performance: {
    return_1y:   Float,           // 18.2%
    return_3y:   Float,
    return_5y:   Float,
    sharpe:      Float,           // 2.41
    sortino:     Float,
    alpha:       Float,           // +4.8%
    max_drawdown: Float,
  },

  top_holdings: [                 // Top 5 stocks
    { ticker: "RELIANCE", weight_pct: 9.2 }
  ],

  risk_level: Enum("low", "moderate", "high"),
  ratings: {
    value_research: Int,          // 5 stars → store as 1–5
    crisil:         String,       // "Rank 1"
  },

  manager_name: String,
  last_nav_date: Date,
}
```

**API Endpoints:**
- `GET /funds?category=large_cap&min_sharpe=2&min_aum=5000` — Filtered fund list
- `GET /funds/{id}` — Fund deep-dive panel

---

## Collection 9 — `stress_scenarios`

**Used by:** PM only (Stress Testing tab)

```js
{
  _id:           ObjectId,
  user_id:       ObjectId,
  portfolio_id:  ObjectId,
  scenario_name: String,          // "2008 Financial Crisis"
  is_preset:     Boolean,         // true = pre-loaded, false = custom
  run_at:        DateTime,

  // Input parameters
  params: {
    market_crash_pct: Float,      // -34.0
    rate_change_bps:  Int,        // 0
    oil_price_change: Float,      // 0
    inr_usd_change:   Float,      // 0
  },

  // Results
  result: {
    portfolio_impact_pct: Float,  // -34.2
    portfolio_impact_abs: Decimal,
    per_asset_impact: [
      { ticker: "RELIANCE", impact_pct: -38.4 }
    ],
    ai_summary: String,           // Narrative paragraph
    hedging_suggestions: [String],
  }
}
```

**API Endpoints:**
- `GET /stress/presets` — Load preset scenario cards
- `POST /stress/run` — Run a scenario (calls quant engine)
- `GET /stress/history` — Past scenario runs

---

## Collection 10 — `settings`

**Used by:** All roles (Settings tab in Retail sidebar)

```js
{
  _id:      ObjectId,
  user_id:  ObjectId,

  notifications: {
    portfolio_risk:        Boolean,   // Alert toggles shown on Alerts screen
    new_rbi_sebi:          Boolean,
    suspicious_stocks:     Boolean,
    portfolio_rebalancing: Boolean,
    email_digest:          Boolean,
    push_notifications:    Boolean,
  },

  display: {
    currency:    String,         // "INR"
    date_format: String,         // "DD MMM YYYY"
    theme:       Enum("light", "dark"),  // Future dark mode toggle
  },

  security: {
    two_factor_enabled: Boolean,
    last_password_change: DateTime,
    active_sessions: Int,
  }
}
```

**API Endpoints:**
- `GET /settings` — Load user settings
- `PATCH /settings` — Update specific preference keys

---

## What Each Sidebar Tab Reads & Writes

### Retail Investor (`FinSightAI.jsx`)

| Tab | Reads | Writes |
|---|---|---|
| **Overview** | `users.portfolio_summary`, `portfolios.metrics`, `news_signals` (3 items) | — |
| **News Feed** | `news_signals` (paginated, filtered) | — |
| **Ask AI** | `chat_sessions.messages` for session | `chat_sessions.messages` (new messages) |
| **My Portfolio** | `portfolios.holdings`, `portfolios.sector_allocation`, `portfolios.metrics` | `portfolios.holdings` (add stock) |
| **Alerts** | `alerts` (full list) | `alerts.is_read` |
| **Settings** | `settings` | `settings` (all fields) |

### Financial Advisor (`advisor.jsx`)

| Tab | Reads | Writes |
|---|---|---|
| **Overview** | `users.aum_managed`, `advisor_clients` (summary), `portfolios.metrics` (aggregated), `news_signals` (3 items) | — |
| **Client Management** | `advisor_clients` (full list with portfolio) | `advisor_clients` (add/update client) |
| **AI Research** | `chat_sessions` for advisor role | `chat_sessions.messages` |
| **Portfolio Builder** | `advisor_clients.portfolio_id` → `portfolios.holdings` | `portfolios.holdings`, `portfolios.sector_allocation` |
| **Reports** | `portfolios.equity_curve`, `portfolios.metrics`, `advisor_clients` | — (generates export) |
| **Compliance** | `compliance_records` (advisor), `advisor_clients.compliance_flag` | `compliance_records.checklist` |
| **Market Intel** | `news_signals` (all 3 columns), count `news_signals.views` | — |

### Portfolio Manager (`pm.jsx`)

| Tab | Reads | Writes |
|---|---|---|
| **Command Center** | `portfolios.metrics`, `portfolios.equity_curve`, `portfolios.sector_allocation`, `news_signals` (3 items), `users.ai_health_score` | — |
| **Risk Engine** | `portfolios.metrics`, `portfolios.holdings[].var_contrib`, `portfolios.holdings[].beta` | — |
| **Optimization** | `portfolios.metrics.sharpe_ratio`, `portfolios.sector_allocation` | `portfolios.sector_allocation` (after apply) |
| **Fund Universe** | `fund_universe` (full collection, filtered) | — |
| **Stress Testing** | `stress_scenarios` (presets), `portfolios.holdings` | `stress_scenarios` (new run result) |
| **Attribution** | `attribution_reports` (or computed from `portfolios.equity_curve`) | — |
| **Compliance** | `compliance_records` (PM version), deadlines | `compliance_records.checklist` |
| **AI Research** | `chat_sessions` for PM role | `chat_sessions.messages` |
| **Market Intel** | `news_signals` (3 columns) | — |

---

## FastAPI Route Structure

```
backend/app/api/endpoints/
  ├── auth.py          → /auth/register, /auth/login, /auth/me
  ├── chat.py          → /chat/* (already exists — extend with session_id)
  ├── portfolio.py     → /portfolio/me, /portfolio/{id}/...
  ├── alerts.py        → /alerts/...
  ├── news.py          → /news/...
  ├── advisor.py       → /advisor/clients/...
  ├── compliance.py    → /compliance/...
  ├── funds.py         → /funds/...
  └── stress.py        → /stress/...
```

---

## Implementation Order (Recommended)

| Phase | What to Build | Unblocks |
|---|---|---|
| **1** | `users` collection + Auth endpoints | Everything needs user_id |
| **2** | `portfolios` collection + My Portfolio tab | Retail Portfolio, PM Command Center |
| **3** | `chat_sessions` collection + session_id wiring | Persistent chat history |
| **4** | `alerts` collection | Badge counts + Alerts tab |
| **5** | `news_signals` collection | News Feed + Market Intel |
| **6** | `advisor_clients` | Advisor Client Management tab |
| **7** | `compliance_records` | Both Compliance tabs |
| **8** | `fund_universe`, `stress_scenarios` | PM-only tabs |
| **9** | `settings` | Settings tab across all users |

---

## Backend Dependencies to Add

```txt
motor==3.3.2          # Async MongoDB driver
beanie==1.25.0        # Async ODM for MongoDB
python-jose==3.3.0    # JWT auth
passlib[bcrypt]==1.7.4 # Password hashing
python-multipart      # Form data parsing
```

And add to `.env`:
```env
MONGODB_URI=mongodb://localhost:27017
DB_NAME=finsight_db
JWT_SECRET=<your-random-secret>
JWT_EXPIRE_MINUTES=1440
```

> [!IMPORTANT]
> **The `chat.py` endpoint must be updated** to accept a `session_id` field. Instead of the frontend sending the full `history[]`, 
> the backend should load it from `chat_sessions` using the `session_id`, making conversations persistent across browser refreshes.

> [!TIP]
> Start MongoDB locally with `mongod` or use **MongoDB Atlas** (free tier) for a cloud-hosted option — no local installation required.
