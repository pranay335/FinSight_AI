# FinSight AI — Portfolio Manager (`pm.jsx`) Full Build Plan

## Design System Constraints (DO NOT CHANGE)

All new pages must use the **existing `C` token object** already in `pm.jsx`:

```js
const C = {
  bg:      "#F4F7FB",
  surface: "#FFFFFF",
  panel:   "#F4F7FB",
  teal:    "#00BFA5",
  text:    "#0B1C3F",
  soft:    "#718096",
  red:     "#EF4444",
  amber:   "#F59E0B",
  border:  "rgba(216,227,240,0.4)",
  shadow:  "0 2px 12px rgba(11,28,63,0.08)",
  grad:    "linear-gradient(135deg, #00BFA5, #0B1C3F)",
  navy:    "#0B1C3F",
};
```

Fonts already imported: **Sora** (headings), **Inter** (body), **JetBrains Mono** (numbers).

---

## Reference Screenshots Analysed

| Screenshot | Key UI Patterns Observed |
|---|---|
| `portfolio_manager_dashboard/screen.png` | KPI row (VaR, Sharpe, Volatility, DrawDown, Alpha, AI Health), equity curve bar chart, AI Optimizer sliders, Sector Treemap, Market Intel news panel |
| `unified_pm_dashboard/screen.png` | Wider top nav, risk stats row, candlestick chart, Insight Engine chat input, Sector Allocation tiles, Scenario Lab panel, Portfolio Optimizer |
| `portfolio_market_alerts/screen.png` | Holdings table (Ticker, Qty, Avg Buy, CMP, P&L, Weight), Sector donut, AI Rebalancing table, Critical Alerts list, Alert toggles |
| `news_feed_intelligence/screen.png` | Verified / Unverified / Suspicious 3-column layout, credibility scores, AI ingestion counter |
| `ai_chat_intelligence/screen.png` | Full-width chat, Live Intelligence sidebar panel (sentiment score, top movers), suspicious report cards |

---

## Ticker Bar (Global, appears on every tab)

Replace the bare "Live Market Snapshot" block with a proper **scrolling ticker strip** across the top:

```
● NIFTY 50  22,096.75  +0.42%   ● SENSEX  73,158.24  +0.38%   ● RELIANCE ...
```

- Teal dot = gaining, Red dot = falling
- Auto-scrolling marquee animation (same as `advisor.jsx` `TickerBar`)

---

## Tab 1 — `pm-dashboard` → Command Center ✦ Primary Screen

> **Matches:** `portfolio_manager_dashboard/screen.png`  
> This is the main landing screen. It must be stunning.

### Layout
```
[Ticker Bar]
[Header: Good morning, [PM Name] | Portfolio: ₹482Cr +1.2%]
[KPI Row — 6 cards]
[Left 60%: Portfolio Equity Curve]   [Right 40%: AI Optimizer panel]
[Left 60%: Sector Allocation Treemap] [Right 40%: Market Intel News feed]
```

### KPI Row (6 Cards)
| Metric | Value | Sub-label |
|---|---|---|
| VAR (95%) | ₹1.24L | ↘ -4.2% (Low Risk) |
| SHARPE RATIO | 2.41 | ✔ Superior Alpha |
| VOLATILITY (σ) | 14.2% | ~ Sector Baseline |
| MAX DRAWDOWN | 8.4% | ✔ Within Limits |
| ALPHA (YTD) | +4.8% | ↑ vs Nifty 50 |
| AI HEALTH | 88/100 | ⚡ Balanced Growth |

- Cards use `C.surface`, `C.border`, `C.shadow`
- Green values: `C.teal`, Negative: `C.red`
- Numbers use `JetBrains Mono` class `.mono`

### Portfolio Equity Curve (Left panel)
- **Type:** Bar chart rendered in pure SVG/CSS (no Chart.js — keep zero-dependency)
- Bars show monthly portfolio net returns vs Nifty benchmark
- Toggle buttons: `Price` | `Volume` | `MACD`
- Chips: `LIVE` `1H` 
- Legend: "● Portfolio Net  ● Benchmark (Nifty)"
- Download link: "Download Detailed CSV Report"

### AI Optimizer (Right panel)
- 3 slider controls:
  1. RISK TOLERANCE → "Moderate (6/10)"
  2. RETURN OBJECTIVE → "Target 18% p.a."
  3. AI CONFIDENCE FILTER → "High (>85%)"
