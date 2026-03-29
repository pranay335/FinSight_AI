# Portfolio Manager Dashboard - Complete Implementation Plan

## Design System Reference
Based on: `D:\code_script\FinSight_AI\stitch_fintech\stitch_fintech\portfolio_manager_dashboard`

### Color Palette (Light Theme - Match Advisor)
- **Primary Teal**: `#00BFA5` / `#009688`
- **Navy**: `#0B1C3F`
- **Surface**: `#F8F9FF` (background)
- **Surface Container**: `#F4F7FB` (sidebar background)
- **White**: `#FFFFFF` (cards)
- **Text**: `#0B1C30` (on-background)
- **Text Mid**: `#4A5568`
- **Text Soft**: `#718096`
- **Outline**: `rgba(216,227,240,0.4)`
- **Amber**: `#F59E0B`
- **Red**: `#EF4444`
- **Green**: `#10B981`
- **Blue**: `#3B82F6`

### Typography
- **Brand/Headlines**: `Sora` (bold, 700-800 weight)
- **Body**: `Inter` (regular, medium)
- **Mono/Numbers**: `JetBrains Mono`

---

## Sidebar Navigation Structure

### 1. 📊 **Overview** (Main Dashboard)
**Icon**: `LayoutDashboard`
**Status**: Active by default

#### Top Section - KPI Cards (6 metrics in row)
1. **VaR (95%)** - Value at Risk
   - Display: `₹1.24L`
   - Sub-text: `-4.2% (Low Risk)` with down arrow icon
   - Border: Left 4px teal
   - Tooltip: "Maximum expected loss at 95% confidence over 1-day horizon"

2. **Sharpe Ratio**
   - Display: `2.41`
   - Sub-text: `Superior Alpha` with star icon
   - Indicator: Performance vs benchmark
   - Color: Teal if >1.5, amber if 1-1.5, red if <1

3. **Volatility (σ)**
   - Display: `14.2%`
   - Sub-text: `Sector Baseline` with chart icon
   - Compare: Against Nifty 500 volatility
   - Show trend sparkline

4. **Max Drawdown**
   - Display: `8.4%`
   - Sub-text: `Within Limits` with checkmark
   - Alert: If >12%, show warning
   - Historical: Show peak-to-trough visualization

5. **Alpha (YTD)**
   - Display: `+4.8%`
   - Sub-text: `vs Nifty 50` with double up arrow
   - Highlight: This is the "hero metric"
   - Border: Thicker teal border (featured card)

6. **AI Health Score**
   - Display: `88/100`
   - Sub-text: `Balanced Growth` with bolt icon
   - Algorithm: Based on risk-adjusted return, diversification, sector drift
   - Color: Green >80, Amber 60-80, Red <60

#### Center Column - Main Chart Area
**Portfolio Equity Curve**
- Chart Type: Bar chart showing portfolio NAV growth
- Time Options: 1H, 1D, 1W, 1M, 3M, 6M, 1Y, ALL
- Default: 1H (last 1 hour of trading)
- Views: Price (default), Volume, MACD tabs
- Show current value tooltip on hover
- Legend: Portfolio Net (teal) vs Benchmark Nifty (gray)
- Download button: "Download Detailed CSV Report"
- Grid: Light horizontal guidelines
- Animation: Bars animate on load (bottom to top)

**Sector Allocation & Performance (Heatmap)**
- Grid Layout: 4×2 responsive treemap
- Size: Proportional to portfolio weight
- Colors: Shades of teal (darker = higher weight)
  - Banking & Finance: 32.4% (darkest teal, 2×2 grid)
  - IT Services: 18.2% (mid teal)
  - Energy: 14.1% (lighter teal)
  - Consumer: 10.5% (lightest teal)
  - Others: 24.8% (light gray with border)
- Hover: Brightness +10%, show detailed breakdown tooltip
- Click: Navigate to sector drill-down view

#### Right Column - AI Optimizer & Market Intel
**AI Optimizer Panel**
- Title: "AI Optimizer" with sliders icon
- Risk Tolerance Slider: `Moderate (6/10)`
  - Visual: Horizontal slider with teal fill
  - Labels: Conservative ← → Aggressive
- Return Objective: `Target 18% p.a.`
  - Editable input with validation
- AI Confidence Filter: `High (>85%)`
  - Dropdown: All / High / Very High
- **Button**: `✨ Generate Rebalance Order` (teal, full width)
  - Triggers AI optimization algorithm
  - Shows loading spinner → results modal

**Drift Detected Alert** (conditionally shown)
- Icon: Warning triangle (amber)
- Message: "Your IT sector weight has exceeded the mandate by 4.2% due to recent rally. AI suggests partial profit booking."
- Type: Warning box with amber left border
- Action: "View Suggestions" link

