import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { sendChatMessage, getUserProfile, getPortfolioByRole } from "../../services/chatApi";
import {
  LayoutDashboard, Newspaper, Bot, Briefcase, Bell, Settings,
  LogOut, Search, TrendingUp, TrendingDown, Zap, AlertTriangle,
  ChevronRight, Eye, Send, Sparkles, Shield, CheckCircle, Clock,
  Activity, Filter, ChevronDown, X, Info, RefreshCw, PieChart,
  Users, FileText, Link, Target, Radio, BarChart2, ArrowUpRight,
  ArrowDownRight, Download, Plus, Sliders, BookOpen, Star,
  Calendar, Mail, Phone, MoreHorizontal, Layers, Cpu, FlaskConical,
  TrendingUpIcon, CircleDot, HelpCircle, ChevronUp, Wand2,
  ClipboardList, Lock, AlertCircle, UserCheck, Building2, Globe
} from "lucide-react";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const T = {
  navy: "#0B1C3F",
  teal: "#00BFA5",
  teal2: "#009688",
  white: "#FFFFFF",
  surface: "#F4F7FB",
  surfaceLow: "#EBF1FA",
  outline: "rgba(216,227,240,0.4)",
  text: "#0B1C3F",
  textMid: "#4A5568",
  textSoft: "#718096",
  amber: "#F59E0B",
  red: "#EF4444",
  green: "#10B981",
  blue: "#3B82F6",
  purple: "#8B5CF6",
  shadow: "0 2px 12px rgba(11,28,63,0.08)",
  shadowMd: "0 4px 24px rgba(11,28,63,0.12)",
  grad: "linear-gradient(135deg, #00BFA5 0%, #009688 100%)",
  gradNavy: "linear-gradient(135deg, #0B1C3F 0%, #1a3a6b 100%)",
};