- CTA Button: `✦ Generate Rebalance Order` (filled teal, full width)
- Warning card below: amber bg — "Drift Detected: IT sector weight exceeded mandate by 4.2%..."

### Sector Allocation Treemap (Left bottom)
- 5 tiles, sized by portfolio weight:
  - Banking & Finance: 32.4% (largest, dark teal `#005F56`)
  - IT Services: 18.2% (medium, `C.teal`)
  - Energy: 14.1% (medium, desaturated teal)
  - Consumer: 10.5% (small)
  - Others: 24.8% (small, grey)
- Pure CSS grid treemap — no library

### Market Intel (Right bottom)
- 3 news items with icon + headline + snippet
- At bottom: `● AI THINKING...` label + quoted insight in a light blue card

---

## Tab 2 — `pm-risk` → Risk Engine

> Advanced VaR, stress, correlation analysis  

### Layout
```
[Header: Risk Engine — Live Risk Monitor]
[Top Row: 5 risk KPIs]
[Left: VaR Breakdown Table]   [Right: Correlation Heatmap (7x7 CSS grid)]
[Bottom Wide: Risk Factor Attribution Bar Chart]
```

### KPI Row (5 cards)
- Portfolio VaR (95%): ₹1.24L
- Expected Shortfall (CVaR): ₹1.87L
- Portfolio Beta: 0.84
- Tracking Error: 3.2%
- Information Ratio: 1.46

### VaR Breakdown Table
| Asset | Weight | VaR Contrib | Beta | Delta |
|---|---|---|---|---|
| RELIANCE | 18.3% | ₹22,400 | 0.92 | — |
| TCS | 12.1% | ₹18,100 | 1.18 | — |
| HDFCBANK | 22.4% | ₹28,700 | 0.76 | — |

- Row hover: light blue highlight
- Sort by column headers

### Correlation Heatmap
- 7x7 pure CSS grid (RELIANCE, TCS, HDFC, INFY, ADANI, ICICI, NIFTY)
- Color scale: deep teal (1.0) → white (0.0) → deep red (-1.0)
- Each cell shows correlation value as `.mono` text

### Risk Factor Attribution
- Horizontal bar chart (pure SVG)
- Factors: Market Risk, Sector Concentration, Liquidity Risk, Currency Risk, Regulatory Risk
- Each bar has `C.teal` + a small risk percentage label

---

## Tab 3 — `pm-optimizer` → Optimization

> **Matches:** Portfolio Optimizer section in `unified_pm_dashboard/screen.png`

### Layout
```
[Header: Portfolio Optimizer]
[Left 60%: Optimizer Controls]   [Right 40%: Rebalancing Strategy Table]
[Bottom: Efficient Frontier Chart (SVG curve)]
```

### Optimizer Controls (Left)
- Risk Tolerance slider → Conservative → Aggressive (current: Moderate-High)
- Target Return slider → "14.5% p.a."
- Max Drawdown Limit slider → "12%"
- Benchmark dropdown → Nifty 500 / Nifty 50 / Custom
- `✦ Optimize Portfolio` CTA button (teal, full-width)

### Sharpe Display
- Large circular dial showing current Sharpe: **2.14**
- Teal ring-fill based on score (inner text `.mono`)

### Rebalancing Strategy Table (Right)
| Asset | Current | Recommended | Action |
|---|---|---|---|
| Large Cap | 42% | 38% | ↓ Reduce |
| Mid Cap | 18% | 22% | ↑ Increase |
| Gold ETF | 5% | 10% | ↑ Increase |
| Cash | 8% | 5% | ↓ Reduce |

- Action: `↓` in `C.red`, `↑` in `C.teal`
- Footer buttons: `Apply` (filled teal) + `Export` (ghost)

### Efficient Frontier (Bottom)
- SVG curve: dots along the frontier, portfolio dot highlighted in teal
- X-axis: Risk (σ), Y-axis: Expected Return
- Zones: Conservative, Moderate, Aggressive shaded

---

## Tab 4 — `pm-funds` → Fund Universe

> Screen for discovering and filtering all funds in the investable universe

### Layout
```
[Header: Fund Universe — 1,240 Funds Tracked]
[Filters Row: Category | AUM | Sharpe | Rating | Risk Level]
[Fund Table — searchable, sortable, paginated]
[Right Panel: Selected Fund Deep Dive]
```