**Market Intel Feed**
- Title: "Market Intel"
- Live cards (3 visible, scroll for more):
  1. **RBI Policy Outlook**
     - Icon: Shield with info
     - Text: "Stance expected to remain 'Neutral' with focus on inflation targeting"
     - Source badge
  2. **Yield Curve Inversion**
     - Icon: Chart line
     - Text: "Short-term yields rising. AI predicts volatility in debt instruments."
  3. **FII Flows Positive**
     - Icon: Money flow
     - Text: "Fresh inflows of ₹3,400Cr recorded in Large Cap space today."
- Footer: "🤖 AI THINKING..." (pulse animation)
- AI Insight: Italicized text: *"Based on current macro-trends, your portfolio is well-positioned for the upcoming earnings season. Keep a stop-loss at 2,850 on Reliance."*

---

### 2. 📰 **News Feed**
**Icon**: `Newspaper`

#### Purpose
Real-time market news filtered and ranked by AI for relevance to user's portfolio.

#### Layout
**Header**
- Title: "AI-Curated News Feed"
- Sub: "Personalized for your holdings"
- Filters: 
  - All / My Holdings / Sectors / Macro
  - Sort: Relevance / Time / Credibility Score

**News Card Structure**
```
┌─────────────────────────────────────────┐
│ [TAG: MACRO] [SCORE: 94]      8 min ago │
│ ✓ AI Verified                            │
│                                          │
│ RBI signals neutral stance ahead of...  │
│ Internal committee notes suggest...     │
│                                          │
│ 📊 Portfolio Impact: +0.8% est.         │
│ 🔗 3 sources • Bloomberg, ET, Reuters   │
│ [Read Full] [Ask AI About This]        │
└─────────────────────────────────────────┘
```

**Fields per card:**
- Tag (MACRO, EARNINGS, FLOWS, SECTOR, RISK, REGULATORY)
- Credibility Score (0-100, AI-calculated)
  - >85: Green badge "High"
  - 65-85: Amber badge "Medium"
  - <65: Red badge "Low - Verify"
- Time posted
- Headline (bold, 1-2 lines)
- Summary (2-3 lines, gray text)
- Portfolio Impact: Estimated effect on user's holdings
- Sources: Number + names
- Actions: Read Full Article, Ask AI About This

**Special Cards**
- **Breaking News**: Red border, "BREAKING" badge
- **Conflicting Reports**: Yellow alert icon, "Verify sources"
- **Regulatory Alerts**: Shield icon, purple border

**Pagination**: Infinite scroll with 20 items per load

---

### 3. 🤖 **Ask AI**
**Icon**: `Bot`

#### Purpose
Conversational AI assistant for portfolio queries, market analysis, and research.

#### Layout
**Left Sidebar (Optional, collapsible)**
- Recent Conversations (5 latest)
- Saved Research Reports
- **+ New Chat** button

**Center Chat Interface**
```
┌──────────────────────────────────────────┐
│ 🤖 FinSight AI                    [···] │ (settings)
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                          │
│ [AI Avatar] Hello! I'm your portfolio   │
│             AI assistant. I have access │
│             to real-time data, your     │
│             holdings, and market intel. │
│             What would you like to      │
│             analyze today?              │
│                                          │
│              [Your message bubble] ──→  │
│                                          │
│ [AI Avatar] [Typing animation...]       │
│                                          │
│ ┌────────────────────────────────────┐  │
│ │ 💡 Quick Actions                   │  │
│ │ • Analyze portfolio risk           │  │
│ │ • Compare vs benchmark             │  │
│ │ • Run Monte Carlo VaR              │  │
│ │ • Suggest rebalancing              │  │
│ └────────────────────────────────────┘  │
│                                          │
│ [Text Input with mic icon]     [Send]  │
└──────────────────────────────────────────┘
```

**AI Capabilities**
1. **Portfolio Analysis**
   - "What's my beta vs Nifty?"
   - "Which sectors am I overweight in?"
   - "Show me my top 5 losers this month"

2. **Risk Queries**
   - "Run VaR analysis on my portfolio"
   - "Stress test against 2008 crisis scenario"
   - "What's my exposure to IT sector?"

3. **Market Research**
   - "Summarize today's RBI policy meeting"
   - "Why is HDFC Bank falling today?"
   - "Should I add more to my Energy holdings?"

4. **Optimization**
   - "Suggest a rebalancing plan for 18% target return"
   - "How can I reduce portfolio volatility?"

**AI Response Types**
- Text + Data visualization (embedded charts)
- Tables (sortable, exportable)
- Citations (links to sources)
- Action buttons ("Apply this rebalancing plan")

