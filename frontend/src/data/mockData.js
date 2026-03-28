// ─────────────────────────────────────────────────────────
//  FinSight AI — Comprehensive Mock Data
// ─────────────────────────────────────────────────────────

// Helper: generate n days of OHLC-style sparkline data
const sparkline = (base, n = 30) =>
  Array.from({ length: n }, (_, i) => ({
    day: i + 1,
    price: +(base + (Math.random() - 0.48) * base * 0.02 * (i + 1)).toFixed(2),
  }))

// ── STOCKS (Nifty 50 sample) ──────────────────────────────
export const stocks = [
  { ticker: 'RELIANCE', name: 'Reliance Industries', price: 2847.35, change: 28.5, changePct: 1.01, sector: 'Energy', ohlcData: sparkline(2800), aiSummary: 'Strong Q3 earnings; analyst target raised to ₹3,100.', latestNewsCredibility: 88 },
  { ticker: 'HDFCBANK',  name: 'HDFC Bank',           price: 1624.80, change: -12.4, changePct: -0.76, sector: 'Financials', ohlcData: sparkline(1640), aiSummary: 'Q3 results slightly below estimates; NII growth steady.', latestNewsCredibility: 72 },
  { ticker: 'INFY',      name: 'Infosys',              price: 1812.45, change: 22.1, changePct: 1.23, sector: 'IT', ohlcData: sparkline(1790), aiSummary: 'Raised FY24 revenue guidance; large deal wins announced.', latestNewsCredibility: 91 },
  { ticker: 'TCS',       name: 'Tata Consultancy Services', price: 4218.90, change: -8.7, changePct: -0.21, sector: 'IT', ohlcData: sparkline(4230), aiSummary: 'Muted Q3 growth; management cautious on near-term demand.', latestNewsCredibility: 85 },
  { ticker: 'ICICIBANK', name: 'ICICI Bank',           price: 1087.60, change: 14.2, changePct: 1.32, sector: 'Financials', ohlcData: sparkline(1073), aiSummary: 'NIM expansion driving profitability; buy rating maintained.', latestNewsCredibility: 90 },
  { ticker: 'BHARTIARTL',name: 'Bharti Airtel',        price: 1372.15, change: 18.9, changePct: 1.40, sector: 'Telecom', ohlcData: sparkline(1353), aiSummary: 'ARPU growth and 5G rollout pace beating sector peers.', latestNewsCredibility: 79 },
  { ticker: 'HINDUNILVR',name: 'Hindustan Unilever',   price: 2534.70, change: -5.3, changePct: -0.21, sector: 'FMCG', ohlcData: sparkline(2540), aiSummary: 'Volume recovery in rural markets; input costs easing.', latestNewsCredibility: 82 },
  { ticker: 'ITC',       name: 'ITC Limited',          price: 454.30,  change: 3.8,  changePct: 0.84, sector: 'FMCG', ohlcData: sparkline(450), aiSummary: 'Cigarette volumes solid; FMCG segment margin improving.', latestNewsCredibility: 76 },
  { ticker: 'AXISBANK',  name: 'Axis Bank',            price: 1148.25, change: -9.1, changePct: -0.79, sector: 'Financials', ohlcData: sparkline(1157), aiSummary: 'Integration of Citi retail book progressing well.', latestNewsCredibility: 68 },
  { ticker: 'KOTAKBANK', name: 'Kotak Mahindra Bank',  price: 1836.40, change: 11.6, changePct: 0.64, sector: 'Financials', ohlcData: sparkline(1825), aiSummary: 'Insurance subsidiary performance lifting overall returns.', latestNewsCredibility: 88 },
]