// ─── Global Styles ────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Inter',sans-serif;background:${T.surface};color:${T.text};}
  ::-webkit-scrollbar{width:4px;height:4px;}
  ::-webkit-scrollbar-track{background:transparent;}
  ::-webkit-scrollbar-thumb{background:${T.surfaceLow};border-radius:2px;}
  .sora{font-family:'Sora',sans-serif;}
  .mono{font-family:'JetBrains Mono',monospace;}
  .grad-btn{background:${T.grad};color:#fff;border:none;cursor:pointer;transition:filter 0.2s;}
  .grad-btn:hover{filter:brightness(1.1);}
  .nav-item{cursor:pointer;border-radius:10px;transition:background 0.15s,color 0.15s;}
  .nav-item:hover{background:${T.surfaceLow};}
  .nav-item.active{background:${T.surfaceLow};color:${T.teal};}
  .ticker-up{color:${T.teal};}
  .ticker-down{color:${T.red};}
  .chip{border-radius:6px;font-size:0.6875rem;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;padding:3px 8px;}
  .chip-teal{background:rgba(0,191,165,0.1);color:${T.teal};}
  .chip-amber{background:rgba(245,158,11,0.1);color:${T.amber};}
  .chip-red{background:rgba(239,68,68,0.08);color:${T.red};}
  .chip-navy{background:rgba(11,28,63,0.07);color:${T.navy};}
  .chip-blue{background:rgba(59,130,246,0.1);color:${T.blue};}
  .chip-purple{background:rgba(139,92,246,0.1);color:${T.purple};}
  .chip-gray{background:${T.surfaceLow};color:${T.textSoft};}
  .card{background:#fff;border-radius:12px;box-shadow:${T.shadow};}
  .card-featured{border-left:4px solid ${T.teal};background:${T.surfaceLow};border-radius:12px;}
  .filter-tab{border-radius:8px;padding:6px 14px;font-size:0.84rem;font-weight:500;cursor:pointer;transition:all 0.15s;border:none;background:transparent;color:${T.textSoft};}
  .filter-tab:hover{background:${T.surfaceLow};color:${T.navy};}
  .filter-tab.active{background:${T.teal};color:white;}
  .main-scroll{overflow-y:auto;height:calc(100vh - 84px);padding:28px 32px 48px;}
  .progress-bar{height:6px;border-radius:3px;background:${T.surfaceLow};overflow:hidden;}
  .progress-fill{height:100%;border-radius:3px;background:${T.grad};}
  .suggest-chip{border:1px solid rgba(216,227,240,0.6);border-radius:20px;padding:6px 14px;font-size:0.8rem;cursor:pointer;background:white;color:${T.textMid};transition:all 0.15s;white-space:nowrap;}
  .suggest-chip:hover{border-color:${T.teal};color:${T.teal};background:rgba(0,191,165,0.04);}
  .score-high{background:${T.teal};color:white;}
  .score-mid{background:rgba(245,158,11,0.15);color:${T.amber};}
  .score-low{background:rgba(239,68,68,0.1);color:${T.red};}
  .mode-tab{padding:5px 16px;border:none;border-radius:6px;font-size:0.85rem;font-weight:600;cursor:pointer;transition:all 0.15s;background:transparent;color:${T.textSoft};}
  .mode-tab.active{background:${T.teal};color:white;}
  .mode-tab:hover:not(.active){color:${T.navy};}
  .row-hover:hover{background:rgba(0,191,165,0.03);cursor:pointer;}
  .input-field{border:1px solid rgba(216,227,240,0.45);border-radius:10px;background:white;font-family:'Inter',sans-serif;transition:border 0.2s,box-shadow 0.2s;padding:9px 14px;font-size:0.88rem;width:100%;outline:none;color:${T.text};}
  .input-field:focus{border-color:${T.teal};box-shadow:0 0 0 3px rgba(0,191,165,0.1);}
  .alert-card{border-left:3px solid;border-radius:10px;}
  .alert-critical{border-color:${T.red};background:rgba(239,68,68,0.04);}
  .alert-warn{border-color:${T.amber};background:rgba(245,158,11,0.04);}
  .alert-info{border-color:${T.teal};background:rgba(0,191,165,0.04);}
  @keyframes pulse-dot{0%,100%{opacity:1}50%{opacity:0.4}}
  .live-dot{width:8px;height:8px;border-radius:50%;background:${T.teal};display:inline-block;animation:pulse-dot 2s infinite;}
  @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
  .fade-in{animation:fadeIn 0.3s ease forwards;}
  .range-input{-webkit-appearance:none;width:100%;height:4px;border-radius:2px;background:${T.surfaceLow};outline:none;}
  .range-input::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:${T.grad};cursor:pointer;box-shadow:0 1px 4px rgba(0,191,165,0.4);}
  .client-row{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:10px;cursor:pointer;transition:background 0.15s;}
  .client-row:hover{background:${T.surface};}
  .risk-badge{border-radius:20px;padding:3px 10px;font-size:0.72rem;font-weight:700;letter-spacing:0.03em;}
  .donut-ring{transform-origin:center;transition:stroke-dashoffset 0.6s ease;}
  @keyframes slideIn{from{transform:translateX(20px);opacity:0}to{transform:translateX(0);opacity:1}}
  .slide-in{animation:slideIn 0.3s ease forwards;}
  .notification-dot{position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:50%;background:${T.red};border:1.5px solid white;}
  @keyframes typing { 0%,80%,100%{opacity:0.3} 40%{opacity:1} }
  .typing-dot { display:inline-block; width:6px; height:6px; border-radius:50%; background:${T.teal}; animation:typing 1.2s infinite; margin:0 2px; }
  .typing-dot:nth-child(2){animation-delay:0.2s;}
  .typing-dot:nth-child(3){animation-delay:0.4s;}
  /* ── Markdown prose ── */
  .ai-markdown h2{font-size:1rem;font-weight:700;margin:0.9em 0 0.4em;color:${T.navy};}
  .ai-markdown h3{font-size:0.9rem;font-weight:700;margin:0.7em 0 0.3em;color:${T.navy};}
  .ai-markdown ul,.ai-markdown ol{padding-left:1.4em;margin:0.4em 0 0.7em;}
  .ai-markdown li{margin-bottom:0.25em;line-height:1.6;}
  .ai-markdown p{margin:0 0 0.6em 0;}
  .ai-markdown strong{color:${T.navy};font-weight:700;}
  .ai-markdown blockquote{border-left:3px solid ${T.amber};background:rgba(245,158,11,0.05);padding:8px 14px;border-radius:4px;margin:0.6em 0;color:${T.textMid};}
  .ai-markdown code{background:${T.surfaceLow};border-radius:4px;padding:1px 5px;font-family:'JetBrains Mono',monospace;font-size:0.82em;color:${T.navy};}
  /* ── Sources accordion ── */
  .sources-block p{margin:0 0 0.35em 0;}
  .sources-block code{font-size:0.8em;}
  details[open] .sources-arrow{transform:rotate(90deg);}
  .sources-arrow{transition:transform 0.2s ease;}
`;

// ─── Tickers ──────────────────────────────────────────────────────────────────
const tickers = [
  { label: "NIFTY 50", val: "22,096.75", chg: "+0.82%", up: true },
  { label: "SENSEX", val: "72,708.16", chg: "+0.75%", up: true },
  { label: "RELIANCE", val: "2,984.30", chg: "-1.28%", up: false },
  { label: "HDFC BANK", val: "1,442.20", chg: "+0.80%", up: true },
  { label: "INFOSYS", val: "1,621.55", chg: "+1.14%", up: true },
  { label: "NIFTY IT", val: "38,241.80", chg: "+1.30%", up: true },
];

function TickerBar() {
  return (
    <div style={{ background: T.navy, height: 36, display: "flex", alignItems: "center", padding: "0 24px", gap: 32, overflow: "hidden", flexShrink: 0 }}>
      {tickers.map((t) => (
        <span key={t.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.75rem", whiteSpace: "nowrap" }}>
          <span style={{ color: "rgba(255,255,255,0.45)", letterSpacing: "0.05em", fontWeight: 600, fontSize: "0.67rem" }}>{t.label}</span>
          <span className="mono" style={{ color: "white", fontWeight: 600 }}>{t.val}</span>
          <span className={t.up ? "ticker-up" : "ticker-down"} style={{ display: "flex", alignItems: "center", gap: 2, fontWeight: 600, fontSize: "0.73rem" }}>
            {t.up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}{t.chg}
          </span>
        </span>
      ))}
      <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
        <span className="live-dot" />
        <span style={{ color: T.teal, fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.05em" }}>LIVE DATA FEED</span>
      </span>
    </div>
  );
}

// ─── Top Nav ──────────────────────────────────────────────────────────────────
function TopNav({ page, onPage, onUserSwitch }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const users = [
    { id: "retail", label: "Retail User" },
    { id: "advisor", label: "Advisor User" },
    { id: "pm", label: "PM User" },
  ];

  return (
    <div style={{ background: T.white, height: 48, display: "flex", alignItems: "center", padding: "0 20px", gap: 0, borderBottom: `1px solid rgba(216,227,240,0.35)`, flexShrink: 0, zIndex: 10 }}>
      {/* Logo */}
      <span style={{ fontFamily: "Sora", fontWeight: 800, fontSize: "1.1rem", marginRight: 20, whiteSpace: "nowrap" }}>
        <span style={{ color: T.teal }}>Fin</span>Sight <span style={{ color: T.teal, fontSize: "0.8rem", fontWeight: 600 }}>AI</span>
      </span>
      {/* Search */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surface, borderRadius: 8, padding: "5px 14px", border: `1px solid rgba(216,227,240,0.4)`, flex: "0 0 260px" }}>
        <Search size={13} color={T.textSoft} />
        <input placeholder="Search clients, markets, or ask AI..." style={{ border: "none", background: "transparent", fontSize: "0.82rem", outline: "none", color: T.text, width: "100%" }} />
      </div>
      {/* ASK AI button */}
      <button className="grad-btn" style={{ borderRadius: 8, padding: "6px 16px", fontWeight: 700, fontSize: "0.8rem", marginLeft: 12, display: "flex", alignItems: "center", gap: 6, letterSpacing: "0.04em" }}
        onClick={() => onPage("research")}>
        <Bot size={13} /> ASK AI
      </button>
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
        {/* Added user button */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          style={{ border: `1px solid rgba(216,227,240,0.7)`, background: '#fff', borderRadius: 8, height: 32, padding: "0 10px", display: "flex", alignItems: "center", gap: 6, cursor: "pointer", position: "relative" }}
        >
          <UserCheck size={13} color={T.teal} />
          <span style={{ fontSize: "0.76rem", fontWeight: 700, color: T.navy }}>Advisor User</span>
          <ChevronDown size={11} color={T.textSoft} />
          {menuOpen && (
            <div style={{ position: "absolute", top: 36, right: 0, width: 150, background: "#fff", border: "1px solid rgba(216,227,240,0.8)", borderRadius: 8, boxShadow: "0 8px 24px rgba(11,28,63,0.14)", zIndex: 100 }}>
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={(e) => { e.stopPropagation(); setMenuOpen(false); onUserSwitch?.(u.id); }}
                  style={{ width: "100%", border: "none", textAlign: "left", padding: "8px 10px", background: u.id === "advisor" ? T.surfaceLow : "transparent", color: u.id === "advisor" ? T.teal : T.text, fontSize: "0.8rem", cursor: "pointer" }}
                >
                  {u.label}
                </button>
              ))}
            </div>
          )}
        </button>
        <button style={{ position: "relative", border: "none", background: T.surface, borderRadius: 8, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Bell size={15} color={T.textMid} /><span className="notification-dot" />
        </button>
        <button style={{ border: "none", background: T.surface, borderRadius: 8, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Settings size={15} color={T.textMid} />
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 10px", borderLeft: `1px solid rgba(216,227,240,0.4)` }}>
          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: T.navy, lineHeight: 1.2 }}>JD. Analyst</div>
            <div style={{ fontSize: "0.65rem", color: T.textSoft, letterSpacing: "0.04em" }}>FINANCIAL ADVISOR</div>
          </div>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: T.gradNavy, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: T.teal, fontSize: "0.75rem", fontWeight: 700, fontFamily: "Sora" }}>JD</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const navItems = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "clients", label: "Client Management", icon: Users },
  { id: "research", label: "AI Research", icon: Bot },
  { id: "builder", label: "Portfolio Builder", icon: Layers },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "compliance", label: "Compliance", icon: Shield },
  { id: "marketintel", label: "Market Intel", icon: Newspaper },
];

function Sidebar({ page, onPage, user, portfolio }) {
  const aum = user?.aum_managed ? `₹${(user.aum_managed / 10000000).toFixed(1)}Cr` : "₹24.7Cr";
  const change = portfolio?.daily_pnl_pct ? `(+${portfolio.daily_pnl_pct}%)` : "(+2.4%)";

  return (
    <div style={{ width: 220, background: T.white, height: "100vh", display: "flex", flexDirection: "column", padding: "18px 12px 16px", borderRight: `1px solid rgba(216,227,240,0.35)`, flexShrink: 0, position: "fixed", left: 0, top: 0, zIndex: 50 }}>
      <div style={{ padding: "0 8px 18px" }}>
        <div style={{ fontFamily: "Sora", fontWeight: 800, fontSize: "1.1rem" }}>
          <span style={{ color: T.teal }}>Fin</span>Sight <span style={{ color: T.teal, fontSize: "0.72rem" }}>AI</span>
        </div>
      </div>
      {/* Advisor identity */}
      <div style={{ padding: "0 8px 16px", borderBottom: `1px solid rgba(216,227,240,0.3)`, marginBottom: 10 }}>
        <div style={{ fontSize: "0.68rem", color: T.textSoft, letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 600, marginBottom: 4 }}>ADVISOR</div>
        <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>Welcome back</div>
        <div style={{ fontSize: "0.78rem", marginTop: 2 }}>
          AUM: <span className="mono" style={{ color: T.teal, fontWeight: 700 }}>{aum}</span>
          <span style={{ color: T.teal, marginLeft: 4, fontSize: "0.73rem" }}>{change}</span>
        </div>
      </div>
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`nav-item${page === id ? " active" : ""}`}
            onClick={() => onPage(id)}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", border: "none", background: page === id ? T.surfaceLow : "transparent", color: page === id ? T.teal : T.textMid, fontWeight: page === id ? 600 : 400, fontSize: "0.875rem", textAlign: "left", width: "100%" }}>
            <Icon size={17} />
            {label}
            {id === "compliance" && <span style={{ marginLeft: "auto", background: T.amber, color: "white", borderRadius: "10px", fontSize: "0.63rem", padding: "1px 6px", fontWeight: 700 }}>2</span>}
            {id === "clients" && <span style={{ marginLeft: "auto", background: T.teal, color: "white", borderRadius: "10px", fontSize: "0.63rem", padding: "1px 6px", fontWeight: 700 }}>18</span>}
          </button>
        ))}
      </nav>
      {/* Upgrade */}
      <button className="grad-btn" style={{ borderRadius: 10, padding: "10px 14px", fontWeight: 700, fontSize: "0.8rem", letterSpacing: "0.04em", marginBottom: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <Zap size={13} fill="white" /> UPGRADE TO PRO
      </button>
      <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <button className="nav-item" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", border: "none", background: "transparent", color: T.textSoft, fontSize: "0.85rem", cursor: "pointer", width: "100%" }}>
          <HelpCircle size={16} /> Help Center
        </button>
        <button className="nav-item" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", border: "none", background: "transparent", color: T.textSoft, fontSize: "0.85rem", cursor: "pointer", width: "100%" }}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </div>
  );
}

// ─── Candlestick Chart SVG ────────────────────────────────────────────────────
function CandlestickChart() {
  const candles = [
    { o: 70, h: 85, l: 62, c: 80, up: true },
    { o: 80, h: 95, l: 74, c: 90, up: true },
    { o: 90, h: 92, l: 65, c: 68, up: false },
    { o: 68, h: 78, l: 60, c: 75, up: true },
    { o: 75, h: 110, l: 70, c: 105, up: true },
    { o: 105, h: 112, l: 85, c: 88, up: false },
    { o: 88, h: 100, l: 82, c: 96, up: true },
    { o: 96, h: 130, l: 90, c: 125, up: true },
  ];
  const W = 620, H = 220, pad = 20, candleW = 50, gap = 26;
  const maxH = 135, minL = 55, range = maxH - minL;
  const scaleY = (v) => pad + (1 - (v - minL) / range) * (H - 2 * pad);

  return (
    <div style={{ background: T.navy, borderRadius: 12, padding: "16px 20px 12px", position: "relative", overflow: "hidden" }}>
      {/* Grid lines */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 80px)`, borderRadius: 12 }} />
      {/* Price label */}
      <div style={{ marginBottom: 10, position: "relative" }}>
        <div style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.4)", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 2 }}>PRICE</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span className="mono" style={{ color: "white", fontSize: "1.5rem", fontWeight: 700 }}>2,984.50</span>
          <span style={{ color: T.teal, fontWeight: 600, fontSize: "0.85rem" }}>+1.24%</span>
        </div>
      </div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" style={{ display: "block" }}>
        {candles.map((c, i) => {
          const x = pad + i * (candleW + gap) + candleW / 2;
          const bodyTop = scaleY(Math.max(c.o, c.c));
          const bodyBot = scaleY(Math.min(c.o, c.c));
          const bodyH = Math.max(bodyBot - bodyTop, 2);
          const color = c.up ? T.teal : "#c0392b";
          const bodyColor = c.up ? T.teal : "#8B2020";
          return (
            <g key={i}>
              {/* Wick */}
              <line x1={x} y1={scaleY(c.h)} x2={x} y2={scaleY(c.l)} stroke={color} strokeWidth={1.5} opacity={0.7} />
              {/* Body */}
              <rect x={x - candleW / 2} y={bodyTop} width={candleW} height={bodyH} fill={bodyColor} rx={2} opacity={0.9} />
            </g>
          );
        })}
      </svg>
      {/* Time labels */}
      <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 10px 0", opacity: 0.4 }}>
        {["9:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "1:00"].map((t) => (
          <span key={t} style={{ fontSize: "0.65rem", color: "white", fontFamily: "JetBrains Mono" }}>{t}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({ value, max = 100, size = 110, label, sublabel }) {
  const r = 42, cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  const filled = (value / max) * circ;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={T.surfaceLow} strokeWidth={10} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="url(#donutGrad)" strokeWidth={10}
          strokeDasharray={`${filled} ${circ - filled}`}
          strokeDashoffset={circ * 0.25} strokeLinecap="round" />
        <defs>
          <linearGradient id="donutGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={T.teal} /><stop offset="100%" stopColor={T.teal2} />
          </linearGradient>
        </defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span className="mono" style={{ fontSize: "0.65rem", color: T.textSoft, fontWeight: 600, letterSpacing: "0.04em" }}>{sublabel}</span>
        <span className="mono" style={{ fontSize: "1.15rem", fontWeight: 700, color: T.navy, lineHeight: 1.2 }}>{label}</span>
      </div>
    </div>
  );
}

// ─── Mini Bar Chart SVG ───────────────────────────────────────────────────────
function MiniBar({ data, color = T.teal }) {
  const max = Math.max(...data);
  const W = 80, H = 32, bw = 8, gap = 4;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {data.map((v, i) => {
        const h = (v / max) * (H - 4);
        return <rect key={i} x={i * (bw + gap)} y={H - h} width={bw} height={h} rx={2} fill={color} opacity={i === data.length - 1 ? 1 : 0.4} />;
      })}
    </svg>
  );
}