**Right Panel - Context**
- **Live Market Mood**: 72/100 Bullish (with gauge)
- **Today's Key Signals** (3-4 bullet points)
- **Pro Tips**: Random helpful suggestions

---

### 4. 💼 **My Portfolio**
**Icon**: `Briefcase`

#### Purpose
Detailed view of holdings, transactions, and performance attribution.

#### Tabs
1. **Holdings** (default)
2. **Transactions**
3. **Performance**
4. **Analytics**

#### Tab 1: Holdings
**Summary Cards (top row)**
- Total Value: `₹42.8L`
- Invested: `₹38.2L`
- P&L: `₹4.6L (+12.0%)` (green if positive)
- Day Change: `+₹5,240 (+1.2%)`

**Holdings Table**
Columns:
- Stock Name (with logo icon)
- Quantity
- Avg Buy Price
- Current Price (LTP)
- Day Change (% and ₹)
- Total Value
- P&L (% and ₹)
- Weight (% of portfolio)
- Actions (Buy More, Sell, View Details)

Features:
- Sort by any column
- Search/filter stocks
- Color code: Green rows (profit), Red rows (loss)
- Click row → detailed stock view modal
- Export to CSV/Excel

#### Tab 2: Transactions
**Filter Bar**
- Date range picker
- Type: All / Buy / Sell / Dividend
- Stock search

**Transaction List** (card-based or table)
Each entry:
- Date & Time
- Type (Buy/Sell badge with color)
- Stock name
- Quantity
- Price
- Total amount
- Status (Completed, Pending, Failed)

**Summary Stats**
- Total Transactions: 142
- Total Invested: ₹38.2L
- Average Trade Size: ₹2.7L
- Most Traded: Reliance (24 transactions)

#### Tab 3: Performance
**Charts**
1. **Portfolio vs Benchmark** (line chart)
   - Toggle: 1M, 3M, 6M, 1Y, 3Y, ALL
   - Shows cumulative returns
2. **Monthly Returns** (bar chart)
   - Color: Green (positive), Red (negative)
3. **Sector Performance Attribution**
   - Waterfall chart showing contribution by sector

**Metrics Grid**
- CAGR (1Y, 3Y, 5Y)
- Best Month / Worst Month
- Win Rate (% of profitable trades)
- Average Gain / Average Loss

#### Tab 4: Analytics
**Factor Analysis**
- Beta: 0.92 (vs Nifty 50)
- Correlation: 0.84
- R²: 0.71

**Risk Breakdown**
- Systematic Risk: 68%
- Unsystematic Risk: 32%
- Diversification Score: 7.8/10

**Concentration Risk**
- Top 5 holdings: 48% of portfolio (show warning if >50%)
- Sector concentration chart

**Monte Carlo Simulation** (advanced)
- Run 10,000 simulations
- Show probability distribution of outcomes
- VaR, CVaR, confidence intervals

---

### 5. 🔔 **Alerts**
**Icon**: `Bell` (with badge count)

#### Purpose
Real-time notifications for portfolio events, price alerts, and market triggers.

#### Categories (tabs)
1. **Active Alerts** (default, badge count)
2. **History**
3. **Settings**

#### Alert Types
**Portfolio Alerts**
- Drift detected (sector weight breach)
- Stop-loss triggered
- Target price reached
- Large day movement (>3%)

**Market Alerts**
- News about your holdings
- Earnings announcements
- Dividend declarations
- Corporate actions (splits, bonus)

**Risk Alerts**
- VaR breach
- Volatility spike
- Correlation change
- Drawdown threshold

#### Alert Card Design
```
┌─────────────────────────────────────────┐
│ [!] DRIFT ALERT              [Dismiss] │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ 🔴 Critical                  2 min ago │
│                                          │
│ IT Sector Overweight                    │
│ Your IT sector allocation (34%) has     │
│ exceeded mandate limit (30%) by 4%.     │
│                                          │
│ Suggested Action:                       │
│ Reduce Infosys by ₹1.2L or TCS by ₹0.8L│
│                                          │
│ [Snooze 1hr] [View Details] [Resolve]  │
└─────────────────────────────────────────┘
```

**Severity Colors**
- 🔴 Critical: Red border, immediate action
- 🟡 Warning: Amber border, review soon
- 🔵 Info: Blue border, informational
- 🟢 Success: Green border, positive event

**Alert Settings Tab**
Toggle switches for:
- Price movement alerts (threshold: ±3%)
- News alerts for holdings
- Sector drift alerts
- Risk threshold alerts
- Daily summary email
- SMS for critical alerts