// ── NEWS ARTICLES ─────────────────────────────────────────
export const newsArticles = [
  {
    id: 1,
    headline: 'RBI Holds Repo Rate Steady at 6.5% for Sixth Consecutive Meeting',
    source: 'RBI.org.in',
    sourceTier: 1,
    credibilityScore: 97,
    credibilityBreakdown: { sourceAuthority: 40, sentiment: 32, crossVerification: 25 },
    summary: 'The Monetary Policy Committee unanimously voted to maintain the repo rate at 6.5%, citing sustained focus on withdrawal of accommodation.',
    timestamp: '2h ago',
    category: 'Monetary Policy',
    tags: ['RBI', 'Repo Rate', 'MPC'],
  },
  {
    id: 2,
    headline: 'SEBI Issues New Framework for Mutual Fund Categorization',
    source: 'SEBI.gov.in',
    sourceTier: 1,
    credibilityScore: 95,
    credibilityBreakdown: { sourceAuthority: 40, sentiment: 30, crossVerification: 25 },
    summary: 'New circular mandates revised sub-categories for thematic and sectoral funds, effective from April 1, 2025.',
    timestamp: '4h ago',
    category: 'Regulation',
    tags: ['SEBI', 'Mutual Funds', 'Regulation'],
  },
  {
    id: 3,
    headline: 'Reliance Industries Q3 Net Profit Jumps 11% to ₹21,930 Crore',
    source: 'ET Markets',
    sourceTier: 2,
    credibilityScore: 82,
    credibilityBreakdown: { sourceAuthority: 28, sentiment: 30, crossVerification: 24 },
    summary: 'Consolidated net profit beat analyst estimates driven by strong Jio and Retail segment performance; O2C margins also improved.',
    timestamp: '6h ago',
    category: 'Earnings',
    tags: ['Reliance', 'Earnings', 'Q3'],
  },
  {
    id: 4,
    headline: 'HDFC Bank Q3 Net Interest Income Misses Estimates',
    source: 'Moneycontrol',
    sourceTier: 2,
    credibilityScore: 66,
    credibilityBreakdown: { sourceAuthority: 22, sentiment: 20, crossVerification: 24 },
    summary: 'NII growth of 24.1% fell below the 26% consensus estimate. Management guidance for FY25 credit growth revised downward.',
    timestamp: '8h ago',
    category: 'Earnings',
    tags: ['HDFC Bank', 'NII', 'Q3'],
  },
  {
    id: 5,
    headline: 'Nifty 50 Hits Fresh All-Time High; FII Inflows Cross ₹8,000 Cr This Week',
    source: 'Reuters',
    sourceTier: 1,
    credibilityScore: 89,
    credibilityBreakdown: { sourceAuthority: 36, sentiment: 28, crossVerification: 25 },
    summary: 'Benchmark index breached 22,450 driven by strong global cues and continued foreign institutional buying.',
    timestamp: '1h ago',
    category: 'Markets',
    tags: ['Nifty', 'FII', 'ATH'],
  },
  {
    id: 6,
    headline: 'Infosys Raises FY24 Revenue Guidance; Bags $2.1B Deal Wins',
    source: 'PTI',
    sourceTier: 1,
    credibilityScore: 92,
    credibilityBreakdown: { sourceAuthority: 38, sentiment: 30, crossVerification: 24 },
    summary: 'Management upgraded full-year guidance to 1.5–2% in constant currency; total large deal TCV at $7.9B for the year.',
    timestamp: '5h ago',
    category: 'Earnings',
    tags: ['Infosys', 'Guidance', 'IT'],
  },
  {
    id: 7,
    headline: 'Smallcap Penny Stock "XYZ Corp" Claims 500% Returns Guaranteed',
    source: 'TelegramChannel',
    sourceTier: 3,
    credibilityScore: 12,
    credibilityBreakdown: { sourceAuthority: 0, sentiment: 2, crossVerification: 10 },
    summary: 'Unverified Telegram post claims guaranteed returns from an obscure smallcap stock. No SEBI filings found. Likely pump-and-dump.',
    timestamp: '3h ago',
    category: 'Alert',
    tags: ['Suspicious', 'Pump', 'Smallcap'],
  },
  {
    id: 8,
    headline: 'IT Sector Sentiment Declines 14% as Global Tech Spending Outlook Weakens',
    source: 'Mint',
    sourceTier: 2,
    credibilityScore: 71,
    credibilityBreakdown: { sourceAuthority: 25, sentiment: 22, crossVerification: 24 },
    summary: 'Multiple global research notes downgrade IT sector exposure citing cautious discretionary spending in US and EU markets.',
    timestamp: '10h ago',
    category: 'Sector',
    tags: ['IT', 'Sentiment', 'Global'],
  },
  {
    id: 9,
    headline: 'Bharti Airtel ARPU Reaches ₹211 in Q3, Beats Street Estimates',
    source: 'NSE',
    sourceTier: 1,
    credibilityScore: 91,
    credibilityBreakdown: { sourceAuthority: 38, sentiment: 29, crossVerification: 24 },
    summary: 'Average Revenue Per User grew 4.5% QoQ; 5G subscriber base crosses 5 crore mark for the first time.',
    timestamp: '7h ago',
    category: 'Earnings',
    tags: ['Airtel', 'ARPU', '5G'],
  },
  {
    id: 10,
    headline: 'Gold Prices Rally to ₹65,000/10g as Dollar Weakens Post Fed Minutes',
    source: 'ET Markets',
    sourceTier: 2,
    credibilityScore: 77,
    credibilityBreakdown: { sourceAuthority: 28, sentiment: 25, crossVerification: 24 },
    summary: 'Domestic gold futures hit multi-month high; silver also gained 2.1%. Analysts expect continued rally ahead of rate cuts.',
    timestamp: '3h ago',
    category: 'Commodities',
    tags: ['Gold', 'Silver', 'Fed'],
  },
  {
    id: 11,
    headline: 'India GDP Growth Forecast Revised to 7.2% for FY25 by IMF',
    source: 'PTI',
    sourceTier: 1,
    credibilityScore: 94,
    credibilityBreakdown: { sourceAuthority: 38, sentiment: 32, crossVerification: 24 },
    summary: 'International Monetary Fund raises India growth estimate by 0.2% citing strong domestic consumption and robust capex.',
    timestamp: '12h ago',
    category: 'Macro',
    tags: ['GDP', 'IMF', 'India'],
  },
  {
    id: 12,
    headline: 'Auto Sector Sales Hit 10-Year High in December at 4.2L Units',
    source: 'SEBI.gov.in',
    sourceTier: 1,
    credibilityScore: 88,
    credibilityBreakdown: { sourceAuthority: 36, sentiment: 28, crossVerification: 24 },
    summary: 'Passenger vehicle wholesales grew 12% YoY; two-wheeler segment up 18% led by rural demand recovery.',
    timestamp: '1d ago',
    category: 'Sector',
    tags: ['Auto', 'Sales', 'December'],
  },
  {
    id: 13,
    headline: 'ONGC Eyes Stake in Overseas LNG Projects Amid Energy Security Push',
    source: 'Moneycontrol',
    sourceTier: 2,
    credibilityScore: 58,
    credibilityBreakdown: { sourceAuthority: 22, sentiment: 16, crossVerification: 20 },
    summary: 'Unconfirmed reports suggest ONGC in talks for a minority stake in East Africa LNG. No official statement from the company.',
    timestamp: '14h ago',
    category: 'Energy',
    tags: ['ONGC', 'LNG', 'Energy'],
  },
  {
    id: 14,
    headline: 'PhonePe IPO Filing Expected in Q2 FY26 at $15B Valuation',
    source: 'Reuters',
    sourceTier: 1,
    credibilityScore: 80,
    credibilityBreakdown: { sourceAuthority: 36, sentiment: 20, crossVerification: 24 },
    summary: 'Sources close to the matter suggest PhonePe is targeting a domestic listing; DRHP could be filed by June 2025.',
    timestamp: '6h ago',
    category: 'IPO',
    tags: ['PhonePe', 'IPO', 'Fintech'],
  },
  {
    id: 15,
    headline: 'Budget 2025 Expected to Focus on Capex, Fiscal Consolidation: Economists',
    source: 'ET Markets',
    sourceTier: 2,
    credibilityScore: 63,
    credibilityBreakdown: { sourceAuthority: 24, sentiment: 15, crossVerification: 24 },
    summary: 'Pre-budget analysis from three research houses projects infrastructure capex at ₹11 lakh crore with fiscal deficit target of 5.1% of GDP.',
    timestamp: '1d ago',
    category: 'Budget',
    tags: ['Budget', 'Fiscal', 'Capex'],
  },
]