### Filter Bar
- Category dropdown: Large Cap / Mid Cap / Small Cap / Debt / Hybrid / Thematic
- Minimum AUM: slider (₹100Cr – ₹50,000Cr)  
- Minimum Sharpe: 0.5 – 3.0
- Risk Level: Low / Moderate / High chips

### Fund Table Columns
| Fund Name | Category | AUM | 1Y Return | Sharpe | Alpha | Rating |
|---|---|---|---|---|---|---|
| HDFC Flexi Cap | Large Cap | ₹42,300Cr | 18.2% | 2.41 | +4.8% | ★★★★★ |
| Axis Midcap | Mid Cap | ₹21,000Cr | 22.1% | 2.08 | +6.1% | ★★★★ |

- Alternating row colours
- Click a row → opens Right Panel

### Selected Fund Deep Dive (Right Panel)
- Fund name, manager, category badge
- Performance chart (mini 12-bar SVG)
- 5 stats: AUM, NAV, Sharpe, Sortino, Max DD
- Top Holdings mini-list (top 5 stocks)
- `+ Add to Portfolio` button

---

## Tab 5 — `pm-stress` → Stress Testing

> Scenario stress tests on the current portfolio

### Layout
```
[Header: Stress Testing — Scenario Lab]
[Preset Scenarios Grid (2x3)]
[Custom Scenario Builder]
[Impact Result Panel]
```

### Preset Scenario Cards (6)
1. **2008 Financial Crisis** → -34.2% portfolio impact
2. **COVID-19 March 2020** → -28.7%
3. **RBI Rate Hike 100bps** → -4.2%
4. **USD/INR Depreciation 10%** → -2.8%
5. **Oil Price Spike +40%** → -6.3%
6. **Global Recession (mild)** → -18.4%

- Each card: scenario name, estimated impact (red if negative), `Run` button
- Active card highlighted with teal border

### Custom Scenario Builder
- Parameter inputs: Rate Change, Oil Price, INR/USD, Market Crash %
- `Run Custom Simulation` teal CTA button

### Impact Result Panel (shown after running)
- Bar chart: per-asset impact
- Text summary: AI-generated narrative
- "Hedging Suggestions" from AI

---

## Tab 6 — `pm-attribution` → Attribution

> Performance attribution — where the alpha came from

### Layout
```
[Header: Return Attribution — YTD]
[Top: Attribution Summary Bar (Brinson model)]
[Left: Attribution Breakdown Table]   [Right: Contribution Waterfall Chart]
[Bottom: Sector-level Attribution heatmap tiles]
```

### Attribution Summary Bar
- 3 stacked segments: 
  - Asset Allocation Effect: +2.1%
  - Security Selection Effect: +3.4%
  - Interaction Effect: -0.7%
  - **Total Alpha: +4.8%** (teal label)

### Attribution Table
| Sector | Portfolio Weight | Benchmark Weight | Portfolio Return | Benchmark Return | Allocation | Selection | Total |
|---|---|---|---|---|---|---|---|
| Banking | 32.4% | 28.1% | +21.3% | +18.6% | +0.4% | +0.8% | +1.2% |
| IT | 18.2% | 22.0% | +14.2% | +16.8% | -0.3% | -0.5% | -0.8% |

### Waterfall Chart (SVG)
- Vertical bars rising or falling from 0% baseline
- Each bar labeled by sector
- Final bar shows total alpha in teal

---

## Tab 7 — `pm-compliance` → Compliance

> SEBI PM Regulations 2020 compliance dashboard

### Layout
```
[Header: Compliance Monitor — SEBI PMS Reg 2020]
[Compliance Score Card: 94/100]
[Compliance Checklist Table]
[Audit Trail Log]
[Upcoming Deadlines]
```

### Compliance Score Card
- Large circular score: **94/100** (green ring)
- Status badge: `● COMPLIANT`
- Sub-text: "Last audited: 28 Mar 2026"

### Compliance Checklist
| Rule | Status | Details |
|---|---|---|
| Min ticket size ₹50L | ✔ Pass | All clients above threshold |
| Monthly reports sent | ✔ Pass | 12/12 clients notified |
| Risk profiling complete | ✔ Pass | All portfolios suitability-matched |
| Conflict of Interest disclosure | ⚠ Review | 1 related-party transaction pending |
| F&O derivative limits | ✔ Pass | Within SEBI exposure limits |

