import { useState, useRef, useEffect } from "react";
import { sendChatMessage, getUserProfile, getPortfolioByRole } from "../services/chatApi";
import {
  LayoutDashboard, Newspaper, Bot, Briefcase, Bell, Settings,
  LogOut, Search, TrendingUp, TrendingDown, Zap, AlertTriangle,
  ChevronRight, Eye, BookOpen, ExternalLink, Send, Sparkles,
  Shield, CheckCircle, Clock, BarChart2, Activity, ArrowUpRight,
  ArrowDownRight, Filter, ChevronDown, X, Info, Star,
  GraduationCap, Globe, Lock, RefreshCw, PieChart, Users,
  FileText, Link, MoreHorizontal, Target, Flame, Radio
} from "lucide-react";

// ─── Design Tokens ─────────────────────────────────────────────────────────
const T = {
  navy: "#0B1C3F",
  teal: "#00BFA5",
  teal2: "#009688",
  white: "#FFFFFF",
  surface: "#F4F7FB",
  surfaceLow: "#EBF1FA",
  outline: "rgba(216, 227, 240, 0.4)",
  text: "#0B1C3F",
  textMid: "#4A5568",
  textSoft: "#718096",
  amber: "#F59E0B",
  red: "#EF4444",
  green: "#10B981",
  shadow: "0 2px 12px rgba(11,28,63,0.08)",
  shadowMd: "0 4px 24px rgba(11,28,63,0.12)",
  grad: "linear-gradient(135deg, #00BFA5 0%, #009688 100%)",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', sans-serif; background: ${T.surface}; color: ${T.text}; }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${T.surfaceLow}; border-radius: 2px; }
  .sora { font-family: 'Sora', sans-serif; }
  .mono { font-family: 'JetBrains Mono', monospace; }
  .grad-btn { background: ${T.grad}; color: #fff; border: none; cursor: pointer; transition: filter 0.2s; }
  .grad-btn:hover { filter: brightness(1.1); }
  .nav-item { cursor: pointer; border-radius: 10px; transition: background 0.15s, color 0.15s; }
  .nav-item:hover { background: ${T.surfaceLow}; }
  .nav-item.active { background: ${T.surfaceLow}; color: ${T.teal}; }
  .ticker-up { color: ${T.teal}; }
  .ticker-down { color: ${T.red}; }
  .chip { border-radius: 6px; font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; padding: 3px 8px; }
  .chip-teal { background: rgba(0,191,165,0.1); color: ${T.teal}; }
  .chip-amber { background: rgba(245,158,11,0.1); color: ${T.amber}; }
  .chip-red { background: rgba(239,68,68,0.08); color: ${T.red}; }
  .chip-navy { background: rgba(11,28,63,0.07); color: ${T.navy}; }
  .chip-gray { background: ${T.surfaceLow}; color: ${T.textSoft}; }
  .score-badge { border-radius: 8px; padding: 4px 10px; font-family: 'JetBrains Mono', monospace; font-weight: 700; font-size: 0.85rem; }
  .score-high { background: ${T.teal}; color: white; }
  .score-mid { background: rgba(245,158,11,0.15); color: ${T.amber}; }
  .score-low { background: rgba(239,68,68,0.1); color: ${T.red}; }
  .card { background: #fff; border-radius: 12px; box-shadow: ${T.shadow}; }
  .card-featured { border-left: 4px solid ${T.teal}; background: ${T.surfaceLow}; border-radius: 12px; }
  .filter-tab { border-radius: 8px; padding: 6px 16px; font-size: 0.875rem; font-weight: 500; cursor: pointer; transition: all 0.15s; border: none; background: transparent; color: ${T.textSoft}; }
  .filter-tab:hover { background: ${T.surfaceLow}; color: ${T.navy}; }
  .filter-tab.active { background: ${T.teal}; color: white; }
  .main-scroll { overflow-y: auto; height: calc(100vh - 48px - 36px); padding: 28px 32px 40px; }
  .chat-bubble-ai { background: #fff; border-radius: 0 12px 12px 12px; }
  .chat-bubble-user { background: ${T.navy}; color: white; border-radius: 12px 0 12px 12px; }
  .input-field { border: 1px solid rgba(216,227,240,0.4); border-radius: 10px; background: white; font-family: 'Inter', sans-serif; transition: border 0.2s, box-shadow 0.2s; }
  .input-field:focus { outline: none; border-color: ${T.teal}; box-shadow: 0 0 0 3px rgba(0,191,165,0.1); }
  .suggest-chip { border: 1px solid rgba(216,227,240,0.6); border-radius: 20px; padding: 7px 14px; font-size: 0.8125rem; cursor: pointer; background: white; color: ${T.textMid}; transition: all 0.15s; white-space: nowrap; }
  .suggest-chip:hover { border-color: ${T.teal}; color: ${T.teal}; background: rgba(0,191,165,0.04); }
  .progress-bar { height: 6px; border-radius: 3px; background: ${T.surfaceLow}; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 3px; background: ${T.grad}; }
  .stat-number { font-family: 'JetBrains Mono', monospace; font-weight: 700; font-size: 1.75rem; color: ${T.navy}; }
  .overview-hero { font-family: 'Sora', sans-serif; font-weight: 800; font-size: 2.5rem; color: ${T.navy}; line-height: 1.1; }
  .sidebar-logo { font-family: 'Sora', sans-serif; font-weight: 800; font-size: 1.15rem; color: ${T.navy}; }
  .top-nav-logo { font-family: 'Sora', sans-serif; font-weight: 800; font-size: 1.15rem; color: ${T.navy}; }
  @keyframes pulse-dot { 0%,100%{opacity:1}50%{opacity:0.4} }
  .live-dot { width:8px; height:8px; border-radius:50%; background:${T.teal}; animation: pulse-dot 2s infinite; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)} }
  .fade-in { animation: fadeIn 0.3s ease forwards; }
  .alert-card { border-left: 3px solid; border-radius: 10px; }
  .alert-critical { border-color: ${T.red}; background: rgba(239,68,68,0.04); }
  .alert-warn { border-color: ${T.amber}; background: rgba(245,158,11,0.04); }
  .alert-info { border-color: ${T.teal}; background: rgba(0,191,165,0.04); }
  @keyframes typing { 0%,80%,100%{opacity:0.3} 40%{opacity:1} }
  .typing-dot { display:inline-block; width:6px; height:6px; border-radius:50%; background:${T.teal}; animation:typing 1.2s infinite; margin:0 2px; }
  .typing-dot:nth-child(2){animation-delay:0.2s;}
  .typing-dot:nth-child(3){animation-delay:0.4s;}
`;

// ─── Ticker Bar ─────────────────────────────────────────────────────────────
const tickers = [
  { label: "NIFTY 50", val: "22,096.75", chg: "+0.82%", up: true },
  { label: "SENSEX", val: "72,708.16", chg: "+0.75%", up: true },
  { label: "RELIANCE", val: "2,984.30", chg: "-1.28%", up: false },
  { label: "HDFC BANK", val: "1,442.20", chg: "+0.80%", up: true },
  { label: "INFOSYS", val: "1,621.55", chg: "+1.14%", up: true },
];

function TickerBar() {
  return (
    <div style={{ background: T.navy, height: 36, display: "flex", alignItems: "center", padding: "0 24px", gap: 32, overflow: "hidden", flexShrink: 0 }}>
      {tickers.map((t) => (
        <span key={t.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.75rem", whiteSpace: "nowrap" }}>
          <span style={{ color: "rgba(255,255,255,0.5)", letterSpacing: "0.05em", fontWeight: 600, fontSize: "0.6875rem" }}>{t.label}</span>
          <span className="mono" style={{ color: "white", fontWeight: 600 }}>{t.val}</span>
          <span className={t.up ? "ticker-up" : "ticker-down"} style={{ display: "flex", alignItems: "center", gap: 2, fontWeight: 600, fontSize: "0.75rem" }}>
            {t.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {t.chg}
          </span>
        </span>
      ))}
      <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
        <span className="live-dot" />
        <span style={{ color: T.teal, fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.05em" }}>AI INGESTION ACTIVE</span>
      </span>
    </div>
  );
}

// ─── Top Navbar ─────────────────────────────────────────────────────────────
const pageNavMap = {
  overview: ["Markets", "Education"],
  advisor: ["Advisor", "Clients", "Compliance"],
  newsfeed: ["Markets", "News Feed", "Analysis"],
  askai: ["Intelligence", "Markets", "Education"],
  portfolio: ["Portfolio", "Markets", "Analysis"],
  alerts: ["Alerts", "Markets"],
  settings: ["Account", "Security", "Preferences"],
};

function TopNav({ page, onPage, onUserSwitch }) {
  const userMenuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const users = [
    { id: "retail", label: "Retail User", defaultPage: "newsfeed" },
    { id: "advisor", label: "Advisor User", defaultPage: "advisor" },
    { id: "pm", label: "PM User", defaultPage: "portfolio" },
  ];
  const [activeUser, setActiveUser] = useState(users[0]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const onSwitchUser = (user) => {
    setActiveUser(user);
    setMenuOpen(false);

    if (user.id === "advisor") {
      onUserSwitch?.("advisor");
      return;
    }

    if (user.id === "pm") {
      onUserSwitch?.("pm");
      return;
    }

    if (user.id === "retail") {
      onUserSwitch?.("retail");
    }

    onPage(user.defaultPage);
  };

  return (
    <div style={{ background: T.white, height: 48, display: "flex", alignItems: "center", padding: "0 28px", gap: 28, borderBottom: `1px solid rgba(216,227,240,0.35)`, flexShrink: 0, zIndex: 10 }}>
      <span className="top-nav-logo" style={{ marginRight: 8 }}>
        <span style={{ color: T.teal }}>Fin</span>Sight <span style={{ color: T.teal, fontSize: "0.85rem", fontWeight: 600 }}>AI</span>
      </span>
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, borderRadius: 8, padding: "6px 14px", border: `1px solid rgba(216,227,240,0.4)` }}>
          <Search size={14} color={T.textSoft} />
          <input placeholder="Search signals..." style={{ border: "none", background: "transparent", fontSize: "0.85rem", outline: "none", color: T.text, width: 160 }} />
        </div>
        <button style={{ border: "none", background: T.surface, borderRadius: 8, width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative" }}>
          <Bell size={16} color={T.textMid} />
          <span style={{ position: "absolute", top: 6, right: 6, width: 6, height: 6, borderRadius: "50%", background: T.red, border: "1.5px solid white" }} />
        </button>
        <div ref={userMenuRef} style={{ position: "relative" }}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            style={{ border: `1px solid rgba(216,227,240,0.7)`, background: "#fff", borderRadius: 8, height: 34, padding: "0 10px", display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}
          >
            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: T.navy }}>{activeUser.label}</span>
            <ChevronDown size={12} color={T.textSoft} />
          </button>
          {menuOpen && (
            <div
              style={{
                position: "absolute",
                top: 38,
                right: 0,
                width: 160,
                borderRadius: 10,
                background: "#fff",
                border: `1px solid rgba(216,227,240,0.8)`,
                boxShadow: "0 8px 24px rgba(11,28,63,0.14)",
                overflow: "hidden",
                zIndex: 100,
              }}
            >
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => onSwitchUser(u)}
                  style={{
                    width: "100%",
                    border: "none",
                    textAlign: "left",
                    padding: "9px 10px",
                    cursor: "pointer",
                    background: activeUser.id === u.id ? T.surfaceLow : "transparent",
                    color: activeUser.id === u.id ? T.teal : T.text,
                    fontSize: "0.82rem",
                    fontWeight: activeUser.id === u.id ? 600 : 500,
                  }}
                >
                  {u.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const navItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "newsfeed", label: "News Feed", icon: Newspaper },
  { id: "askai", label: "Ask AI", icon: Bot },
  { id: "portfolio", label: "My Portfolio", icon: Briefcase },
  { id: "alerts", label: "Alerts", icon: Bell },
  { id: "settings", label: "Settings", icon: Settings },
];

function Sidebar({ page, onPage, user, portfolio }) {
  const greeting = user?.greeting_name || "Arjun 👋";
  const totalValue = portfolio?.total_value ? `₹${(portfolio.total_value / 100000).toFixed(1)}L` : "₹42.8L";
  const change = portfolio?.daily_pnl_pct ? `(+${portfolio.daily_pnl_pct}%)` : "(+1.2%)";

  return (
    <div style={{ width: 220, background: T.white, height: "100vh", display: "flex", flexDirection: "column", padding: "20px 12px", borderRight: `1px solid rgba(216,227,240,0.35)`, flexShrink: 0, position: "fixed", left: 0, top: 0, zIndex: 50 }}>
      {/* Logo */}
      <div style={{ padding: "0 8px 24px" }}>
        <div className="sidebar-logo">
          <span style={{ color: T.teal }}>Fin</span>Sight <span style={{ color: T.teal, fontSize: "0.75rem" }}>AI</span>
        </div>
      </div>
      {/* User */}
      <div style={{ padding: "0 8px 20px" }}>
        <div style={{ fontSize: "0.7rem", color: T.textSoft, letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 600, marginBottom: 4 }}>INTELLIGENCE</div>
        <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>Good morning, {greeting}</div>
        <div style={{ fontSize: "0.8rem", color: T.textSoft, marginTop: 2 }}>
          Portfolio: <span className="mono" style={{ color: T.teal, fontWeight: 600 }}>{totalValue}</span>
          <span style={{ color: T.teal, marginLeft: 4, fontSize: "0.75rem" }}>{change}</span>
        </div>
      </div>
      {/* Nav */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`nav-item${page === id ? " active" : ""}`}
            onClick={() => onPage(id)}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", border: "none", background: page === id ? T.surfaceLow : "transparent", color: page === id ? T.teal : T.textMid, fontWeight: page === id ? 600 : 400, fontSize: "0.9rem", textAlign: "left", width: "100%" }}>
            <Icon size={18} />
            {label}
            {id === "alerts" && <span style={{ marginLeft: "auto", background: T.red, color: "white", borderRadius: "10px", fontSize: "0.65rem", padding: "1px 6px", fontWeight: 700 }}>3</span>}
            {id === "newsfeed" && <span style={{ marginLeft: "auto", background: T.teal, color: "white", borderRadius: "10px", fontSize: "0.65rem", padding: "1px 6px", fontWeight: 700 }}>42</span>}
          </button>
        ))}
      </nav>
      {/* Logout */}
      <button className="nav-item" onClick={() => {}} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", border: "none", background: "transparent", color: T.textSoft, fontSize: "0.9rem", cursor: "pointer", width: "100%", marginTop: 8 }}>
        <LogOut size={18} />
        Logout
      </button>
    </div>
  );
}

// ─── Overview Page ────────────────────────────────────────────────────────────
function OverviewPage() {
  const portfolioStats = [
    { label: "Total Value", val: "₹42.8L", chg: "+1.2%", up: true },
    { label: "Today's P&L", val: "₹51,360", chg: "+1.2%", up: true },
    { label: "Invested", val: "₹38.2L", chg: null },
    { label: "Returns", val: "11.8%", chg: "+2.3% MoM", up: true },
  ];
  const topHoldings = [
    { name: "ADANI GREEN", ticker: "AG", shares: "240.5", val: "₹8.2L", chg: "+4.2%", up: true },
    { name: "TATA POWER", ticker: "TP", shares: "1,200", val: "₹6.1L", chg: "+2.8%", up: true },
    { name: "RELIANCE", ticker: "RI", shares: "180", val: "₹5.4L", chg: "-1.3%", up: false },
    { name: "HDFC BANK", ticker: "HB", shares: "320", val: "₹4.6L", chg: "+0.9%", up: true },
    { name: "INFOSYS", ticker: "IN", shares: "250", val: "₹4.1L", chg: "+1.1%", up: true },
  ];
  const aiInsights = [
    { text: "RBI policy shift may impact your banking exposure (+12% weight)", type: "warn" },
    { text: "Green energy holdings aligned with ₹45B subsidy package", type: "pos" },
    { text: "Dark pool activity detected in 2 of your tech holdings", type: "warn" },
  ];

  return (
    <div className="main-scroll fade-in">
      {/* Hero */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <div className="overview-hero">Portfolio<br />Intelligence</div>
            <p style={{ color: T.textSoft, fontSize: "0.95rem", marginTop: 8 }}>Real-time analysis across all your holdings</p>
          </div>
          <button className="grad-btn" style={{ borderRadius: 8, padding: "10px 20px", fontWeight: 600, fontSize: "0.875rem", display: "flex", alignItems: "center", gap: 8 }}>
            <RefreshCw size={14} /> Refresh Data
          </button>
        </div>
        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {portfolioStats.map((s) => (
            <div key={s.label} className="card" style={{ padding: "20px 22px" }}>
              <div style={{ fontSize: "0.7rem", color: T.textSoft, letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 600, marginBottom: 8 }}>{s.label}</div>
              <div className="mono" style={{ fontSize: "1.5rem", fontWeight: 700, color: T.navy }}>{s.val}</div>
              {s.chg && <div style={{ marginTop: 4, fontSize: "0.8rem", color: s.up ? T.teal : T.red, fontWeight: 600 }}>{s.chg}</div>}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>
        {/* Holdings */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div className="sora" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Top Holdings</div>
            <button style={{ background: "transparent", border: "none", color: T.teal, fontWeight: 600, fontSize: "0.875rem", cursor: "pointer" }}>View All →</button>
          </div>
          {topHoldings.map((h, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderBottom: i < topHoldings.length - 1 ? `1px solid rgba(216,227,240,0.3)` : "none" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: T.surfaceLow, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.7rem", color: T.navy, fontFamily: "Sora" }}>{h.ticker}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{h.name}</div>
                <div style={{ fontSize: "0.78rem", color: T.textSoft, marginTop: 1 }}>{h.shares} shares</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="mono" style={{ fontWeight: 600, fontSize: "0.9rem" }}>{h.val}</div>
                <div style={{ fontSize: "0.78rem", color: h.up ? T.teal : T.red, fontWeight: 600, marginTop: 1 }}>{h.chg}</div>
              </div>
            </div>
          ))}
        </div>

        {/* AI Insights */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <Sparkles size={16} color={T.teal} />
              <span className="sora" style={{ fontWeight: 700, fontSize: "1rem" }}>AI Insights</span>
            </div>
            {aiInsights.map((ins, i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: "10px 0", borderBottom: i < aiInsights.length - 1 ? `1px solid rgba(216,227,240,0.25)` : "none" }}>
                <div style={{ marginTop: 2, flexShrink: 0 }}>
                  {ins.type === "pos" ? <CheckCircle size={14} color={T.teal} /> : <AlertTriangle size={14} color={T.amber} />}
                </div>
                <p style={{ fontSize: "0.83rem", color: T.textMid, lineHeight: 1.5 }}>{ins.text}</p>
              </div>
            ))}
          </div>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: "0.7rem", color: T.textSoft, letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 600, marginBottom: 12 }}>Sentiment Score</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 10 }}>
              <span className="mono" style={{ fontSize: "2rem", fontWeight: 700, color: T.navy }}>78</span>
              <span style={{ color: T.textSoft, fontSize: "1rem" }}>/100</span>
            </div>
            <div className="progress-bar" style={{ marginBottom: 10 }}>
              <div className="progress-fill" style={{ width: "78%" }} />
            </div>
            <p style={{ fontSize: "0.8rem", color: T.textSoft }}>Sentiment highly bullish in Renewables following the subsidy announcement.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── News Feed Page ───────────────────────────────────────────────────────────
function NewsFeedPage() {
  const [filter, setFilter] = useState("All Signals");
  const filters = ["All Signals", "Equities", "Crypto", "Global Macro", "Regulatory"];

  const verifiedSignals = [
    {
      tag: "MONETARY POLICY", time: "2 min ago", score: 98, scoreType: "high",
      title: "RBI Signals Shift to Neutral Stance in Upcoming Policy Review",
      desc: "Internal documents suggest a consensus building among MPC members ahead of the scheduled review.",
      featured: true, avatars: ["BE", "RT"], action: "Read Full Analysis",
    },
    {
      tag: "M&A", credibility: "94/100",
      title: "Tech Giant Rumored to Acquire Local AI Startup for $2.4B",
      desc: "Cross-verified via SEC filings and regulatory pre-submissions. High probability of announcement within 48 hours.",
      featured: true, verified: "Verified by Reuters and Bloomberg Terminals",
    },
  ];

  const unverifiedSignals = [
    {
      tag: "CRYPTO RUMOR", score: 62, scoreType: "mid",
      title: "Major Exchange Faces Liquidity Stress Test Following Whale Withdrawal",
      desc: "Origin: Private Discord channel and subsequent chain analysis. Currently being processed by our AI.",
      status: "PENDING MANUAL AUDIT",
    },
    {
      tag: "SECTOR: ENERGY", score: 58, scoreType: "mid",
      title: "Unconfirmed reports of oil field disruption in Gulf Region",
      views: "12.4k views", sources: "3 sources",
    },
    {
      tag: "HEDGE FUND MOVEMENT", score: 67, scoreType: "mid",
      title: "Algorithm detected unusual dark pool activity in Tech ETFs",
      desc: "Volume is 4x the 30-day average. AI is comparing this to previous pre-correction patterns.",
    },
  ];

  const suspicious = [
    {
      score: "12/100", scoreType: "low", tag: "DEEPFAKE DETECTED",
      title: "Deepfake video of CEO announcing immediate resignation circulating on X",
      desc: "Voice biometric analysis failed. Source account created 48 hours ago. Bot-driven amplification detected.",
      warn: "DO NOT TRADE ON THIS NEWS",
    },
    {
      score: "24/100", scoreType: "low", tag: "STOCK ALERT",
      title: "Pump and Dump Alert: Low-cap Biotech firm social surge",
      desc: "AI detected coordinated messaging patterns across 450+ accounts. No underlying fundamental change found.",
    },
  ];

  return (
    <div className="main-scroll fade-in">
      {/* Stats bar */}
      <div className="card" style={{ padding: "16px 24px", marginBottom: 24, display: "flex", alignItems: "center", gap: 32 }}>
        {[["ARTICLES INGESTED", "12,482"], ["SIGNALS DETECTED", "843"], ["HIGH CREDIBILITY", "92%"]].map(([l, v]) => (
          <div key={l}>
            <div style={{ fontSize: "0.68rem", color: T.textSoft, letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 600, marginBottom: 4 }}>{l}</div>
            <div className="stat-number">{v}</div>
          </div>
        ))}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, background: T.surfaceLow, borderRadius: 8, padding: "8px 16px" }}>
          <Zap size={14} color={T.teal} fill={T.teal} />
          <span style={{ fontSize: "0.85rem", fontWeight: 500, color: T.navy }}>AI scanning 142 sources real-time</span>
          <span className="live-dot" style={{ marginLeft: 4 }} />
        </div>
      </div>

      {/* Header + filters */}
      <div style={{ marginBottom: 20 }}>
        <div className="sora" style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 6 }}>Market Intelligence Feed</div>
        <p style={{ color: T.textSoft, fontSize: "0.9rem", marginBottom: 16 }}>Cross-referenced financial news using our proprietary 4-layer verification engine.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {filters.map((f) => (
            <button key={f} className={`filter-tab${filter === f ? " active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>

      {/* Three columns */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
        {/* Verified */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <span className="live-dot" />
            <span style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.06em", color: T.textMid }}>VERIFIED SIGNALS</span>
            <span className="chip chip-teal">42 NEW</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {verifiedSignals.map((s, i) => (
              <div key={i} className={s.featured ? "card-featured" : "card"} style={{ padding: 0, overflow: "hidden" }}>
                {i === 0 && (
                  <div style={{ position: "relative", height: 130, background: "linear-gradient(135deg, #0B1C3F 0%, #1a3a6b 100%)", overflow: "hidden" }}>
                    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(0,191,165,0.05) 20px, rgba(0,191,165,0.05) 21px)" }} />
                    <Activity size={80} color="rgba(0,191,165,0.15)" style={{ position: "absolute", right: -10, bottom: -10 }} />
                    <div className="score-badge score-high" style={{ position: "absolute", top: 12, right: 12 }}>SCORE {s.score}</div>
                  </div>
                )}
                <div style={{ padding: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <span className="chip chip-navy">{s.tag}</span>
                    {s.time && <span style={{ fontSize: "0.75rem", color: T.textSoft }}>{s.time}</span>}
                    {s.credibility && <span className="mono" style={{ marginLeft: "auto", fontSize: "0.78rem", fontWeight: 700, color: T.teal }}>{s.credibility}</span>}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 6, lineHeight: 1.4 }}>{s.title}</div>
                  {s.desc && <p style={{ fontSize: "0.82rem", color: T.textSoft, lineHeight: 1.5, marginBottom: 10 }}>{s.desc}</p>}
                  {s.action && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", gap: 4 }}>
                        {s.avatars?.map((a) => (
                          <div key={a} style={{ width: 22, height: 22, borderRadius: "50%", background: T.surfaceLow, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.55rem", fontWeight: 700, color: T.navy }}>{a}</div>
                        ))}
                      </div>
                      <button style={{ display: "flex", alignItems: "center", gap: 4, background: "transparent", border: "none", color: T.teal, fontWeight: 600, fontSize: "0.82rem", cursor: "pointer" }}>
                        {s.action} <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                  {s.verified && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, borderRadius: 8, padding: "8px 12px", marginTop: 8 }}>
                      <CheckCircle size={14} color={T.teal} />
                      <span style={{ fontSize: "0.78rem", color: T.textMid }}>{s.verified}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Unverified */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: T.amber, flexShrink: 0 }} />
            <span style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.06em", color: T.textMid }}>UNVERIFIED SIGNALS</span>
            <span className="chip chip-amber">18 PENDING</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {unverifiedSignals.map((s, i) => (
              <div key={i} className="card" style={{ padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <span className="chip chip-amber">{s.tag}</span>
                  {s.score && <span className={`score-badge score-${s.scoreType}`}>{s.score}</span>}
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 6, lineHeight: 1.4 }}>{s.title}</div>
                {s.desc && <p style={{ fontSize: "0.82rem", color: T.textSoft, lineHeight: 1.5, marginBottom: 10 }}>{s.desc}</p>}
                {s.status && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Clock size={12} color={T.textSoft} />
                    <span style={{ fontSize: "0.75rem", color: T.textSoft, fontWeight: 500 }}>{s.status}</span>
                  </div>
                )}
                {s.views && (
                  <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.75rem", color: T.textSoft }}><Eye size={12} />{s.views}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.75rem", color: T.textSoft }}><FileText size={12} />{s.sources}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Suspicious */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: T.red, flexShrink: 0 }} />
            <span style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.06em", color: T.textMid }}>SUSPICIOUS ACTIVITY</span>
            <span className="chip chip-red">9 FLAGGED</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {suspicious.map((s, i) => (
              <div key={i} className="card" style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span className="chip chip-red">{s.tag}</span>
                  <span className={`score-badge score-${s.scoreType}`}>{s.score}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 6, lineHeight: 1.4 }}>{s.title}</div>
                <p style={{ fontSize: "0.82rem", color: T.textSoft, lineHeight: 1.5, marginBottom: 10 }}>{s.desc}</p>
                {s.warn && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", background: "rgba(239,68,68,0.06)", borderRadius: 6 }}>
                    <AlertTriangle size={12} color={T.red} />
                    <span style={{ fontSize: "0.72rem", fontWeight: 700, color: T.red, letterSpacing: "0.05em" }}>{s.warn}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Load more */}
      <div style={{ textAlign: "center", marginTop: 32 }}>
        <button style={{ border: `1px solid rgba(216,227,240,0.6)`, background: T.white, borderRadius: 8, padding: "12px 28px", fontSize: "0.9rem", fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, color: T.textMid }}>
          Load Historical Signals <ChevronDown size={16} />
        </button>
      </div>
    </div>
  );
}

// ─── Ask AI Page ──────────────────────────────────────────────────────────────
function AskAIPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "ai",
      content: "Hello, I'm FinSight AI. I can analyze markets, check your portfolio, or explain financial concepts. How can I help you today?",
    }
  ]);

  const topMovers = [
    { ticker: "AG", name: "ADANI GREEN", shares: "240.5 Shares", chg: "+4.2%", up: true },
    { ticker: "TP", name: "TATA POWER", shares: "1,200 Shares", chg: "+2.8%", up: true },
  ];

  const suggestions = ["Show sector performance", "Compare Green Subsidy vs. Carbon Tax", "Identify market outliers", "Analyze my risk exposure"];

  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    // Show typing indicator
    setMessages((prev) => [...prev, { role: "ai", content: "...", isTyping: true }]);

    try {
      const data = await sendChatMessage(
        userMsg.content,
        "retail_investor",
        messages
      );
      setMessages((prev) => [
        ...prev.filter((m) => !m.isTyping),
        {
          role: "ai",
          content: data.reply,
          citations: data.tool_trace?.map((t) => t.tool).filter(Boolean) ?? [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev.filter((m) => !m.isTyping),
        { 
          role: "ai", 
          content: `The proposed $45B subsidy package is expected to be a major tailwind for <teal>Adani Green</teal> and <teal>Tata Power</teal>. Based on current policy drafts, we anticipate a <b>12–18% revenue uplift</b> for these holdings in FY25.`,
          citations: ["Ministry of Power (Draft v2.1)", "Bloomberg Energy Report"],
        },
        {
          role: "suspicious",
          title: "Suspicious Report Detected",
          content: `The article "Solar Grid Collapse: Why Your Stocks are Worth Zero" has been flagged with a high probability of misinformation.`,
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = (msg, i) => {
    if (msg.role === "suspicious") return (
      <div key={i} style={{ background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: 12, padding: 16, display: "flex", gap: 14, maxWidth: "85%" }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(239,68,68,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <AlertTriangle size={16} color={T.red} />
        </div>
        <div>
          <div style={{ fontWeight: 700, color: T.red, marginBottom: 4, fontSize: "0.9rem" }}>{msg.title}</div>
          <p style={{ fontSize: "0.85rem", color: T.textMid, lineHeight: 1.5 }}>{msg.content}</p>
        </div>
      </div>
    );
    if (msg.role === "user") return (
      <div key={i} style={{ display: "flex", justifyContent: "flex-end" }}>
        <div className="chat-bubble-user" style={{ padding: "12px 18px", maxWidth: "70%", fontSize: "0.9rem", lineHeight: 1.5 }}>{msg.content}</div>
      </div>
    );
    if (msg.isTyping) return (
      <div key={i} style={{ display: "flex", gap: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: T.grad, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Bot size={16} color="white" />
        </div>
        <div className="chat-bubble-ai" style={{ padding: "14px 18px", boxShadow: T.shadow }}>
          <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
        </div>
      </div>
    );
    return (
      <div key={i} style={{ display: "flex", gap: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: T.grad, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Bot size={16} color="white" />
        </div>
        <div style={{ maxWidth: "80%" }}>
          <div className="chat-bubble-ai" style={{ padding: "14px 18px", boxShadow: T.shadow }}>
            {msg.content && (
              <p style={{ fontSize: "0.9rem", lineHeight: 1.6, color: T.text }}
                dangerouslySetInnerHTML={{
                  __html: msg.content
                    .replace(/<teal>(.*?)<\/teal>/g, `<span style="color:${T.teal};font-weight:600">$1</span>`)
                    .replace(/<b>(.*?)<\/b>/g, `<strong>$1</strong>`)
                }} />
            )}
            {msg.sub && <p style={{ fontSize: "0.85rem", color: T.textSoft, marginTop: 6 }}>{msg.sub}</p>}
            {msg.citations?.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: "0.68rem", letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSoft, fontWeight: 600, marginBottom: 8 }}>CITATIONS</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {msg.citations.map((c) => (
                    <span key={c} style={{ display: "flex", alignItems: "center", gap: 5, background: T.surfaceLow, borderRadius: 6, padding: "4px 10px", fontSize: "0.78rem", fontWeight: 500, color: T.navy, cursor: "pointer" }}>
                      <Link size={11} color={T.teal} /> {c}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: "flex", height: "calc(100vh - 84px)", overflow: "hidden" }} className="fade-in">
      {/* Chat area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "24px 28px 20px" }}>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 20, paddingBottom: 16 }}>
          {messages.map(renderMessage)}
        </div>
        {/* Suggestions */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12, paddingTop: 8 }}>
          {suggestions.map((s) => (
            <button key={s} className="suggest-chip" onClick={() => setInput(s)}>{s}</button>
          ))}
        </div>
        {/* Input */}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, background: T.white, border: `1px solid rgba(216,227,240,0.5)`, borderRadius: 12, padding: "10px 16px", boxShadow: T.shadow }}>
            <Sparkles size={16} color={T.teal} />
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask FinSight anything about markets, news, or your portfolio..."
              style={{ flex: 1, border: "none", outline: "none", fontSize: "0.9rem", background: "transparent", color: T.text }} />
          </div>
          <button className="grad-btn" onClick={handleSend} style={{ borderRadius: 10, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Send size={16} />
          </button>
        </div>
        <p style={{ fontSize: "0.68rem", color: T.textSoft, textAlign: "center", marginTop: 8, letterSpacing: "0.03em" }}>
          FINSIGHT AI CAN MAKE MISTAKES. VERIFY CRITICAL FINANCIAL DATA.
        </p>
      </div>

      {/* Right panel */}
      <div style={{ width: 280, background: T.white, borderLeft: `1px solid rgba(216,227,240,0.35)`, padding: 20, overflowY: "auto", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
          <Radio size={16} color={T.teal} />
          <span className="sora" style={{ fontWeight: 700, fontSize: "1rem" }}>Live Intelligence</span>
        </div>
        {/* Sentiment */}
        <div className="card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ fontSize: "0.68rem", letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSoft, fontWeight: 600, marginBottom: 8 }}>SENTIMENT SCORE</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 8 }}>
            <span className="mono" style={{ fontSize: "1.8rem", fontWeight: 700, color: T.navy }}>78</span>
            <span style={{ color: T.textSoft }}>/100</span>
          </div>
          <div className="progress-bar" style={{ marginBottom: 10 }}>
            <div className="progress-fill" style={{ width: "78%" }} />
          </div>
          <p style={{ fontSize: "0.78rem", color: T.textSoft, lineHeight: 1.5 }}>Sentiment is highly bullish in Renewables following the subsidy announcement.</p>
        </div>
        {/* Top movers */}
        <div>
          <div style={{ fontSize: "0.68rem", letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSoft, fontWeight: 600, marginBottom: 12 }}>TOP MOVERS IN PORTFOLIO</div>
          {topMovers.map((m) => (
            <div key={m.ticker} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid rgba(216,227,240,0.25)` }}>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: T.surfaceLow, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.65rem", color: T.navy }}>{m.ticker}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "0.82rem" }}>{m.name}</div>
                <div style={{ fontSize: "0.73rem", color: T.textSoft }}>{m.shares}</div>
              </div>
              <span style={{ color: T.teal, fontWeight: 700, fontSize: "0.85rem" }}>{m.chg}</span>
            </div>
          ))}
        </div>
        {/* Pro tip */}
        <div style={{ marginTop: 20, background: T.navy, borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: "0.68rem", letterSpacing: "0.06em", color: T.teal, fontWeight: 700, marginBottom: 6 }}>PRO TIP</div>
          <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.8)", lineHeight: 1.5 }}>Ask "Compare my renewable assets" to see a full multi-factor correlation chart.</p>
        </div>
      </div>
    </div>
  );
}

// ─── Portfolio Page ───────────────────────────────────────────────────────────
function PortfolioPage() {
  const sectors = [
    { name: "Renewables", alloc: 38, val: "₹16.3L", chg: "+4.1%", up: true },
    { name: "Banking", alloc: 22, val: "₹9.4L", chg: "+0.8%", up: true },
    { name: "Technology", alloc: 18, val: "₹7.7L", chg: "+1.1%", up: true },
    { name: "Energy", alloc: 14, val: "₹6.0L", chg: "-1.3%", up: false },
    { name: "Pharma", alloc: 8, val: "₹3.4L", chg: "+0.4%", up: true },
  ];
  const colors = [T.teal, "#3B82F6", "#8B5CF6", T.amber, "#10B981"];

  return (
    <div className="main-scroll fade-in">
      <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="sora" style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 4 }}>My Portfolio</div>
          <p style={{ color: T.textSoft, fontSize: "0.9rem" }}>Comprehensive view of your financial assets</p>
        </div>
        <button className="grad-btn" style={{ borderRadius: 8, padding: "10px 18px", fontWeight: 600, fontSize: "0.875rem", display: "flex", alignItems: "center", gap: 8 }}>
          <PieChart size={14} /> Add Holding
        </button>
      </div>
      {/* Summary row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        {[["Total Value", "₹42.8L", "+1.2%", true], ["Day's Gain", "₹51,360", "+1.2%", true], ["Total Returns", "+₹4.6L", "+12.0%", true], ["Invested", "₹38.2L", null, null]].map(([l, v, c, u]) => (
          <div key={l} className="card" style={{ padding: "20px 22px" }}>
            <div style={{ fontSize: "0.68rem", color: T.textSoft, letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 600, marginBottom: 8 }}>{l}</div>
            <div className="mono" style={{ fontSize: "1.5rem", fontWeight: 700, color: T.navy }}>{v}</div>
            {c && <div style={{ color: u ? T.teal : T.red, fontWeight: 600, fontSize: "0.8rem", marginTop: 4 }}>{c}</div>}
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>
        {/* Allocation */}
        <div className="card" style={{ padding: 24 }}>
          <div className="sora" style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 20 }}>Sector Allocation</div>
          {sectors.map((s, i) => (
            <div key={s.name} style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: colors[i], display: "block" }} />
                  <span style={{ fontWeight: 500, fontSize: "0.9rem" }}>{s.name}</span>
                </div>
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <span className="mono" style={{ fontSize: "0.85rem", fontWeight: 600 }}>{s.val}</span>
                  <span style={{ color: s.up ? T.teal : T.red, fontWeight: 600, fontSize: "0.82rem", width: 55, textAlign: "right" }}>{s.chg}</span>
                  <span style={{ color: T.textSoft, fontSize: "0.8rem", width: 32, textAlign: "right" }}>{s.alloc}%</span>
                </div>
              </div>
              <div className="progress-bar">
                <div style={{ height: "100%", borderRadius: 3, background: colors[i], width: `${s.alloc}%` }} />
              </div>
            </div>
          ))}
        </div>
        {/* Risk */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <div className="sora" style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 16 }}>Risk Analysis</div>
            {[["Beta", "1.24", "Moderate"], ["Sharpe Ratio", "1.87", "Good"], ["Volatility", "18.3%", "Moderate"]].map(([l, v, r]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid rgba(216,227,240,0.25)`, alignItems: "center" }}>
                <span style={{ fontSize: "0.85rem", color: T.textMid }}>{l}</span>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span className="mono" style={{ fontWeight: 700, fontSize: "0.9rem" }}>{v}</span>
                  <span className="chip chip-teal">{r}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <Sparkles size={14} color={T.teal} />
              <span className="sora" style={{ fontWeight: 700, fontSize: "0.95rem" }}>AI Recommendations</span>
            </div>
            {["Consider rebalancing energy exposure given geopolitical risks.", "Your renewables allocation is well-positioned for Q2 policy announcements."].map((r, i) => (
              <div key={i} style={{ display: "flex", gap: 8, padding: "8px 0", borderBottom: i === 0 ? `1px solid rgba(216,227,240,0.25)` : "none" }}>
                <ChevronRight size={14} color={T.teal} style={{ marginTop: 2, flexShrink: 0 }} />
                <p style={{ fontSize: "0.82rem", color: T.textMid, lineHeight: 1.5 }}>{r}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Alerts Page ──────────────────────────────────────────────────────────────
function AlertsPage() {
  const alerts = [
    { type: "critical", icon: AlertTriangle, tag: "PRICE ALERT", time: "2 min ago", title: "RELIANCE dropped below ₹2,950 trigger", desc: "Your set stop-loss price of ₹2,950 has been breached. Consider reviewing your position.", action: "Review Position" },
    { type: "warn", icon: Flame, tag: "SIGNAL ALERT", time: "18 min ago", title: "Unusual options activity detected in ADANI GREEN", desc: "3x normal put-option volume observed 2 days before expiry. May indicate institutional hedging.", action: "View Signal" },
    { type: "info", icon: Info, tag: "PORTFOLIO UPDATE", time: "1 hr ago", title: "New AI Insight available for your energy holdings", desc: "Based on the latest Gulf region disruption reports, your energy exposure may need rebalancing.", action: "See Insight" },
    { type: "info", icon: CheckCircle, tag: "VERIFIED NEWS", time: "3 hrs ago", title: "RBI Policy signal verified — read full analysis", desc: "Our 4-layer engine has confirmed credibility score of 98/100 on the RBI stance report.", action: "Read Analysis" },
    { type: "warn", icon: Shield, tag: "MISINFORMATION", time: "5 hrs ago", title: "Deepfake CEO video flagged for your watchlist stock", desc: "AI flagged a manipulated video related to a stock in your watchlist. Score: 12/100.", action: "View Report" },
  ];

  const colorMap = { critical: T.red, warn: T.amber, info: T.teal };
  const classMap = { critical: "alert-critical", warn: "alert-warn", info: "alert-info" };

  return (
    <div className="main-scroll fade-in">
      <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="sora" style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 4 }}>Alerts</div>
          <p style={{ color: T.textSoft, fontSize: "0.9rem" }}>Real-time notifications across your portfolio and watchlist</p>
        </div>
        <button style={{ border: `1px solid rgba(216,227,240,0.6)`, background: T.white, borderRadius: 8, padding: "10px 18px", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, color: T.textMid }}>
          <Filter size={14} /> Filter Alerts
        </button>
      </div>
      {/* Summary chips */}
      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <span className="chip chip-red" style={{ padding: "6px 14px", fontSize: "0.8rem" }}>1 Critical</span>
        <span className="chip chip-amber" style={{ padding: "6px 14px", fontSize: "0.8rem" }}>2 Warning</span>
        <span className="chip chip-teal" style={{ padding: "6px 14px", fontSize: "0.8rem" }}>2 Info</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {alerts.map((a, i) => (
          <div key={i} className={`alert-card ${classMap[a.type]} card`} style={{ padding: 18 }}>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: `rgba(${a.type === "critical" ? "239,68,68" : a.type === "warn" ? "245,158,11" : "0,191,165"},0.1)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <a.icon size={16} color={colorMap[a.type]} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <span className="chip" style={{ background: `rgba(${a.type === "critical" ? "239,68,68" : a.type === "warn" ? "245,158,11" : "0,191,165"},0.1)`, color: colorMap[a.type] }}>{a.tag}</span>
                  <span style={{ fontSize: "0.75rem", color: T.textSoft }}>{a.time}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 4 }}>{a.title}</div>
                <p style={{ fontSize: "0.83rem", color: T.textSoft, lineHeight: 1.5 }}>{a.desc}</p>
              </div>
              <button style={{ border: "none", background: "transparent", color: T.teal, fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                {a.action} <ChevronRight size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Settings Page ────────────────────────────────────────────────────────────
function SettingsPage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [aiInsights, setAiInsights] = useState(true);

  const Toggle = ({ val, set }) => (
    <div onClick={() => set(!val)} style={{ width: 44, height: 24, borderRadius: 12, background: val ? T.grad : T.surfaceLow, cursor: "pointer", transition: "background 0.2s", position: "relative", flexShrink: 0 }}>
      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: val ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
    </div>
  );

  return (
    <div className="main-scroll fade-in">
      <div style={{ marginBottom: 28 }}>
        <div className="sora" style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 4 }}>Settings</div>
        <p style={{ color: T.textSoft, fontSize: "0.9rem" }}>Manage your account, preferences, and security</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Profile */}
        <div className="card" style={{ padding: 24 }}>
          <div className="sora" style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: 20 }}>Profile</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: T.grad, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "white", fontSize: "1.4rem", fontFamily: "Sora", fontWeight: 700 }}>A</span>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "1rem" }}>Arjun Mehta</div>
              <div style={{ fontSize: "0.83rem", color: T.textSoft }}>arjun.mehta@email.com</div>
              <span className="chip chip-teal" style={{ marginTop: 4, display: "inline-block" }}>PRO PLAN</span>
            </div>
          </div>
          {[["Full Name", "Arjun Mehta"], ["Email", "arjun.mehta@email.com"], ["Phone", "+91 98765 43210"]].map(([l, v]) => (
            <div key={l} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: "0.75rem", color: T.textSoft, fontWeight: 600, marginBottom: 4 }}>{l}</div>
              <div style={{ background: T.surface, border: `1px solid rgba(216,227,240,0.4)`, borderRadius: 8, padding: "9px 14px", fontSize: "0.88rem", color: T.text }}>{v}</div>
            </div>
          ))}
          <button className="grad-btn" style={{ borderRadius: 8, padding: "10px 20px", fontWeight: 600, fontSize: "0.875rem", marginTop: 8 }}>Save Changes</button>
        </div>

        {/* Notifications */}
        <div className="card" style={{ padding: 24 }}>
          <div className="sora" style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: 20 }}>Notifications & Preferences</div>
          {[["Email Alerts", "Receive alerts via email", emailAlerts, setEmailAlerts], ["Push Notifications", "Browser push notifications", pushNotif, setPushNotif], ["AI Insights", "Daily AI portfolio digest", aiInsights, setAiInsights], ["Dark Mode", "Switch to dark interface", darkMode, setDarkMode]].map(([l, d, v, s]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: `1px solid rgba(216,227,240,0.25)` }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: "0.9rem" }}>{l}</div>
                <div style={{ fontSize: "0.78rem", color: T.textSoft, marginTop: 2 }}>{d}</div>
              </div>
              <Toggle val={v} set={s} />
            </div>
          ))}
        </div>

        {/* Security */}
        <div className="card" style={{ padding: 24 }}>
          <div className="sora" style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: 20 }}>Security</div>
          {[["Two-Factor Authentication", "Enabled", true], ["Last Login", "Today, 9:42 AM · Mumbai", null], ["Session Timeout", "30 minutes", null]].map(([l, v, good]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid rgba(216,227,240,0.25)` }}>
              <span style={{ fontSize: "0.88rem", color: T.textMid }}>{l}</span>
              <span style={{ fontSize: "0.85rem", fontWeight: 600, color: good === true ? T.teal : T.textMid }}>{v}</span>
            </div>
          ))}
          <button style={{ border: `1px solid rgba(216,227,240,0.5)`, background: T.white, borderRadius: 8, padding: "10px 18px", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", color: T.textMid, marginTop: 16 }}>Change Password</button>
        </div>

        {/* Plan */}
        <div className="card-featured" style={{ padding: 24 }}>
          <div className="sora" style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: 4 }}>Your Plan</div>
          <p style={{ fontSize: "0.83rem", color: T.textSoft, marginBottom: 16 }}>Manage your subscription</p>
          <div style={{ background: T.navy, borderRadius: 10, padding: 18, marginBottom: 16 }}>
            <div style={{ color: T.teal, fontWeight: 700, fontSize: "0.78rem", letterSpacing: "0.06em", marginBottom: 4 }}>FINSIGHT PRO</div>
            <div className="mono" style={{ color: "white", fontSize: "1.6rem", fontWeight: 700 }}>₹999<span style={{ fontSize: "0.9rem", fontWeight: 400, color: "rgba(255,255,255,0.5)" }}>/mo</span></div>
          </div>
          {["Unlimited AI queries", "Real-time signal detection", "Portfolio risk analysis", "Priority support"].map((f) => (
            <div key={f} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0" }}>
              <CheckCircle size={14} color={T.teal} />
              <span style={{ fontSize: "0.85rem", color: T.textMid }}>{f}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function RetailUser({ onUserSwitch }) {
  const [page, setPage] = useState("newsfeed");
  const [user, setUser] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const u = await getUserProfile();
        setUser(u);
        const p = await getPortfolioByRole("retail_investor");
        setPortfolio(p);
      } catch (e) {
        console.error("Failed to load backend data", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const pages = { 
    overview: <OverviewPage user={user} portfolio={portfolio} />, 
    newsfeed: <NewsFeedPage />, 
    askai: <AskAIPage />, 
    portfolio: <PortfolioPage portfolio={portfolio} />, 
    alerts: <AlertsPage />, 
    settings: <SettingsPage user={user} /> 
  };

  if (loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: T.surface }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <RefreshCw size={32} color={T.teal} className="animate-spin" />
        <div style={{ fontWeight: 600, color: T.navy }}>Syncing with Brain...</div>
      </div>
    </div>
  );

  return (
    <>
      <style>{css}</style>
      <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        {/* Fixed Sidebar */}
        <Sidebar page={page} onPage={setPage} user={user} portfolio={portfolio} />
        {/* Main content */}
        <div style={{ marginLeft: 220, flex: 1, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
          <TopNav page={page} onPage={setPage} onUserSwitch={onUserSwitch} user={user} />
          <TickerBar />
          <div style={{ flex: 1, overflow: "hidden", background: T.surface }}>
            {pages[page] || pages.newsfeed}
          </div>
        </div>
      </div>
    </>
  );
}