// ── CLIENTS (for Advisor Dashboard) ──────────────────────
export const clients = [
  {
    id: 1,
    name: 'Priya Mehta',
    portfolioValue: 45_00_000,
    riskScore: 42,
    riskLevel: 'Conservative',
    allocation: { equity: 35, debt: 55, gold: 5, cash: 5 },
    alerts: 1,
    holdings: ['HDFCBANK', 'INFY', 'ITC'],
    lastActivity: '2h ago',
  },
  {
    id: 2,
    name: 'Rajesh Kumar',
    portfolioValue: 1_20_00_000,
    riskScore: 71,
    riskLevel: 'Moderate',
    allocation: { equity: 65, debt: 25, gold: 5, cash: 5 },
    alerts: 2,
    holdings: ['RELIANCE', 'TCS', 'ICICIBANK'],
    lastActivity: '1d ago',
  },
  {
    id: 3,
    name: 'Ananya Singh',
    portfolioValue: 78_50_000,
    riskScore: 85,
    riskLevel: 'Aggressive',
    allocation: { equity: 82, debt: 10, gold: 3, cash: 5 },
    alerts: 3,
    holdings: ['INFY', 'AXISBANK', 'BHARTIARTL'],
    lastActivity: '30m ago',
  },
  {
    id: 4,
    name: 'Vikram Patel',
    portfolioValue: 2_50_00_000,
    riskScore: 60,
    riskLevel: 'Moderate',
    allocation: { equity: 60, debt: 30, gold: 5, cash: 5 },
    alerts: 0,
    holdings: ['KOTAKBANK', 'HINDUNILVR', 'TCS'],
    lastActivity: '3d ago',
  },
  {
    id: 5,
    name: 'Sunita Joshi',
    portfolioValue: 32_00_000,
    riskScore: 30,
    riskLevel: 'Conservative',
    allocation: { equity: 25, debt: 65, gold: 5, cash: 5 },
    alerts: 0,
    holdings: ['HINDUNILVR', 'ITC', 'HDFCBANK'],
    lastActivity: '1w ago',
  },
  {
    id: 6,
    name: 'Arjun Nair',
    portfolioValue: 95_00_000,
    riskScore: 78,
    riskLevel: 'Aggressive',
    allocation: { equity: 78, debt: 12, gold: 5, cash: 5 },
    alerts: 1,
    holdings: ['RELIANCE', 'ICICIBANK', 'BHARTIARTL'],
    lastActivity: '4h ago',
  },
]