**Notification Preferences**
- In-app
- Email
- SMS
- Push (if mobile app)

---

### 6. ⚙️ **Settings**
**Icon**: `Settings`

#### Sections
1. **Profile**
2. **Portfolio Preferences**
3. **Risk Management**
4. **Data & Privacy**
5. **Connected Accounts**

#### 1. Profile
- Name: Arjun Verma
- Email: arjun.v@example.com
- Phone: +91 98765 43210
- Role: Portfolio Manager
- Firm: (optional)
- Avatar: Upload/change photo

#### 2. Portfolio Preferences
**Default Views**
- Default tab on login: Overview
- Default time range for charts: 1D
- Currency display: INR / USD
- Number format: Indian (₹) / International ($)

**Benchmark Selection**
- Primary: Nifty 50 (dropdown: Nifty 50, Nifty 500, Sensex, S&P 500)
- Secondary: (optional)

**Auto-Rebalancing**
- Enable/disable
- Frequency: Weekly / Monthly / Quarterly
- Threshold: Rebalance when drift >5%

#### 3. Risk Management
**Risk Limits**
- Max single stock weight: 15%
- Max sector weight: 30%
- Max portfolio volatility: 20%
- Stop-loss percentage: 8%

**Alerts Threshold**
- VaR breach: Alert if >₹1.5L
- Drawdown alert: >10%
- Concentration alert: Top 5 >50%

#### 4. Data & Privacy
- Download my data (GDPR compliance)
- Delete my account
- Privacy policy
- Terms of service

#### 5. Connected Accounts
**Broker Integration**
- Zerodha (Connected ✓)
- Upstox (Not connected)
- ICICI Direct (Not connected)
- **+ Add Broker**

**Bank Accounts**
- HDFC Bank ****1234 (Primary)
- **+ Add Bank**

**API Access**
- API Key: `sk_live_...` [Show] [Regenerate]
- Webhook URL: (for external integrations)

---

## Additional Features

### Floating Chat Assistant
- Bottom-right corner
- Minimizable
- Quick access to AI from any page
- Context-aware (knows which page you're on)

### Top Navigation Enhancements
- Global search (stocks, markets, AI queries)
- Market status indicator (Open/Closed/Pre-market)
- Real-time ticker strip (top, horizontal scroll)

### Keyboard Shortcuts
- `Ctrl+K`: Open AI chat
- `Ctrl+S`: Search
- `Ctrl+1-6`: Navigate to sidebar tabs
- `Ctrl+N`: New alert
- `Esc`: Close modals

### Responsive Design
- Desktop: Full sidebar (240px) + main content
- Tablet: Collapsible sidebar (icon-only)
- Mobile: Bottom navigation bar

---

## Technical Implementation Notes

### State Management
- Current page/tab: `useState`
- User portfolio data: Fetch on mount, cache
- Real-time updates: WebSocket for market data
- AI chat history: localStorage + backend sync

### API Endpoints (to be implemented)
- `GET /api/portfolio/summary`
- `GET /api/portfolio/holdings`
- `GET /api/portfolio/transactions`
- `GET /api/market/news`
- `POST /api/ai/chat`
- `GET /api/alerts`
- `POST /api/alerts/dismiss`
- `GET /api/risk/var`
- `POST /api/optimize`

### Performance Optimization
- Lazy load chart libraries
- Virtualize long lists (news feed, transactions)
- Debounce search inputs
- Cache API responses (5 min TTL)
- Use `React.memo` for static components

### Accessibility
- ARIA labels for all interactive elements
- Keyboard navigation support
- Screen reader announcements for alerts
- High contrast mode toggle
- Font size adjustment

---

## Development Priority

### Phase 1 (Week 1) ✅
- Overview page with KPI cards
- Portfolio equity chart
- Sector heatmap
- Basic sidebar navigation

### Phase 2 (Week 2)
- News Feed with AI filtering
- My Portfolio (Holdings tab)
- Basic AI chat interface

### Phase 3 (Week 3)
- Alerts system
- Transactions tab
- Performance analytics

### Phase 4 (Week 4)
- Settings page
- Advanced AI features
- Optimization engine
- Polish & testing

---

## Design Consistency Checklist
✅ Use teal (`#00BFA5`) as primary color across all pages
✅ Sora font for headlines/brand, Inter for body
✅ JetBrains Mono for numbers/data
✅ Card shadow: `0 2px 12px rgba(11,28,63,0.08)`
✅ Border radius: 12px for cards, 8px for buttons
✅ Spacing: 8px grid system
✅ Icons: Lucide React (consistent with Advisor)
✅ Animations: Subtle fade-in, slide-up (0.3s ease)

---

**End of Implementation Plan**