### Audit Trail Log
- Timestamped list of actions: "Portfolio rebalanced — HDFC → Reliance", "New client KYC uploaded", etc.
- Filter: All / Trades / Reports / Alerts

### Upcoming Deadlines
- "Monthly report due: 31 Mar" → 2 days
- "Quarterly SEBI filing: 15 Apr" → 17 days
- Red badge for near deadlines

---

## Tab 8 — `pm-research` → AI Research

> **Matches:** `ai_chat_intelligence/screen.png`  
> Full-screen AI chat, wired to backend with `portfolio_manager` role

### Layout
```
[Left 70%: Chat Interface]   [Right 30%: Live Intelligence Sidebar]
```

### Chat Interface
- Same `handleSend` pattern as `advisor.jsx` and `FinSightAI.jsx`
- Role: `"portfolio_manager"` → calls `sendChatMessage(msg, "portfolio_manager", history)`
- Typing animation (3 dots)
- Suspicious report card style for flagged responses
- Quick suggestion chips: "Run VaR analysis", "Generate rebalance order", "SEBI compliance check"

### Live Intelligence Sidebar
- **SENTIMENT SCORE** card: 78/100 progress bar
- **TOP MOVERS IN PORTFOLIO** — list of 3: name, shares, % change

### Initial message:
*"Hello! I'm FinSight AI in Portfolio Manager mode. I can run quantitative analysis, check SEBI compliance, or optimize your portfolio. What would you like to work on?"*

---

## Tab 9 — `pm-marketintel` → Market Intel

> **Matches:** `news_feed_intelligence/screen.png`  
> 3-column verified/unverified/suspicious news layout

### Layout
```
[Stats Bar: Articles Ingested | Signals | High Credibility %]
[Filter Tabs: All Signals | Equities | Crypto | Global Macro | Regulatory]
[3 Column Grid: Verified | Unverified | Suspicious]
[Footer: Load Historical Signals button]
```

### Stats Bar
- Articles Ingested: **12,482**
- Signals Detected: **843**
- High Credibility: **92%**
- Badge: `⚡ AI scanning 142 sources real-time`

### Filter Tabs
- All Signals / Equities / Crypto / Global Macro / Regulatory
- Active tab gets `C.teal` background

### Column 1 — Verified Signals
- Cards with image thumbnail, credibility badge (green, 90+), category pill, article title, snippet, "Read Full Analysis →" link
- Example: "RBI Signals Shift to Neutral Stance" — MONETARY POLICY

### Column 2 — Unverified Signals
- Cards with amber credibility score badge (50-80), category pill, article title, source note
- Tag: "PENDING MANUAL AUDIT"
- Example: "Unconfirmed reports of oil field disruption in Gulf Region"

### Column 3 — Suspicious Activity
- Cards with red low credibility score (<30), red "DO NOT TRADE ON THIS NEWS" badge
- Example: "Deepfake video of CEO announcing resignation"
- Includes AI explanation: Voice biometric fail, bot-farm detected

---

## Implementation Order

| Priority | Tab | Why |
|---|---|---|
| 1 | `pm-dashboard` | Primary entry screen — must be production-ready |
| 2 | `pm-research` | Connects AI chat — highest user value |
| 3 | `pm-marketintel` | News intelligence — quick win |
| 4 | `pm-risk` | Risk users will want this early |
| 5 | `pm-optimizer` | Builds on risk data |
| 6 | `pm-compliance` | Regulatory — important for demo |
| 7 | `pm-attribution` | Advanced analytics |
| 8 | `pm-stress` | Scenario lab |
| 9 | `pm-funds` | Fund universe — nice to have |

---

## Shared Components to Add to `pm.jsx`

| Component | Used By |
|---|---|
| `StatCard(label, value, sub, up)` | Dashboard, Risk, Optimizer |
| `MiniBarChart(data[])` | Dashboard Equity Curve, Fund DeepDive |
| `TickerBar` | All tabs (top strip) |
| `SectorTreemap(sectors[])` | Dashboard, Optimizer |
| `AlertCard(type, title, body)` | Dashboard, Compliance, Market Intel |
| `RingScore(score, max, label)` | Compliance, Optimizer (Sharpe) |

---

## Files to Modify

| File | Change |
|---|---|
| `frontend/src/pages/pm.jsx` | Add all 9 tab components, replace placeholder `<Dashboard />` with router |
| `frontend/src/services/chatApi.js` | Already handles `portfolio_manager` — no change needed |