// ── PORTFOLIO HOLDINGS (PM Dashboard) ────────────────────
export const portfolioHoldings = [
  { ticker: 'RELIANCE',   name: 'Reliance Industries', sector: 'Energy',     weight: 14.2, targetWeight: 12, beta: 1.05, currentValue: 8_52_000,  pnl: 1_12_000,  pnlPct: 15.1 },
  { ticker: 'HDFCBANK',   name: 'HDFC Bank',           sector: 'Financials', weight: 12.8, targetWeight: 12, beta: 0.85, currentValue: 7_68_000,  pnl: -28_000,   pnlPct: -3.5 },
  { ticker: 'INFY',       name: 'Infosys',             sector: 'IT',         weight: 10.4, targetWeight: 10, beta: 0.78, currentValue: 6_24_000,  pnl: 94_000,    pnlPct: 17.7 },
  { ticker: 'TCS',        name: 'TCS',                 sector: 'IT',         weight: 9.6,  targetWeight: 10, beta: 0.72, currentValue: 5_76_000,  pnl: 68_000,    pnlPct: 13.4 },
  { ticker: 'ICICIBANK',  name: 'ICICI Bank',          sector: 'Financials', weight: 8.8,  targetWeight: 8,  beta: 0.92, currentValue: 5_28_000,  pnl: 82_000,    pnlPct: 18.4 },
  { ticker: 'BHARTIARTL', name: 'Bharti Airtel',       sector: 'Telecom',    weight: 6.2,  targetWeight: 6,  beta: 0.88, currentValue: 3_72_000,  pnl: 42_000,    pnlPct: 12.7 },
  { ticker: 'HINDUNILVR', name: 'Hindustan Unilever',  sector: 'FMCG',       weight: 5.8,  targetWeight: 6,  beta: 0.55, currentValue: 3_48_000,  pnl: 12_000,    pnlPct: 3.6 },
  { ticker: 'ITC',        name: 'ITC Limited',         sector: 'FMCG',       weight: 4.4,  targetWeight: 4,  beta: 0.62, currentValue: 2_64_000,  pnl: 34_000,    pnlPct: 14.8 },
  { ticker: 'ONGC',       name: 'ONGC',                sector: 'Energy',     weight: 4.0,  targetWeight: 4,  beta: 1.12, currentValue: 2_40_000,  pnl: -8_000,    pnlPct: -3.2 },
  { ticker: 'SUNPHARMA',  name: 'Sun Pharma',          sector: 'Healthcare', weight: 3.8,  targetWeight: 4,  beta: 0.68, currentValue: 2_28_000,  pnl: 18_000,    pnlPct: 8.6 },
  { ticker: 'MARUTI',     name: 'Maruti Suzuki',       sector: 'Auto',       weight: 3.2,  targetWeight: 3,  beta: 0.95, currentValue: 1_92_000,  pnl: 28_000,    pnlPct: 17.1 },
  { ticker: 'LTIM',       name: 'LTIMindtree',         sector: 'IT',         weight: 2.8,  targetWeight: 3,  beta: 0.82, currentValue: 1_68_000,  pnl: 22_000,    pnlPct: 15.1 },
]