// ─── DASHBOARD PAGE ───────────────────────────────────────────────────────────
function DashboardPage({ onPage }) {
  const [driftDismissed, setDriftDismissed] = useState([]);
  const [activeMoversTab, setActiveMoversTab] = useState("All");
  const [approvalDone, setApprovalDone] = useState([]);

  const actionQueue = [
    { id: 1, severity: "critical", type: "Mandate Breach", client: "Vikram Nair", detail: "IT weight at 34% — mandate cap is 28%. Rebalance required.", due: "Today" },
    { id: 2, severity: "critical", type: "Mandate Breach", client: "Meera Pillai", detail: "Crypto allocation at 27% — max permitted is 20%. Reduce exposure.", due: "Today" },
    { id: 3, severity: "warn", type: "Rebalance Alert", client: "Priya Sharma", detail: "Portfolio drifted 6.2% from target weights after market rally.", due: "This week" },
    { id: 4, severity: "warn", type: "Rebalance Alert", client: "Ananya Iyer", detail: "Mid cap overweight by 8% vs IPS target. AI recommends partial booking.", due: "This week" },
    { id: 5, severity: "warn", type: "Rebalance Alert", client: "Suresh Babu", detail: "Gold allocation below 10% floor due to equity outperformance.", due: "This week" },
    { id: 6, severity: "info", type: "Pending Approval", client: "Rajan Mehta", detail: "Proposed strategy change to Conservative-Plus awaiting client sign-off.", due: "Awaiting" },
  ];

  const marketEvents = [
    { time: "9:00 AM", label: "RBI Monetary Policy Statement", impact: "High", color: T.red },
    { time: "11:30 AM", label: "TCS Q4 Earnings Call", impact: "Medium", color: T.amber },
    { time: "2:00 PM", label: "SEBI F&O Circular — Implementation", impact: "High", color: T.red },
    { time: "3:00 PM", label: "Nifty Monthly Options Expiry", impact: "Medium", color: T.amber },
    { time: "Tomorrow", label: "Rajan Mehta — Client Review Scheduled", impact: "Low", color: T.blue },
    { time: "Apr 5", label: "Q1 Compliance Disclosure Deadline", impact: "High", color: T.red },
  ];

  const topMovers = [
    { ticker: "RELIANCE", name: "Reliance Industries", chg: "-1.3%", up: false, clients: 8, exposure: "₹12.4Cr" },
    { ticker: "ADANIGR", name: "Adani Green Energy", chg: "+4.2%", up: true, clients: 5, exposure: "₹8.1Cr" },
    { ticker: "TCS", name: "Tata Consultancy", chg: "+0.8%", up: true, clients: 12, exposure: "₹21.7Cr" },
    { ticker: "HDFCBK", name: "HDFC Bank", chg: "-0.4%", up: false, clients: 9, exposure: "₹14.3Cr" },
    { ticker: "INFOSYS", name: "Infosys Ltd", chg: "+2.1%", up: true, clients: 7, exposure: "₹9.8Cr" },
  ];

  const alphaData = [
    { sector: "IT", alpha: "+6.2%", contrib: "+1.8%", up: true },
    { sector: "Renewables", alpha: "+4.8%", contrib: "+1.2%", up: true },
    { sector: "Banking", alpha: "+1.1%", contrib: "+0.3%", up: true },
    { sector: "Energy", alpha: "-2.4%", contrib: "-0.6%", up: false },
  ];

  const clientAttention = [
    { name: "Rajan Mehta", issue: "Portfolio down -3.1% — below stated risk tolerance", severity: "critical", scheduled: "Tomorrow 11:00 AM" },
    { name: "Suresh Babu", issue: "No contact in 3 weeks. New holding added without discussion.", severity: "warn", scheduled: "Not scheduled" },
    { name: "Vikram Nair", issue: "Mandate breach unresolved for 2 days. Awaiting callback.", severity: "warn", scheduled: "Today 4:00 PM" },
  ];

  const aiDigest = [
    { tag: "MACRO", score: 96, title: "RBI likely to hold rates — bond duration can be extended", relevance: "Affects Rajan Mehta, Suresh Babu bond holdings" },
    { tag: "SECTOR", score: 91, title: "IT sector consensus upgrades: TCS, Infosys both revised up", relevance: "Affects 12 clients across your book" },
    { tag: "RISK", score: 88, title: "FII net inflow ₹3,400Cr today — bullish short-term signal", relevance: "Supports current equity overweight positions" },
  ];

  const filteredMovers = activeMoversTab === "All" ? topMovers : 
    activeMoversTab === "Gainers" ? topMovers.filter(m => m.up) :
    topMovers.filter(m => !m.up);

  return (
    <div className="main-scroll fade-in">
      {/* Section A — Greeting Header */}
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 className="sora" style={{ fontWeight: 800, fontSize: "1.6rem", color: T.navy, marginBottom: 8 }}>Good morning, Arjun 👋</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }} className="inter">
            <span style={{ fontSize: "0.88rem", color: T.textSoft }}>Portfolio:</span>
            <span className="mono" style={{ fontWeight: 700, color: T.teal, fontSize: "0.95rem" }}>₹482Cr</span>
            <span style={{ color: T.teal, fontWeight: 600, fontSize: "0.85rem" }}>(+1.2%)</span>
            <span className="live-dot" />
            <span style={{ color: T.textSoft, fontSize: "0.75rem" }}>Live data</span>
          </div>
        </div>
        <div style={{ background: T.white, borderRadius: 10, padding: "8px 14px", boxShadow: T.shadow, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: T.gradNavy, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span className="sora" style={{ fontWeight: 700, fontSize: "0.8rem", color: T.teal }}>AS</span>
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: "0.88rem", color: T.navy }}>Arjun Sharma</div>
            <div style={{ fontSize: "0.63rem", color: T.textSoft, letterSpacing: "0.05em" }}>PORTFOLIO MANAGER</div>
          </div>
          <ChevronDown size={14} color={T.textSoft} />
        </div>
      </div>

      {/* Section B — KPI Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 12, marginBottom: 24 }}>
        <div className="card" style={{ padding: "16px 18px", borderTop: `3px solid ${T.navy}` }}>
          <div style={{ fontSize: "0.63rem", textTransform: "uppercase", letterSpacing: "0.05em", color: T.textSoft, fontWeight: 600, marginBottom: 8 }}>TOTAL AUM</div>
          <div className="mono" style={{ fontSize: "1.35rem", fontWeight: 700, color: T.navy }}>₹482Cr</div>
          <div style={{ fontSize: "0.73rem", fontWeight: 600, marginTop: 5, color: T.teal }}>+₹5.8Cr today</div>
        </div>
        <div className="card" style={{ padding: "16px 18px", borderTop: `3px solid ${T.teal}` }}>
          <div style={{ fontSize: "0.63rem", textTransform: "uppercase", letterSpacing: "0.05em", color: T.textSoft, fontWeight: 600, marginBottom: 8 }}>DAY'S P&L</div>
          <div className="mono" style={{ fontSize: "1.35rem", fontWeight: 700, color: T.navy }}>+1.2%</div>
          <div style={{ fontSize: "0.73rem", fontWeight: 600, marginTop: 5, color: T.textSoft }}>Across all portfolios</div>
        </div>
        <div className="card" style={{ padding: "16px 18px", borderTop: `3px solid ${T.blue}` }}>
          <div style={{ fontSize: "0.63rem", textTransform: "uppercase", letterSpacing: "0.05em", color: T.textSoft, fontWeight: 600, marginBottom: 8 }}>PORTFOLIOS</div>
          <div className="mono" style={{ fontSize: "1.35rem", fontWeight: 700, color: T.navy }}>18 Active</div>
          <div style={{ fontSize: "0.73rem", fontWeight: 600, marginTop: 5, color: T.amber }}>3 need attention</div>
        </div>
        <div className="card" style={{ padding: "16px 18px", borderTop: `3px solid ${T.red}`, boxShadow: "0 0 0 2px rgba(239,68,68,0.1), 0 2px 12px rgba(11,28,63,0.08)" }}>
          <div style={{ fontSize: "0.63rem", textTransform: "uppercase", letterSpacing: "0.05em", color: T.textSoft, fontWeight: 600, marginBottom: 8 }}>BREACHES</div>
          <div className="mono" style={{ fontSize: "1.35rem", fontWeight: 700, color: T.navy }}>2 Critical</div>
          <div style={{ fontSize: "0.73rem", fontWeight: 600, marginTop: 5, color: T.red }}>Action required today</div>
        </div>
        <div className="card" style={{ padding: "16px 18px", borderTop: `3px solid ${T.amber}`, boxShadow: "0 0 0 2px rgba(245,158,11,0.1), 0 2px 12px rgba(11,28,63,0.08)" }}>
          <div style={{ fontSize: "0.63rem", textTransform: "uppercase", letterSpacing: "0.05em", color: T.textSoft, fontWeight: 600, marginBottom: 8 }}>REBAL DUE</div>
          <div className="mono" style={{ fontSize: "1.35rem", fontWeight: 700, color: T.navy }}>3 Pending</div>
          <div style={{ fontSize: "0.73rem", fontWeight: 600, marginTop: 5, color: T.amber }}>AI-flagged this week</div>
        </div>
        <div className="card" style={{ padding: "16px 18px", borderTop: `3px solid ${T.teal}` }}>
          <div style={{ fontSize: "0.63rem", textTransform: "uppercase", letterSpacing: "0.05em", color: T.textSoft, fontWeight: 600, marginBottom: 8 }}>AI HEALTH</div>
          <div className="mono" style={{ fontSize: "1.35rem", fontWeight: 700, color: T.navy }}>88/100</div>
          <div style={{ fontSize: "0.73rem", fontWeight: 600, marginTop: 5, color: T.teal }}>Balanced Growth</div>
        </div>
      </div>

      {/* Section C — Action Queue + Market Events */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, marginBottom: 20 }}>
        {/* Action Queue */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Bell size={16} color={T.red} />
              <h3 className="sora" style={{ fontWeight: 700, fontSize: "1.05rem", color: T.navy }}>Action Queue</h3>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <span className="chip" style={{ background: "rgba(239,68,68,0.1)", color: T.red }}>2 Critical</span>
              <span className="chip" style={{ background: "rgba(245,158,11,0.1)", color: T.amber }}>3 Warnings</span>
              <span className="chip chip-blue">1 Pending</span>
            </div>
          </div>
          {actionQueue.map((item) => {
            const iconBg = item.severity === "critical" ? "rgba(239,68,68,0.1)" : 
                          item.severity === "warn" ? "rgba(245,158,11,0.1)" : "rgba(59,130,246,0.1)";
            const iconColor = item.severity === "critical" ? T.red : 
                             item.severity === "warn" ? T.amber : T.blue;
            const IconComp = item.severity === "critical" ? AlertTriangle : 
                            item.severity === "warn" ? Clock : FileText;
            const chipClass = item.severity === "critical" ? "chip-red" : 
                             item.severity === "warn" ? "chip-amber" : "chip-blue";
            return (
              <div key={item.id} style={{ display: "flex", gap: 14, padding: "13px 0", borderBottom: "1px solid rgba(216,227,240,0.2)", alignItems: "flex-start" }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <IconComp size={15} color={iconColor} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                    <span className={`chip ${chipClass}`}>{item.type}</span>
                    <span style={{ fontWeight: 700, fontSize: "0.88rem", color: T.navy }}>{item.client}</span>
                  </div>
                  <p style={{ fontSize: "0.8rem", color: T.textSoft, lineHeight: 1.5, marginTop: 3 }}>{item.detail}</p>
                  <div style={{ fontSize: "0.73rem", fontWeight: 600, color: iconColor, marginTop: 4 }}>Due: {item.due}</div>
                </div>
                <button style={{ border: "none", background: T.surfaceLow, borderRadius: 7, padding: "5px 12px", fontSize: "0.76rem", fontWeight: 600, color: T.teal, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}>
                  Resolve →
                </button>
              </div>
            );
          })}
        </div>

        {/* Market Events + FII Flow */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Today's Events */}
          <div className="card" style={{ padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Calendar size={14} color={T.teal} />
                <h4 className="sora" style={{ fontWeight: 700, fontSize: "0.95rem", color: T.navy }}>Market Events</h4>
              </div>
              <span className="chip chip-gray">Today & Upcoming</span>
            </div>
            {marketEvents.map((evt, i) => (
              <div key={i} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: i < marketEvents.length - 1 ? "1px solid rgba(216,227,240,0.18)" : "none", alignItems: "flex-start" }}>
                <span className="mono" style={{ fontSize: "0.72rem", fontWeight: 700, color: T.textSoft, width: 60, flexShrink: 0 }}>{evt.time}</span>
                <span style={{ fontSize: "0.83rem", fontWeight: 500, flex: 1, lineHeight: 1.4, color: T.textMid }}>{evt.label}</span>
                <span className={`chip ${evt.impact === "High" ? "chip-red" : evt.impact === "Medium" ? "chip-amber" : "chip-blue"}`} style={{ fontSize: "0.6rem" }}>
                  {evt.impact}
                </span>
              </div>
            ))}
          </div>

          {/* FII/DII Flow */}
          <div className="card" style={{ padding: 18 }}>
            <h4 className="sora" style={{ fontWeight: 700, fontSize: "0.95rem", color: T.navy, marginBottom: 14 }}>FII / DII Flows Today</h4>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: "0.82rem", color: T.textSoft }}>FII Net</span>
                <span className="mono" style={{ fontWeight: 700, fontSize: "0.88rem", color: T.teal }}>+₹3,400Cr</span>
                <span className="chip chip-teal">Bullish</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: "72%" }} />
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: "0.82rem", color: T.textSoft }}>DII Net</span>
                <span className="mono" style={{ fontWeight: 700, fontSize: "0.88rem", color: T.teal }}>+₹1,820Cr</span>
                <span className="chip chip-teal">Supportive</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: "48%" }} />
              </div>
            </div>
            <p style={{ fontSize: "0.75rem", color: T.textSoft, marginTop: 8, lineHeight: 1.5 }}>
              Both FII and DII flows positive — institutional confidence confirmed for today's session.
            </p>
          </div>
        </div>
      </div>

      {/* Section D — Top Movers + Alpha Attribution */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        {/* Top Movers */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Activity size={15} color={T.teal} />
              <h3 className="sora" style={{ fontWeight: 700, fontSize: "1rem", color: T.navy }}>Top Movers Across Your Book</h3>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {["All", "Gainers", "Losers"].map(t => (
                <button key={t} className={`filter-tab${activeMoversTab === t ? " active" : ""}`} onClick={() => setActiveMoversTab(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 10, padding: "6px 0 10px", borderBottom: "1px solid rgba(216,227,240,0.3)" }}>
            <span style={{ fontSize: "0.65rem", color: T.textSoft, fontWeight: 700, letterSpacing: "0.05em" }}>STOCK</span>
            <span style={{ fontSize: "0.65rem", color: T.textSoft, fontWeight: 700, letterSpacing: "0.05em" }}>CHANGE</span>
            <span style={{ fontSize: "0.65rem", color: T.textSoft, fontWeight: 700, letterSpacing: "0.05em" }}>CLIENTS</span>
            <span style={{ fontSize: "0.65rem", color: T.textSoft, fontWeight: 700, letterSpacing: "0.05em" }}>EXPOSURE</span>
          </div>
          {filteredMovers.map((mover, i) => (
            <div key={i} className="row-hover" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 10, padding: "12px 0", borderBottom: "1px solid rgba(216,227,240,0.15)", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: T.surfaceLow, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.65rem", color: T.navy, flexShrink: 0 }}>
                  {mover.ticker.slice(0, 2)}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.85rem", color: T.navy }}>{mover.ticker}</div>
                  <div style={{ fontSize: "0.73rem", color: T.textSoft }}>{mover.name}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span className="mono" style={{ fontWeight: 700, fontSize: "0.88rem", color: mover.up ? T.teal : T.red }}>{mover.chg}</span>
                {mover.up ? <TrendingUp size={11} color={T.teal} /> : <TrendingDown size={11} color={T.red} />}
              </div>
              <span style={{ fontSize: "0.82rem", color: T.textSoft }}>{mover.clients} clients</span>
              <span className="mono" style={{ fontWeight: 600, fontSize: "0.82rem", color: T.navy }}>{mover.exposure}</span>
            </div>
          ))}
        </div>

        {/* Alpha Attribution */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Target size={15} color={T.teal} />
              <h3 className="sora" style={{ fontWeight: 700, fontSize: "1rem", color: T.navy }}>Alpha Attribution — April</h3>
            </div>
            <span className="chip chip-teal">vs Nifty 50</span>
          </div>
          <div style={{ display: "flex", gap: 20, padding: "12px 14px", background: T.surfaceLow, borderRadius: 10, marginBottom: 16, alignItems: "center" }}>
            <span style={{ fontSize: "0.82rem", color: T.textMid }}>Total Active Alpha:</span>
            <span className="mono" style={{ fontSize: "1.3rem", fontWeight: 800, color: T.teal }}>+2.7%</span>
            <span style={{ fontSize: "0.75rem", color: T.textSoft }}>this month</span>
          </div>
          {alphaData.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: "1px solid rgba(216,227,240,0.2)" }}>
              <span style={{ flex: 1, fontSize: "0.88rem", fontWeight: 500, color: T.navy }}>{item.sector}</span>
              <span className="mono" style={{ fontWeight: 700, fontSize: "0.88rem", color: item.up ? T.teal : T.red }}>{item.alpha}</span>
              <span style={{ fontSize: "0.78rem", color: T.textSoft, width: 60, textAlign: "right" }}>{item.contrib}</span>
              <div style={{ width: 80, height: 6, borderRadius: 3, background: T.surfaceLow }}>
                <div style={{ height: "100%", borderRadius: 3, background: item.up ? T.teal : T.red, width: `${Math.abs(parseFloat(item.alpha)) / 8 * 100}%` }} />
              </div>
            </div>
          ))}
          <div style={{ fontSize: "0.78rem", color: T.textSoft, marginTop: 14, padding: "10px 12px", background: T.surface, borderRadius: 8, lineHeight: 1.5 }}>
            Active bets outperforming passive benchmark by 2.7% this month. IT and Renewables sector overweights driving outperformance.
          </div>
        </div>
      </div>

      {/* Section E — AI Research Digest + Client Attention */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 8 }}>
        {/* AI Research Digest */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Sparkles size={15} color={T.teal} />
              <h3 className="sora" style={{ fontWeight: 700, fontSize: "1rem", color: T.navy }}>AI Research Digest</h3>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span className="live-dot" />
              <span style={{ fontSize: "0.73rem", color: T.textSoft }}>Updated 4 min ago</span>
            </div>
          </div>
          {aiDigest.map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 14, padding: "13px 0", borderBottom: i < aiDigest.length - 1 ? "1px solid rgba(216,227,240,0.2)" : "none" }}>
              <div style={{ borderRadius: 7, padding: "4px 9px", fontWeight: 700, fontSize: "0.78rem", flexShrink: 0 }} className={`mono ${item.score >= 90 ? "score-high" : "score-mid"}`}>
                {item.score}
              </div>
              <div style={{ flex: 1 }}>
                <span className="chip chip-navy" style={{ marginBottom: 5, display: "inline-block" }}>{item.tag}</span>
                <div style={{ fontWeight: 600, fontSize: "0.87rem", lineHeight: 1.4, color: T.navy, marginBottom: 4 }}>{item.title}</div>
                <div style={{ fontSize: "0.75rem", color: T.teal, marginTop: 4 }}>→ {item.relevance}</div>
              </div>
              <button style={{ border: "none", background: "transparent", color: T.teal, fontWeight: 600, fontSize: "0.76rem", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", gap: 3 }}>
                Ask AI <Bot size={11} />
              </button>
            </div>
          ))}
        </div>

        {/* Clients Needing Attention */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Users size={15} color={T.amber} />
              <h3 className="sora" style={{ fontWeight: 700, fontSize: "1rem", color: T.navy }}>Clients Needing Attention</h3>
            </div>
            <span className="chip chip-amber">3 flagged</span>
          </div>
          {clientAttention.map((item, i) => {
            const isCritical = item.severity === "critical";
            return (
              <div key={i} style={{ display: "flex", gap: 14, padding: "13px 0", borderBottom: i < clientAttention.length - 1 ? "1px solid rgba(216,227,240,0.2)" : "none", alignItems: "flex-start" }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: isCritical ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {isCritical ? <AlertTriangle size={14} color={T.red} /> : <Clock size={14} color={T.amber} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem", color: T.navy, marginBottom: 2 }}>{item.name}</div>
                  <p style={{ fontSize: "0.8rem", color: T.textSoft, lineHeight: 1.5, marginTop: 2 }}>{item.issue}</p>
                  <div style={{ marginTop: 5, display: "flex", alignItems: "center", gap: 5 }}>
                    <Calendar size={11} color={T.textSoft} />
                    <span style={{ fontSize: "0.73rem", fontWeight: 600, color: item.scheduled === "Not scheduled" ? T.red : T.teal }}>
                      {item.scheduled}
                    </span>
                  </div>
                </div>
                <button style={{ border: "none", background: T.surfaceLow, borderRadius: 7, padding: "5px 12px", fontSize: "0.76rem", fontWeight: 600, color: T.teal, cursor: "pointer", flexShrink: 0 }}>
                  Contact →
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── CLIENT MANAGEMENT ────────────────────────────────────────────────────────
function ClientsPage() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const clients = [
    { id: 1, name: "Vikram Nair", email: "v.nair@corp.in", phone: "+91 98111 22333", aum: "₹4.2Cr", return: "+8.4%", up: true, risk: "Aggressive", riskColor: T.red, status: "Active", joined: "Jan 2022", sectors: ["Tech 42%", "Banking 28%", "Pharma 30%"], sharpe: "2.1", portfolios: 2, lastContact: "2 days ago" },
    { id: 2, name: "Priya Sharma", email: "p.sharma@gmail.com", phone: "+91 99887 66554", aum: "₹3.7Cr", return: "+5.2%", up: true, risk: "Moderate", riskColor: T.teal, status: "Active", joined: "Mar 2021", sectors: ["MF 50%", "Equity 30%", "Bonds 20%"], sharpe: "1.87", portfolios: 3, lastContact: "Today" },
    { id: 3, name: "Rajan Mehta", email: "rajan.m@biz.co", phone: "+91 94400 55667", aum: "₹2.9Cr", return: "-1.3%", up: false, risk: "Conservative", riskColor: T.blue, status: "Review Needed", joined: "Jul 2020", sectors: ["Bonds 60%", "FD 20%", "Equity 20%"], sharpe: "0.92", portfolios: 1, lastContact: "1 week ago" },
    { id: 4, name: "Ananya Iyer", email: "ananya.iyer@it.com", phone: "+91 97700 11223", aum: "₹2.4Cr", return: "+3.8%", up: true, risk: "Moderate", riskColor: T.teal, status: "Active", joined: "Sep 2022", sectors: ["Tech 35%", "Consumer 35%", "MF 30%"], sharpe: "1.62", portfolios: 2, lastContact: "3 days ago" },
    { id: 5, name: "Suresh Babu", email: "s.babu@family.in", phone: "+91 90011 44556", aum: "₹1.8Cr", return: "+2.1%", up: true, risk: "Conservative", riskColor: T.blue, status: "Onboarding", joined: "Feb 2024", sectors: ["Bonds 70%", "Gold 20%", "Equity 10%"], sharpe: "1.12", portfolios: 1, lastContact: "Yesterday" },
    { id: 6, name: "Meera Pillai", email: "m.pillai@ventures.io", phone: "+91 88900 33445", aum: "₹3.1Cr", return: "+6.7%", up: true, risk: "Aggressive", riskColor: T.red, status: "Active", joined: "Nov 2021", sectors: ["Smallcap 40%", "Tech 35%", "Crypto 25%"], sharpe: "2.34", portfolios: 3, lastContact: "Today" },
  ];

  const filtered = clients.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const sel = clients.find((c) => c.id === selected);

  return (
    <div className="main-scroll fade-in" style={{ padding: "28px 0 48px" }}>
      <div style={{ padding: "0 32px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="sora" style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: 4 }}>Client Management</div>
          <p style={{ color: T.textSoft, fontSize: "0.88rem" }}>18 active clients · ₹24.7Cr AUM</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button style={{ border: `1px solid rgba(216,227,240,0.5)`, background: T.white, borderRadius: 8, padding: "9px 16px", fontWeight: 600, fontSize: "0.84rem", cursor: "pointer", color: T.textMid, display: "flex", alignItems: "center", gap: 7 }}>
            <Filter size={13} /> Filter
          </button>
          <button className="grad-btn" style={{ borderRadius: 8, padding: "9px 16px", fontWeight: 700, fontSize: "0.84rem", display: "flex", alignItems: "center", gap: 7 }}>
            <Plus size={14} /> Add Client
          </button>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 340px" : "1fr", gap: 0 }}>
        {/* List */}
        <div style={{ padding: "0 32px" }}>
          {/* Search */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.white, border: `1px solid rgba(216,227,240,0.4)`, borderRadius: 10, padding: "9px 14px", marginBottom: 16, boxShadow: T.shadow }}>
            <Search size={14} color={T.textSoft} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search clients by name, email, or risk profile..." style={{ flex: 1, border: "none", outline: "none", fontSize: "0.87rem", background: "transparent" }} />
          </div>
          {/* Table header */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 80px", gap: 10, padding: "8px 16px", marginBottom: 4 }}>
            {["CLIENT", "AUM", "RETURNS", "RISK", "STATUS", ""].map((h) => (
              <span key={h} style={{ fontSize: "0.67rem", color: T.textSoft, fontWeight: 700, letterSpacing: "0.05em" }}>{h}</span>
            ))}
          </div>
          {filtered.map((c) => (
            <div key={c.id} onClick={() => setSelected(selected === c.id ? null : c.id)}
              style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 80px", gap: 10, padding: "13px 16px", background: selected === c.id ? T.surfaceLow : T.white, borderRadius: 10, marginBottom: 8, cursor: "pointer", transition: "background 0.15s", boxShadow: T.shadow, alignItems: "center", borderLeft: selected === c.id ? `3px solid ${T.teal}` : "3px solid transparent" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: c.riskColor + "22", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.75rem", color: c.riskColor, fontFamily: "Sora", flexShrink: 0 }}>
                  {c.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{c.name}</div>
                  <div style={{ fontSize: "0.73rem", color: T.textSoft }}>{c.email}</div>
                </div>
              </div>
              <div className="mono" style={{ fontWeight: 700, fontSize: "0.9rem" }}>{c.aum}</div>
              <div style={{ fontWeight: 700, fontSize: "0.88rem", color: c.up ? T.teal : T.red }}>{c.return}</div>
              <span className="risk-badge" style={{ background: c.riskColor + "18", color: c.riskColor, fontSize: "0.72rem" }}>{c.risk}</span>
              <span className="chip" style={{ background: c.status === "Active" ? "rgba(16,185,129,0.1)" : c.status === "Onboarding" ? "rgba(59,130,246,0.1)" : "rgba(245,158,11,0.1)", color: c.status === "Active" ? T.green : c.status === "Onboarding" ? T.blue : T.amber }}>{c.status}</span>
              <button style={{ border: "none", background: "transparent", color: T.teal, fontWeight: 600, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 3 }}>
                View <ChevronRight size={12} />
              </button>
            </div>
          ))}
        </div>

        {/* Client Detail Panel */}
        {sel && (
          <div style={{ padding: "0 24px 0 0" }} className="slide-in">
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: sel.riskColor + "22", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.9rem", color: sel.riskColor, fontFamily: "Sora" }}>
                    {sel.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{sel.name}</div>
                    <span className="chip chip-teal" style={{ marginTop: 2, display: "inline-block" }}>Client since {sel.joined}</span>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} style={{ border: "none", background: T.surface, borderRadius: 6, width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><X size={13} color={T.textSoft} /></button>
              </div>
              {/* Contact */}
              <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.82rem", color: T.textSoft }}>
                  <Mail size={12} color={T.teal} />{sel.email}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.82rem", color: T.textSoft }}>
                  <Phone size={12} color={T.teal} />{sel.phone}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.82rem", color: T.textSoft }}>
                  <Clock size={12} color={T.teal} />Last contact: {sel.lastContact}
                </div>
              </div>
              {/* Metrics */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                {[["AUM", sel.aum], ["Returns", sel.return], ["Sharpe", sel.sharpe], ["Portfolios", sel.portfolios]].map(([l, v]) => (
                  <div key={l} style={{ background: T.surface, borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontSize: "0.67rem", color: T.textSoft, fontWeight: 600, letterSpacing: "0.04em", marginBottom: 4 }}>{l.toUpperCase()}</div>
                    <div className="mono" style={{ fontWeight: 700, fontSize: "0.95rem", color: T.navy }}>{v}</div>
                  </div>
                ))}
              </div>
              {/* Sectors */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: "0.68rem", color: T.textSoft, fontWeight: 600, letterSpacing: "0.05em", marginBottom: 8 }}>SECTOR EXPOSURE</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {sel.sectors.map((s) => (
                    <span key={s} className="chip chip-gray">{s}</span>
                  ))}
                </div>
              </div>
              {/* Actions */}
              <div style={{ display: "flex", gap: 8 }}>
                <button className="grad-btn" style={{ flex: 1, borderRadius: 8, padding: "9px", fontWeight: 600, fontSize: "0.82rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <Sparkles size={12} /> AI Analysis
                </button>
                <button style={{ flex: 1, border: `1px solid rgba(216,227,240,0.5)`, background: T.white, borderRadius: 8, padding: "9px", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", color: T.textMid }}>
                  View Portfolio
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── AI RESEARCH ──────────────────────────────────────────────────────────────
function ResearchPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "ai", content: "Hello! I'm your AI Research Assistant. I have access to real-time market data, SEC filings, policy drafts, and your full client portfolio data. What would you like to analyze today?", sub: null },
    { role: "user", content: "Analyze the impact of the RBI rate hike on my client Priya Sharma's bond-heavy portfolio." },
    { role: "ai", content: `Based on Priya's current allocation (50% MF, 30% equity, 20% bonds), a <teal>25bps RBI rate hike</teal> would have a <b>moderate negative impact</b> on her bond holdings — estimated <b>-1.4% NAV reduction</b> on bond funds. However, her equity portion in <teal>Banking sector stocks</teal> may gain 2-3% as rate hike signals growth confidence.`, citations: ["RBI Monetary Policy Statement", "SEBI Bond Duration Guidelines"] },
    { role: "suspicious", title: "Conflicting Report Detected", content: `A circulating social media post claiming "RBI to cut rates by 100bps" has a credibility score of 8/100. Source is unverified.` },
  ]);

  const renderMsg = (msg, i) => {
    if (msg.role === "suspicious") return (
      <div key={i} style={{ background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: 12, padding: 14, display: "flex", gap: 12, maxWidth: "85%" }}>
        <AlertTriangle size={16} color={T.red} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <div style={{ fontWeight: 700, color: T.red, marginBottom: 3, fontSize: "0.87rem" }}>{msg.title}</div>
          <p style={{ fontSize: "0.82rem", color: T.textMid, lineHeight: 1.5 }}>{msg.content}</p>
        </div>
      </div>
    );
    if (msg.role === "user") return (
      <div key={i} style={{ display: "flex", justifyContent: "flex-end" }}>
        <div style={{ background: T.navy, color: "white", borderRadius: "12px 0 12px 12px", padding: "11px 16px", maxWidth: "72%", fontSize: "0.88rem", lineHeight: 1.5 }}>{msg.content}</div>
      </div>
    );
    if (msg.isTyping) return (
      <div key={i} style={{ display: "flex", gap: 12 }}>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: T.grad, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Bot size={14} color="white" />
        </div>
        <div style={{ maxWidth: "80%", background: T.white, borderRadius: "0 12px 12px 12px", padding: "13px 16px", boxShadow: T.shadow }}>
          <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
        </div>
      </div>
    );
    // ── Layer 2: Split response at Sources & Compliance delimiter ──
    const SOURCES_DELIMITER = /---\s*\*\*Sources[^*]*\*\*|Sources\s*&\s*Compliance\s*:/i;
    let mainContent = msg.content || "";
    let sourcesContent = null;
    const delimMatch = mainContent.search(SOURCES_DELIMITER);
    if (delimMatch !== -1) {
      sourcesContent = mainContent.slice(delimMatch).trim();
      mainContent = mainContent.slice(0, delimMatch).trim();
    }

    return (
      <div key={i} style={{ display: "flex", gap: 12 }}>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: T.grad, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Bot size={14} color="white" />
        </div>
        <div style={{ maxWidth: "80%", background: T.white, borderRadius: "0 12px 12px 12px", padding: "13px 16px", boxShadow: T.shadow }}>
          {/* ── Main structured answer ── */}
          <div className="ai-markdown" style={{ fontSize: "0.88rem", lineHeight: 1.7, color: T.text }}>
            <ReactMarkdown>{mainContent}</ReactMarkdown>
          </div>
          {msg.sub && <p style={{ fontSize: "0.82rem", color: T.textSoft, marginTop: 5 }}>{msg.sub}</p>}

          {/* ── Layer 3: Collapsible Sources & Compliance accordion ── */}
          {sourcesContent && (
            <details style={{ marginTop: 14, borderTop: `1px solid rgba(216,227,240,0.5)`, paddingTop: 12 }}>
              <summary style={{
                cursor: "pointer", fontSize: "0.72rem", fontWeight: 700,
                letterSpacing: "0.06em", textTransform: "uppercase",
                color: T.textSoft, display: "flex", alignItems: "center", gap: 6,
                listStyle: "none", userSelect: "none"
              }}>
                <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center",
                  width: 16, height: 16, borderRadius: "50%", border: `1px solid ${T.textSoft}`,
                  fontSize: "0.6rem", color: T.textSoft }} className="sources-arrow">▶</span>
                Sources &amp; Compliance
              </summary>
              <div className="ai-markdown sources-block" style={{
                marginTop: 10, fontSize: "0.78rem", lineHeight: 1.6,
                color: T.textMid,
                background: "rgba(0,107,92,0.04)",
                border: `1px solid rgba(0,107,92,0.1)`,
                borderRadius: 8, padding: "10px 14px"
              }}>
                <ReactMarkdown>{sourcesContent}</ReactMarkdown>
              </div>
            </details>
          )}

          {/* ── Fallback citation chips if no sources block ── */}
          {!sourcesContent && msg.citations?.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: "0.66rem", letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSoft, fontWeight: 600, marginBottom: 6 }}>CITATIONS</div>
              <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                {msg.citations.map((c) => (
                  <span key={c} style={{ display: "flex", alignItems: "center", gap: 5, background: T.surfaceLow, borderRadius: 6, padding: "3px 10px", fontSize: "0.75rem", fontWeight: 500, color: T.navy, cursor: "pointer" }}>
                    <Link size={10} color={T.teal} />{c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = { role: "user", content: input.trim() };
    setMessages((p) => [...p, userMsg]);
    setInput("");
    setIsLoading(true);
    setMessages((p) => [...p, { role: "ai", content: "...", isTyping: true }]);

    try {
      const data = await sendChatMessage(userMsg.content, "financial_advisor", messages);
      setMessages((p) => [
        ...p.filter((m) => !m.isTyping),
        {
          role: "ai",
          content: data.reply,
          citations: data.tool_trace?.map((t) => t.tool).filter(Boolean) ?? [],
        },
      ]);
    } catch (err) {
      setMessages((p) => [
        ...p.filter((m) => !m.isTyping),
        {
          role: "ai",
          content: `Based on Priya's current allocation (50% MF, 30% equity, 20% bonds), a <teal>25bps RBI rate hike</teal> would have a <b>moderate negative impact</b> on her bond holdings — estimated <b>-1.4% NAV reduction</b> on bond funds. However, her equity portion in <teal>Banking sector stocks</teal> may gain 2-3% as rate hike signals growth confidence.`,
          citations: ["RBI Monetary Policy Statement", "SEBI Bond Duration Guidelines"]
        },
        {
          role: "suspicious",
          title: "Conflicting Report Detected",
          content: `A circulating social media post claiming "RBI to cut rates by 100bps" has a credibility score of 8/100. Source is unverified.`
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", height: "calc(100vh - 84px)", overflow: "hidden" }} className="fade-in">
      {/* Center: Chat */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "20px 24px 16px", overflow: "hidden" }}>
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 18, paddingBottom: 16 }}>
          {messages.map(renderMsg)}
        </div>
        {/* Quick prompts */}
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 10 }}>
          {["Compare client risk exposure", "Scan for portfolio opportunities", "Summarize today's macro signals", "Generate weekly report"].map((s) => (
            <button key={s} className="suggest-chip" onClick={() => setInput(s)}>{s}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, background: T.white, border: `1px solid rgba(216,227,240,0.5)`, borderRadius: 12, padding: "10px 16px", boxShadow: T.shadow }}>
            <Sparkles size={15} color={T.teal} />
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask about any client, market, sector, or strategy..." style={{ flex: 1, border: "none", outline: "none", fontSize: "0.88rem", background: "transparent" }} />
          </div>
          <button className="grad-btn" onClick={handleSend} style={{ borderRadius: 10, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Send size={15} /></button>
        </div>
        <p style={{ fontSize: "0.66rem", color: T.textSoft, textAlign: "center", marginTop: 7 }}>AI responses are research-grade. Always verify before acting on financial advice.</p>
      </div>

      {/* Right: live context */}
      <div style={{ width: 260, borderLeft: `1px solid rgba(216,227,240,0.35)`, padding: 18, overflowY: "auto", flexShrink: 0, background: T.white }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 16 }}>
          <Radio size={14} color={T.teal} />
          <span className="sora" style={{ fontWeight: 700, fontSize: "0.95rem" }}>Live Context</span>
        </div>
        {/* Market mood */}
        <div className="card" style={{ padding: 14, marginBottom: 14 }}>
          <div style={{ fontSize: "0.67rem", letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSoft, fontWeight: 600, marginBottom: 8 }}>MARKET MOOD</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 8 }}>
            <span className="mono" style={{ fontSize: "1.6rem", fontWeight: 700, color: T.navy }}>72</span>
            <span style={{ color: T.textSoft }}>/100</span>
            <span style={{ marginLeft: 6, fontSize: "0.78rem", fontWeight: 600, color: T.teal }}>Bullish</span>
          </div>
          <div className="progress-bar"><div className="progress-fill" style={{ width: "72%" }} /></div>
          <p style={{ fontSize: "0.75rem", color: T.textSoft, marginTop: 8, lineHeight: 1.4 }}>Strong bullish signal in Renewables & IT sectors today.</p>
        </div>
        {/* Signals today */}
        <div style={{ fontSize: "0.67rem", letterSpacing: "0.05em", textTransform: "uppercase", color: T.textSoft, fontWeight: 600, marginBottom: 10 }}>TODAY'S KEY SIGNALS</div>
        {[["RBI Policy stance — neutral shift detected", T.teal, 94], ["Dark pool activity in NIFTYIT ETF", T.amber, 61], ["Green energy bill passed in Lok Sabha", T.teal, 98]].map(([s, c, sc]) => (
          <div key={s} style={{ display: "flex", gap: 8, padding: "9px 0", borderBottom: `1px solid rgba(216,227,240,0.2)`, alignItems: "flex-start" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: c, flexShrink: 0, marginTop: 5 }} />
            <p style={{ fontSize: "0.78rem", color: T.textMid, flex: 1, lineHeight: 1.4 }}>{s}</p>
            <span className="mono" style={{ fontSize: "0.72rem", fontWeight: 700, color: c, flexShrink: 0 }}>{sc}</span>
          </div>
        ))}
        {/* Pro tip */}
        <div style={{ marginTop: 16, background: T.navy, borderRadius: 10, padding: 14 }}>
          <div style={{ fontSize: "0.67rem", letterSpacing: "0.06em", color: T.teal, fontWeight: 700, marginBottom: 5 }}>PRO TIP</div>
          <p style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.75)", lineHeight: 1.5 }}>Try "Compare all client Sharpe ratios" for a quick performance audit across your book.</p>
        </div>
      </div>
    </div>
  );
}

// ─── REPORTS PAGE ──────────────────────────────────────────────────────────────
function ReportsPage() {
  const reports = [
    { name: "Monthly Performance Report — March 2024", client: "All Clients", type: "Performance", date: "Apr 1, 2024", status: "Ready", size: "2.4 MB" },
    { name: "Priya Sharma — Q1 Portfolio Review", client: "Priya Sharma", type: "Review", date: "Mar 31, 2024", status: "Ready", size: "1.1 MB" },
    { name: "Risk Exposure Analysis — Tech Heavy Clients", client: "3 Clients", type: "Risk", date: "Mar 28, 2024", status: "Processing", size: "—" },
    { name: "Regulatory Compliance Report Q1 2024", client: "All Clients", type: "Compliance", date: "Mar 27, 2024", status: "Ready", size: "3.2 MB" },
    { name: "Vikram Nair — Aggressive Portfolio Deep Dive", client: "Vikram Nair", type: "Deep Dive", date: "Mar 25, 2024", status: "Ready", size: "1.8 MB" },
    { name: "Sector Rebalancing Recommendations", client: "All Clients", type: "Strategy", date: "Mar 20, 2024", status: "Ready", size: "0.9 MB" },
  ];
  const typeColor = { Performance: T.teal, Review: T.blue, Risk: T.red, Compliance: T.purple, "Deep Dive": T.amber, Strategy: T.green };
  const typeClass = { Performance: "chip-teal", Review: "chip-blue", Risk: "chip-red", Compliance: "chip-purple", "Deep Dive": "chip-amber", Strategy: "chip-teal" };

  return (
    <div className="main-scroll fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <div className="sora" style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: 4 }}>Reports</div>
          <p style={{ color: T.textSoft, fontSize: "0.88rem" }}>Generate, schedule, and distribute client reports</p>
        </div>
        <button className="grad-btn" style={{ borderRadius: 8, padding: "10px 18px", fontWeight: 700, fontSize: "0.84rem", display: "flex", alignItems: "center", gap: 8 }}>
          <Plus size={14} /> Generate Report
        </button>
      </div>

      {/* Quick generate cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { icon: BarChart2, label: "Performance Report", desc: "Monthly P&L summary", color: T.teal },
          { icon: Shield, label: "Compliance Report", desc: "Regulatory overview", color: T.purple },
          { icon: Users, label: "Client Review", desc: "Individual client deck", color: T.blue },
          { icon: Target, label: "Strategy Report", desc: "Rebalancing suggestions", color: T.amber },
        ].map((r) => (
          <div key={r.label} className="card" style={{ padding: 18, cursor: "pointer", transition: "transform 0.15s", borderTop: `3px solid ${r.color}` }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: r.color + "18", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
              <r.icon size={16} color={r.color} />
            </div>
            <div style={{ fontWeight: 700, fontSize: "0.88rem", marginBottom: 4 }}>{r.label}</div>
            <div style={{ fontSize: "0.78rem", color: T.textSoft }}>{r.desc}</div>
          </div>
        ))}
      </div>

      {/* Reports table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid rgba(216,227,240,0.3)`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="sora" style={{ fontWeight: 700, fontSize: "1rem" }}>Recent Reports</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ border: `1px solid rgba(216,227,240,0.5)`, background: T.white, borderRadius: 7, padding: "6px 12px", fontSize: "0.8rem", cursor: "pointer", color: T.textMid, display: "flex", alignItems: "center", gap: 6 }}>
              <Filter size={12} /> Filter
            </button>
            <button style={{ border: `1px solid rgba(216,227,240,0.5)`, background: T.white, borderRadius: 7, padding: "6px 12px", fontSize: "0.8rem", cursor: "pointer", color: T.textMid, display: "flex", alignItems: "center", gap: 6 }}>
              <Calendar size={12} /> Schedule
            </button>
          </div>
        </div>
        <div style={{ padding: "8px 20px 4px", display: "grid", gridTemplateColumns: "3fr 1.2fr 1fr 1fr 0.8fr 80px", gap: 12 }}>
          {["REPORT NAME", "CLIENT", "TYPE", "DATE", "SIZE", ""].map((h) => (
            <span key={h} style={{ fontSize: "0.66rem", color: T.textSoft, fontWeight: 700, letterSpacing: "0.05em" }}>{h}</span>
          ))}
        </div>
        {reports.map((r, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "3fr 1.2fr 1fr 1fr 0.8fr 80px", gap: 12, padding: "12px 20px", borderTop: `1px solid rgba(216,227,240,0.2)`, alignItems: "center", cursor: "pointer", transition: "background 0.13s" }}
            className="row-hover">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <FileText size={15} color={typeColor[r.type] || T.teal} />
              <span style={{ fontSize: "0.87rem", fontWeight: 500 }}>{r.name}</span>
            </div>
            <span style={{ fontSize: "0.83rem", color: T.textSoft }}>{r.client}</span>
            <span className={`chip ${typeClass[r.type] || "chip-teal"}`}>{r.type}</span>
            <span style={{ fontSize: "0.82rem", color: T.textSoft }}>{r.date}</span>
            <span className="mono" style={{ fontSize: "0.8rem", color: T.textSoft }}>{r.size}</span>
            <div style={{ display: "flex", gap: 6 }}>
              {r.status === "Ready" ? (
                <button style={{ display: "flex", alignItems: "center", gap: 4, border: "none", background: "transparent", color: T.teal, fontWeight: 600, fontSize: "0.78rem", cursor: "pointer" }}>
                  <Download size={12} /> Download
                </button>
              ) : (
                <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.78rem", color: T.amber, fontWeight: 600 }}>
                  <Clock size={12} /> Processing
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── COMPLIANCE PAGE ──────────────────────────────────────────────────────────
function CompliancePage() {
  const items = [
    { severity: "critical", title: "KYC Renewal Overdue — Rajan Mehta", desc: "KYC documentation expired 14 days ago. Regulatory action required within 7 days.", due: "7 days", icon: AlertCircle },
    { severity: "warn", title: "PMLA Declaration Pending — Vikram Nair", desc: "Anti-money laundering declaration not filed for current quarter.", due: "14 days", icon: FileText },
    { severity: "info", title: "Quarterly Portfolio Disclosure Due", desc: "SEBI requires disclosure of portfolio changes for all clients above ₹1Cr.", due: "21 days", icon: ClipboardList },
    { severity: "info", title: "Annual Risk Re-profiling Required", desc: "5 clients due for annual risk profile reassessment per SEBI mandate.", due: "30 days", icon: UserCheck },
  ];

  const auditLog = [
    { action: "Client KYC Updated", client: "Priya Sharma", by: "JD Analyst", time: "Today, 11:22 AM", status: "ok" },
    { action: "Portfolio Rebalanced", client: "Ananya Iyer", by: "JD Analyst", time: "Today, 9:15 AM", status: "ok" },
    { action: "Report Generated & Sent", client: "Vikram Nair", by: "System", time: "Yesterday, 6:00 PM", status: "ok" },
    { action: "Login from New Device", client: "—", by: "JD Analyst", time: "Yesterday, 3:44 PM", status: "flag" },
    { action: "Client Added", client: "Suresh Babu", by: "JD Analyst", time: "Mar 28, 2:10 PM", status: "ok" },
  ];

  const colorMap = { critical: T.red, warn: T.amber, info: T.teal };
  const classMap = { critical: "alert-critical", warn: "alert-warn", info: "alert-info" };

  return (
    <div className="main-scroll fade-in">
      <div style={{ marginBottom: 24 }}>
        <div className="sora" style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: 4 }}>Compliance</div>
        <p style={{ color: T.textSoft, fontSize: "0.88rem" }}>Regulatory obligations, audit trail, and KYC status</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Obligations */}
        <div>
          <div className="sora" style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 14 }}>Regulatory Obligations</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {items.map((it, i) => (
              <div key={i} className={`alert-card ${classMap[it.severity]} card`} style={{ padding: 16 }}>
                <div style={{ display: "flex", gap: 14 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: colorMap[it.severity] + "15", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <it.icon size={15} color={colorMap[it.severity]} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.88rem", marginBottom: 3 }}>{it.title}</div>
                    <p style={{ fontSize: "0.8rem", color: T.textSoft, lineHeight: 1.5, marginBottom: 8 }}>{it.desc}</p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "0.75rem", color: colorMap[it.severity], fontWeight: 600 }}>Due in {it.due}</span>
                      <button style={{ border: "none", background: "transparent", color: T.teal, fontWeight: 600, fontSize: "0.78rem", cursor: "pointer" }}>Resolve →</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Log + KYC status */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <div className="sora" style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 14 }}>Audit Trail</div>
            {auditLog.map((a, i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: "9px 0", borderBottom: i < auditLog.length - 1 ? `1px solid rgba(216,227,240,0.2)` : "none", alignItems: "flex-start" }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: a.status === "ok" ? T.teal : T.amber, flexShrink: 0, marginTop: 5 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.83rem" }}>{a.action}</div>
                  <div style={{ fontSize: "0.73rem", color: T.textSoft, marginTop: 1 }}>{a.client !== "—" && <><span style={{ color: T.teal }}>{a.client}</span> · </>}{a.by} · {a.time}</div>
                </div>
                {a.status === "flag" && <span className="chip chip-amber">Review</span>}
              </div>
            ))}
          </div>
          {/* KYC Status */}
          <div className="card" style={{ padding: 20 }}>
            <div className="sora" style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 14 }}>KYC Status Overview</div>
            {[["Vikram Nair", "Valid", true], ["Priya Sharma", "Valid", true], ["Rajan Mehta", "Expired", false], ["Ananya Iyer", "Valid", true], ["Suresh Babu", "Pending", null]].map(([n, s, ok]) => (
              <div key={n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: `1px solid rgba(216,227,240,0.2)` }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>{n}</span>
                <span className="chip" style={{ background: ok === true ? "rgba(16,185,129,0.1)" : ok === false ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)", color: ok === true ? T.green : ok === false ? T.red : T.amber }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MARKET INTEL PAGE ────────────────────────────────────────────────────────
function MarketIntelPage() {
  const [filter, setFilter] = useState("All");
  const news = [
    { tag: "MACRO", score: 94, title: "RBI signals neutral stance ahead of scheduled policy review", time: "8 min ago", desc: "Internal committee notes suggest consensus building around a pause, with one dissent favoring a cut.", sources: 4, up: true },
    { tag: "SECTOR: IT", score: 88, title: "NIFTY IT rallies 1.3% on strong Q4 earnings guidance from TCS", time: "22 min ago", desc: "Forward guidance exceeded estimates. Analyst upgrades expected from multiple brokerages.", sources: 6, up: true },
    { tag: "ENERGY", score: 61, title: "Unconfirmed: Crude supply disruption in Red Sea corridor", time: "45 min ago", desc: "Origin unclear. Cross-referencing with shipping data. Treat as unverified until confirmed.", sources: 2, up: false },
    { tag: "REGULATORY", score: 97, title: "SEBI tightens F&O position limits for retail participants", time: "1 hr ago", desc: "New circular effective Q2. May reduce short-term volatility in derivative-heavy portfolios.", sources: 8, up: null },
    { tag: "M&A", score: 89, title: "HDFC Life in advanced talks to acquire mid-size insurance tech firm", time: "2 hrs ago", desc: "Deal valued at approximately ₹1,200Cr. Bloomberg and ET confirm advanced stage negotiations.", sources: 5, up: true },
  ];
  const filtered = filter === "All" ? news : news.filter((n) => n.tag.includes(filter.toUpperCase()));

  return (
    <div className="main-scroll fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <div className="sora" style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: 4 }}>Market Intelligence</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="live-dot" />
            <span style={{ fontSize: "0.82rem", color: T.textSoft }}>AI scanning 142 sources · Last updated 2 min ago</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["All", "Macro", "IT", "Energy", "M&A"].map((f) => (
            <button key={f} className={`filter-tab${filter === f ? " active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>
      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 22 }}>
        {[["Signals Today", "843", T.teal], ["Verified", "612", T.green], ["Unverified", "189", T.amber], ["Suspicious", "42", T.red]].map(([l, v, c]) => (
          <div key={l} className="card" style={{ padding: "16px 18px" }}>
            <div style={{ fontSize: "0.67rem", color: T.textSoft, letterSpacing: "0.04em", textTransform: "uppercase", fontWeight: 600, marginBottom: 6 }}>{l}</div>
            <div className="mono" style={{ fontSize: "1.6rem", fontWeight: 700, color: c }}>{v}</div>
          </div>
        ))}
      </div>
      {/* News */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {filtered.map((n, i) => (
          <div key={i} className="card" style={{ padding: 18, cursor: "pointer" }}>
            <div style={{ display: "flex", gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span className="chip chip-navy">{n.tag}</span>
                  <span style={{ fontSize: "0.73rem", color: T.textSoft }}>{n.time}</span>
                  {n.up !== null && (
                    <span style={{ fontSize: "0.73rem", color: n.up ? T.teal : T.red, display: "flex", alignItems: "center", gap: 3 }}>
                      {n.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {n.up ? "Bullish signal" : "Bearish risk"}
                    </span>
                  )}
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 5, lineHeight: 1.4 }}>{n.title}</div>
                <p style={{ fontSize: "0.82rem", color: T.textSoft, lineHeight: 1.5, marginBottom: 10 }}>{n.desc}</p>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.75rem", color: T.textSoft }}><Eye size={12} />{n.sources} sources</span>
                  <button style={{ border: "none", background: "transparent", color: T.teal, fontWeight: 600, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                    Read Full Analysis <ChevronRight size={12} />
                  </button>
                  <button style={{ border: "none", background: "transparent", color: T.textSoft, fontWeight: 600, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                    <Sparkles size={11} color={T.teal} /> Ask AI
                  </button>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                <div style={{ borderRadius: 8, padding: "5px 10px", background: n.score >= 85 ? T.teal : n.score >= 65 ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.1)", color: n.score >= 85 ? "white" : n.score >= 65 ? T.amber : T.red, fontFamily: "JetBrains Mono", fontWeight: 700, fontSize: "0.82rem" }}>
                  {n.score}
                </div>
                <span style={{ fontSize: "0.67rem", color: T.textSoft }}>credibility</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PORTFOLIO BUILDER ────────────────────────────────────────────────────────
function BuilderPage() {
  const [clientSel, setClientSel] = useState("Vikram Nair");
  const [sliders, setSliders] = useState({ equity: 55, bonds: 15, gold: 10, mf: 20 });
  const total = Object.values(sliders).reduce((a, b) => a + b, 0);

  const assets = [
    { name: "Large Cap Equity", cls: "equity", cur: 30, rec: 28, color: T.teal },
    { name: "Mid Cap Equity", cls: "equity", cur: 18, rec: 22, color: T.blue },
    { name: "Small Cap Equity", cls: "equity", cur: 7, rec: 5, color: T.purple },
    { name: "Corporate Bonds", cls: "bonds", cur: 10, rec: 12, color: T.amber },
    { name: "Govt Securities", cls: "bonds", cur: 5, rec: 8, color: "#F97316" },
    { name: "Gold ETF", cls: "gold", cur: 10, rec: 10, color: "#EAB308" },
    { name: "Flexi Cap MF", cls: "mf", cur: 20, rec: 15, color: T.green },
  ];

  return (
    <div className="main-scroll fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <div className="sora" style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: 4 }}>Portfolio Builder</div>
          <p style={{ color: T.textSoft, fontSize: "0.88rem" }}>Construct, simulate, and rebalance client portfolios</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <select value={clientSel} onChange={(e) => setClientSel(e.target.value)} style={{ border: `1px solid rgba(216,227,240,0.5)`, background: T.white, borderRadius: 8, padding: "8px 14px", fontSize: "0.84rem", cursor: "pointer", color: T.text, outline: "none" }}>
            {["Vikram Nair", "Priya Sharma", "Rajan Mehta", "Ananya Iyer"].map((c) => <option key={c}>{c}</option>)}
          </select>
          <button className="grad-btn" style={{ borderRadius: 8, padding: "9px 18px", fontWeight: 700, fontSize: "0.84rem", display: "flex", alignItems: "center", gap: 7 }}>
            <Wand2 size={13} /> AI Optimize
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>
        {/* Asset table */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div className="sora" style={{ fontWeight: 700, fontSize: "1rem" }}>Asset Allocation — {clientSel}</div>
            <div style={{ display: "flex", gap: 7 }}>
              <button style={{ border: `1px solid rgba(216,227,240,0.5)`, background: T.white, borderRadius: 7, padding: "5px 12px", fontSize: "0.78rem", cursor: "pointer", color: T.textMid }}>Reset</button>
              <button style={{ border: `1px solid ${T.teal}`, background: "transparent", borderRadius: 7, padding: "5px 12px", fontSize: "0.78rem", cursor: "pointer", color: T.teal, fontWeight: 600 }}>Apply Changes</button>
            </div>
          </div>
          {/* Header */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1.5fr 60px", gap: 10, padding: "6px 0 10px", borderBottom: `1px solid rgba(216,227,240,0.3)` }}>
            {["ASSET", "CURRENT", "REC.", "ALLOCATION", ""].map((h) => (
              <span key={h} style={{ fontSize: "0.65rem", color: T.textSoft, fontWeight: 700, letterSpacing: "0.05em" }}>{h}</span>
            ))}
          </div>
          {assets.map((a) => {
            const diff = a.rec - a.cur;
            return (
              <div key={a.name} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1.5fr 60px", gap: 10, padding: "13px 0", borderBottom: `1px solid rgba(216,227,240,0.15)`, alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: a.color, flexShrink: 0 }} />
                  <span style={{ fontSize: "0.86rem", fontWeight: 500 }}>{a.name}</span>
                </div>
                <span className="mono" style={{ fontSize: "0.88rem", fontWeight: 600 }}>{a.cur}%</span>
                <span className="mono" style={{ fontSize: "0.88rem", fontWeight: 700, color: T.teal }}>{a.rec}%</span>
                <div>
                  <div className="progress-bar" style={{ marginBottom: 4 }}>
                    <div style={{ height: "100%", borderRadius: 3, background: a.color, width: `${a.cur}%` }} />
                  </div>
                </div>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: diff > 0 ? T.teal : diff < 0 ? T.red : T.textSoft }}>
                  {diff > 0 ? `+${diff}%` : `${diff}%`}
                </span>
              </div>
            );
          })}
        </div>

        {/* Controls + scenario */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <div className="sora" style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 16 }}>Class Controls</div>
            {Object.entries(sliders).map(([cls, val]) => (
              <div key={cls} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: "0.84rem", fontWeight: 500, textTransform: "capitalize" }}>{cls}</span>
                  <span className="mono" style={{ fontSize: "0.84rem", fontWeight: 700, color: T.teal }}>{val}%</span>
                </div>
                <input type="range" className="range-input" min={0} max={80} value={val}
                  onChange={(e) => setSliders((p) => ({ ...p, [cls]: +e.target.value }))} />
              </div>
            ))}
            <div style={{ background: total !== 100 ? "rgba(239,68,68,0.06)" : "rgba(16,185,129,0.06)", border: `1px solid ${total !== 100 ? T.red : T.green}30`, borderRadius: 8, padding: "8px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 600, color: total !== 100 ? T.red : T.green }}>Total Allocation</span>
              <span className="mono" style={{ fontWeight: 700, color: total !== 100 ? T.red : T.green }}>{total}%</span>
            </div>
          </div>
          {/* Projected metrics */}
          <div className="card" style={{ padding: 20 }}>
            <div className="sora" style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 14 }}>Projected Metrics</div>
            {[["Expected Return", "14.2% p.a.", T.teal], ["Volatility", "18.6%", T.amber], ["Sharpe Ratio", "1.94", T.teal], ["Max Drawdown", "-9.1%", T.red]].map(([l, v, c]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid rgba(216,227,240,0.2)` }}>
                <span style={{ fontSize: "0.84rem", color: T.textMid }}>{l}</span>
                <span className="mono" style={{ fontWeight: 700, fontSize: "0.84rem", color: c }}>{v}</span>
              </div>
            ))}
            <button className="grad-btn" style={{ width: "100%", marginTop: 14, borderRadius: 8, padding: "10px", fontWeight: 700, fontSize: "0.84rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
              <FlaskConical size={13} /> Run Scenario Test
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App({ onUserSwitch }) {
  const [page, setPage] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const u = await getUserProfile();
        setUser(u);
        const p = await getPortfolioByRole("financial_advisor");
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
    dashboard: <DashboardPage onPage={setPage} user={user} portfolio={portfolio} />,
    clients: <ClientsPage />,
    research: <ResearchPage />,
    builder: <BuilderPage portfolio={portfolio} />,
    reports: <ReportsPage />,
    compliance: <CompliancePage />,
    marketintel: <MarketIntelPage />,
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
        <Sidebar page={page} onPage={setPage} user={user} portfolio={portfolio} />
        <div style={{ marginLeft: 220, flex: 1, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
          <TopNav page={page} onPage={setPage} onUserSwitch={onUserSwitch} user={user} />
          <TickerBar />
          <div style={{ flex: 1, overflow: "hidden", background: T.surface }}>
            {pages[page] || pages.dashboard}
          </div>
        </div>
      </div>
    </>
  );
}