// Portfolio sector aggregation
export const sectorAllocation = [
  { sector: 'IT',          weight: 22.8, color: '#2563EB' },
  { sector: 'Financials',  weight: 21.6, color: '#16A34A' },
  { sector: 'Energy',      weight: 18.2, color: '#D97706' },
  { sector: 'FMCG',        weight: 10.2, color: '#7C3AED' },
  { sector: 'Telecom',     weight: 6.2,  color: '#0891B2' },
  { sector: 'Healthcare',  weight: 3.8,  color: '#DB2777' },
  { sector: 'Auto',        weight: 3.2,  color: '#EA580C' },
  { sector: 'Cash',        weight: 14.0, color: '#64748B' },
]

export const assetAllocation = [
  { type: 'Equity', weight: 68, color: '#16A34A' },
  { type: 'Debt',   weight: 22, color: '#2563EB' },
  { type: 'Gold',   weight: 5,  color: '#D97706' },
  { type: 'Cash',   weight: 5,  color: '#64748B' },
]

// ── RISK METRICS ──────────────────────────────────────────
export const riskMetrics = {
  sharpe: 1.42,
  sharpeChange: +0.08,
  beta: 0.87,
  betaChange: -0.05,
  var95: 240000,
  maxDrawdown: -8.3,
  maxDrawdownPeriod: '90 days',
}

// ── REBALANCING SUGGESTIONS ───────────────────────────────
export const rebalancingSuggestions = [
  { sector: 'Technology/IT', type: 'overweight', deviation: +12.4, action: 'Reduce', amount: 4_10_000, urgency: 'high' },
  { sector: 'Healthcare',    type: 'underweight', deviation: -5.8,  action: 'Add',    amount: 2_30_000, urgency: 'medium' },
  { sector: 'Financials',    type: 'overweight', deviation: +8.2,  action: 'Reduce', amount: 2_90_000, urgency: 'high' },
  { sector: 'Cash',          type: 'underweight', deviation: -3.1,  action: 'Increase', amount: 80_000,  urgency: 'low' },
]

// ── PORTFOLIO ALERTS ──────────────────────────────────────
export const portfolioAlerts = [
  { id: 1, severity: 'high',   message: 'HDFC Bank: 14.2% allocation exceeds 10% single-stock threshold', timestamp: '2h ago' },
  { id: 2, severity: 'high',   message: 'IT Sector: 34.8% allocation exceeds 30% sector concentration limit', timestamp: '2h ago' },
  { id: 3, severity: 'medium', message: 'Cash allocation: 4.8% is below the 5% minimum liquidity floor', timestamp: '5h ago' },
  { id: 4, severity: 'medium', message: 'Portfolio Beta 0.87 approaching aggressive threshold of 1.0', timestamp: '1d ago' },
  { id: 5, severity: 'low',    message: 'Quarterly rebalancing review due in 8 days', timestamp: '1d ago' },
]

// ── SECTOR PERFORMANCE ────────────────────────────────────
export const sectorPerformance = [
  { sector: 'IT',          '1D': -0.8, '1W': -2.1, '1M': 3.2,  '3M': 8.4  },
  { sector: 'Banking',     '1D': 1.2,  '1W': 2.8,  '1M': 5.1,  '3M': 12.3 },
  { sector: 'Auto',        '1D': 2.1,  '1W': 3.4,  '1M': 7.8,  '3M': 18.2 },
  { sector: 'Pharma',      '1D': 0.5,  '1W': -1.2, '1M': 2.4,  '3M': 6.1  },
  { sector: 'FMCG',        '1D': -0.3, '1W': 0.8,  '1M': 1.2,  '3M': 3.4  },
  { sector: 'Energy',      '1D': 1.8,  '1W': 2.2,  '1M': 4.5,  '3M': 10.8 },
  { sector: 'Metals',      '1D': -1.5, '1W': -3.2, '1M': -0.8, '3M': 2.1  },
  { sector: 'Realty',      '1D': 3.2,  '1W': 4.8,  '1M': 9.2,  '3M': 22.4 },
  { sector: 'Infra',       '1D': 1.1,  '1W': 2.4,  '1M': 5.6,  '3M': 14.2 },
  { sector: 'Telecom',     '1D': 0.9,  '1W': 1.8,  '1M': 4.1,  '3M': 11.0 },
  { sector: 'Media',       '1D': -2.1, '1W': -4.2, '1M': -1.8, '3M': -3.2 },
]

// ── CORRELATION MATRIX (8x8) ──────────────────────────────
export const correlationTickers = ['RELIANCE', 'HDFCBANK', 'INFY', 'TCS', 'ICICIBANK', 'BHARTIARTL', 'HINDUNILVR', 'ITC']
export const correlationMatrix = [
  [1.00, 0.42, 0.28, 0.31, 0.55, 0.34, 0.18, 0.22],
  [0.42, 1.00, 0.24, 0.27, 0.82, 0.31, 0.21, 0.19],
  [0.28, 0.24, 1.00, 0.89, 0.22, 0.38, 0.14, 0.16],
  [0.31, 0.27, 0.89, 1.00, 0.25, 0.35, 0.17, 0.18],
  [0.55, 0.82, 0.22, 0.25, 1.00, 0.28, 0.19, 0.21],
  [0.34, 0.31, 0.38, 0.35, 0.28, 1.00, 0.25, 0.23],
  [0.18, 0.21, 0.14, 0.17, 0.19, 0.25, 1.00, 0.67],
  [0.22, 0.19, 0.16, 0.18, 0.21, 0.23, 0.67, 1.00],
]

// ── REGULATORY UPDATES ────────────────────────────────────
export const regulatoryUpdates = [
  {
    id: 1, source: 'SEBI', date: '15 Jan 2025',
    title: 'SEBI/LAD-NRO/GN/2025/001 — Revised Mutual Fund Categorization Norms',
    summary: 'New framework mandates stricter sub-category definitions for thematic funds. AMCs must reclassify schemes by Apr 1, 2025.',
    credibilityScore: 97, url: '#',
  },
  {
    id: 2, source: 'RBI', date: '12 Jan 2025',
    title: 'RBI/2024-25/89 — Revised Guidelines on Interest Rate Risk in Banking Book',
    summary: 'Banks must now conduct IRRBB stress tests quarterly; disclosure requirements enhanced from FY26.',
    credibilityScore: 96, url: '#',
  },
  {
    id: 3, source: 'SEBI', date: '8 Jan 2025',
    title: 'SEBI Circular — T+0 Settlement for Enhanced Securities',
    summary: 'Optional T+0 settlement expanded to top 500 securities; T+1 remains default. Effective from March 2025.',
    credibilityScore: 95, url: '#',
  },
  {
    id: 4, source: 'RBI', date: '5 Jan 2025',
    title: 'RBI — Unified Lending Interface Framework for Priority Sector',
    summary: 'New ULI protocol mandates digital credit underwriting for loans under ₹10L in agriculture and MSME segments.',
    credibilityScore: 94, url: '#',
  },
  {
    id: 5, source: 'SEBI', date: '2 Jan 2025',
    title: 'SEBI — Mandatory ESG Disclosure for Top 1000 Listed Companies',
    summary: 'BRSR (Business Responsibility & Sustainability Reporting) made mandatory for top 1000 NSE-listed companies from FY25.',
    credibilityScore: 95, url: '#',
  },
]

// ── ADVISOR ALERTS ────────────────────────────────────────
export const advisorAlerts = [
  { id: 1, severity: 'high',   message: 'RBI rate hike scenario may impact 3 clients with bond-heavy portfolios', affectedClients: ['Priya Mehta', 'Sunita Joshi', 'Vikram Patel'], time: '1h ago' },
  { id: 2, severity: 'high',   message: 'HDFC Bank Q3 results below expectations — 2 clients hold significant positions', affectedClients: ['Rajesh Kumar', 'Arjun Nair'], time: '3h ago' },
  { id: 3, severity: 'medium', message: 'IT sector sentiment declined 12% this week — review tech-heavy portfolios', affectedClients: ['Ananya Singh'], time: '6h ago' },
  { id: 4, severity: 'low',    message: 'New SEBI circular on MF categorization — action required by Apr 1, 2025', affectedClients: ['All Clients'], time: '1d ago' },
  { id: 5, severity: 'medium', message: 'Infosys guidance upgrade: positive for 2 IT-overweight client portfolios', affectedClients: ['Ananya Singh', 'Rajesh Kumar'], time: '8h ago' },
]

// ── SENTIMENT DATA (7-day for PM dashboard) ───────────────
const sentimentBase = { RELIANCE: 72, HDFCBANK: 61, INFY: 84, TCS: 78, ICICIBANK: 80 }
export const sentimentTimeline = Object.entries(sentimentBase).map(([ticker, base]) => ({
  ticker,
  data: Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    score: Math.max(0, Math.min(100, +(base + (Math.random() - 0.5) * 15).toFixed(0))),
  })),
}))

// ── CHAT MOCK RESPONSES ───────────────────────────────────
export const mockChatResponses = {
  sip: {
    query: 'Should I continue my SIP?',
    response: `Based on current market analysis, **continuing your SIP is strongly recommended**. Here's why:\n\n📊 **Market Timing**: SIPs work best when markets are volatile — you benefit from rupee-cost averaging.\n\n📈 **Nifty 50 Outlook**: Consensus target for Nifty 50 is 24,500 by Dec 2025 (source: NSE — Verified ✓).\n\n💡 **Tip**: If you can, this is also a good time to top-up your SIP amount by 10–15%.\n\n*Sources: NSE Market Report Jan 2025 [Verified · 91], SEBI Investor Education Portal [Verified · 95]*`,
    credibility: 88,
  },
  general: {
    query: 'What is happening in the market today?',
    response: `**Today's Market Summary (Live)**:\n\n🟢 Nifty 50: 22,450 (+0.8%) — hitting fresh highs, led by Banking and Auto sectors.\n🟢 Sensex: 74,200 (+0.7%)\n\n**Key Drivers Today:**\n- RBI policy hold seen as market-positive (source: RBI.org.in — Verified ✓ · 97)\n- Reliance Q3 earnings beat boosting Energy + Retail sentiment\n- FII inflows of ₹8,200 Cr this week\n\n**Risk to watch**: IT sector underperforming; global tech spending outlook cautious.\n\n*All data as of 2 mins ago. Sources cross-verified with NSE, BSE, Reuters.*`,
    credibility: 91,
  },
}
