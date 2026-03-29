import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import {
  LayoutDashboard, Sigma, Crosshair, Boxes, FlaskConical, GitBranch, Shield, Bot, Newspaper,
  Search, Bell, Settings, UserCheck, ChevronDown, TrendingUp, TrendingDown, Zap, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Share2, Filter, PieChart, Activity, Info, LogOut
} from "lucide-react";
import { sendChatMessage, getUserProfile, getPortfolioByRole } from "../../services/chatApi";

const C = {
  bg: "#F4F7FB",
  surface: "#FFFFFF",
  panel: "#F4F7FB",
  teal: "#00BFA5",
  tealDark: "#006B5C",
  text: "#0B1C3F",
  soft: "#718096",
  red: "#EF4444",
  amber: "#F59E0B",
  border: "rgba(216,227,240,0.4)",
  shadow: "0 2px 12px rgba(11,28,63,0.08)",
  grad: "linear-gradient(135deg, #00BFA5, #0B1C3F)",
  navy: "#0B1C3F",
  white: "#FFFFFF",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;600;700&display=swap');
  * { box-sizing: border-box; }
  .sora { font-family: 'Sora', sans-serif; }
  .mono { font-family: 'JetBrains Mono', monospace; }
  .inter { font-family: 'Inter', sans-serif; }
  
  @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  .ticker-move { display: flex; animation: marquee 30s linear infinite; width: max-content; }
  .ticker-move:hover { animation-play-state: paused; }

  @keyframes typing { 0%,80%,100%{opacity:0.3} 40%{opacity:1} }
  .typing-dot { display:inline-block; width:6px; height:6px; border-radius:50%; background:${C.teal}; animation:typing 1.2s infinite; margin:0 2px; }
  .typing-dot:nth-child(2){animation-delay:0.2s;}
  .typing-dot:nth-child(3){animation-delay:0.4s;}

  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  
  .card-hover:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(11,28,63,0.12); }
  .btn-hover:active { transform: scale(0.97); }

  /* ── AI Markdown prose styles ── */
  .ai-markdown p { margin: 0 0 0.6em 0; }
  .ai-markdown p:last-child { margin-bottom: 0; }
  .ai-markdown ul, .ai-markdown ol { padding-left: 1.4em; margin: 0 0 0.7em 0; }
  .ai-markdown li { margin-bottom: 0.25em; line-height: 1.65; }
  .ai-markdown h2 { font-size: 0.95rem; font-weight: 700; margin: 0.9em 0 0.4em; color: ${C.navy}; }
  .ai-markdown h3 { font-size: 0.88rem; font-weight: 700; margin: 0.7em 0 0.3em; color: ${C.navy}; }
  .ai-markdown strong { font-weight: 700; color: ${C.navy}; }
  .ai-markdown code { background: rgba(235,241,250,1); border-radius: 4px; padding: 1px 5px; font-family: 'JetBrains Mono', monospace; font-size: 0.83em; color: ${C.teal}; }
  .ai-markdown blockquote { border-left: 3px solid ${C.amber}; margin: 0.6em 0; padding: 6px 12px; background: rgba(245,158,11,0.05); color: ${C.soft}; border-radius: 0 6px 6px 0; }
  .ai-markdown hr { border: none; border-top: 1px solid rgba(216,227,240,0.5); margin: 10px 0; }
  /* ── Sources accordion ── */
  .sources-block p { margin: 0 0 0.35em 0; }
  .sources-block code { font-size: 0.8em; }
  details[open] .sources-arrow { transform: rotate(90deg); }
  .sources-arrow { transition: transform 0.2s ease; display: inline-flex; }
`;

const nav = [
  { id: "pm-dashboard", label: "Command Center", icon: LayoutDashboard },
  { id: "pm-risk", label: "Risk Engine", icon: Sigma },
  { id: "pm-optimizer", label: "Optimization", icon: Crosshair },
  { id: "pm-funds", label: "Fund Universe", icon: Boxes },
  { id: "pm-stress", label: "Stress Testing", icon: FlaskConical },
  { id: "pm-attribution", label: "Attribution", icon: GitBranch },
  { id: "pm-compliance", label: "Compliance", icon: Shield },
  { id: "pm-research", label: "AI Research", icon: Bot },
  { id: "pm-marketintel", label: "Market Intel", icon: Newspaper },
];

const tickers = [
  { s: "NIFTY 50", p: "22,096.75", ch: "+0.42%", up: true },
  { s: "SENSEX", p: "73,158.24", ch: "+0.38%", up: true },
  { s: "RELIANCE", p: "2,984.40", ch: "+1.2%", up: true },
  { s: "TCS", p: "4,120.15", ch: "+0.8%", up: true },
  { s: "HDFC BANK", p: "1,422.30", ch: "-0.4%", up: false },
  { s: "INFOSYS", p: "1,682.00", ch: "+2.1%", up: true },
  { s: "ADANI ENT", p: "3,145.00", ch: "-1.8%", up: false },
];

function TickerBar() {
  return (
    <div style={{ background: C.navy, height: 32, display: "flex", alignItems: "center", overflow: "hidden" }}>
      <div className="ticker-move">
        {[...tickers, ...tickers].map((t, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 24px", whiteSpace: "nowrap" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: t.up ? C.teal : C.red }} />
            <span className="mono" style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.65rem", fontWeight: 700 }}>{t.s}</span>
            <span className="mono" style={{ color: "white", fontSize: "0.65rem" }}>{t.p}</span>
            <span className="mono" style={{ color: t.up ? C.teal : C.red, fontSize: "0.65rem" }}>{t.ch}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, up, border = true }) {
  return (
    <div className="card-hover" style={{
      background: C.white, padding: 16, borderRadius: 12, border: border ? `1px solid ${C.border}` : "none",
      borderLeft: border ? `4px solid ${up === false ? C.red : C.teal}` : "none",
      boxShadow: C.shadow, transition: "all 0.3s ease"
    }}>
      <div style={{ fontSize: "0.65rem", color: C.soft, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>{label}</div>
      <div className="mono" style={{ fontSize: "1.4rem", fontWeight: 700, color: C.text }}>{value}</div>
      {sub && (
        <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8, fontSize: "0.7rem", color: up === false ? C.red : C.teal }}>
          {up === true && <TrendingUp size={12} />}
          {up === false && <TrendingDown size={12} />}
          <span style={{ fontWeight: 600 }}>{sub}</span>
        </div>
      )}
    </div>
  );
}

// ─── Tab Components ─────────────────────────────────────────────────────────

function CommandCenter() {
  const kpis = [
    { label: "VaR (95%)", value: "₹1.24L", sub: "-4.2% (Low Risk)", up: true },
    { label: "Sharpe Ratio", value: "2.41", sub: "Superior Alpha", up: true },
    { label: "Volatility (σ)", value: "14.2%", sub: "Sector Baseline", up: null },
    { label: "Max Drawdown", value: "8.4%", sub: "Within Limits", up: true },
    { label: "Alpha (YTD)", value: "+4.8%", sub: "vs Nifty 50", up: true },
    { label: "AI Health", value: "88/100", sub: "Balanced Growth", up: true },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h2 className="sora" style={{ fontSize: "1.5rem", fontWeight: 800, color: C.text }}>Good morning, Arjun 👋</h2>
        <p style={{ color: C.soft, fontSize: "0.85rem", marginTop: 4 }}>Portfolio: <span className="mono" style={{ fontWeight: 700, color: C.teal }}>₹482Cr (+1.2%)</span></p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, marginBottom: 32 }}>
        {kpis.map((k, i) => <StatCard key={i} {...k} />)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Chart Placeholder Style Bar Chart */}
          <div style={{ background: C.white, borderRadius: 16, border: `1px solid ${C.border}`, padding: 24, boxShadow: C.shadow }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <h3 className="sora" style={{ fontWeight: 700, fontSize: "1rem" }}>Portfolio Equity Curve</h3>
                <div style={{ display: "flex", gap: 6 }}>
                  <span style={{ background: "rgba(0,191,165,0.1)", color: C.teal, fontSize: "0.6rem", fontWeight: 800, padding: "2px 6px", borderRadius: 4 }}>LIVE</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 4, background: C.panel, padding: 4, borderRadius: 8 }}>
                {["Price", "Volume", "MACD"].map((t, i) => (
                  <button key={t} style={{ border: "none", background: i === 0 ? "white" : "transparent", padding: "4px 12px", borderRadius: 6, fontSize: "0.7rem", fontWeight: 700, cursor: "pointer", color: i === 0 ? C.teal : C.soft, boxShadow: i === 0 ? "0 2px 4px rgba(0,0,0,0.05)" : "none" }}>{t}</button>
                ))}
              </div>
            </div>
            <div style={{ height: 300, display: "flex", alignItems: "flex-end", gap: 8, padding: "0 10px", position: "relative" }}>
              {[40, 45, 42, 55, 65, 62, 80, 85, 82, 95].map((h, i) => (
                <div key={i} style={{ flex: 1, background: `rgba(0, 191, 165, ${0.2 + (i * 0.06)})`, height: `${h}%`, borderRadius: "4px 4px 0 0", transition: "height 1s ease", position: "relative" }}>
                  {i === 6 && <div style={{ position: "absolute", top: -30, left: "50%", transform: "translateX(-50%)", background: C.navy, color: "white", padding: "2px 6px", borderRadius: 4, fontSize: "0.6rem" }}>₹42.8L</div>}
                </div>
              ))}
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", pointerEvents: "none", paddingBottom: 1 }}>
                {[1, 2, 3, 4].map(i => <div key={i} style={{ width: "100%", borderTop: "1px dashed rgba(113,128,150,0.1)" }} />)}
              </div>
            </div>
            <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", borderTop: `1px solid ${C.border}`, pt: 16 }}>
              <div style={{ display: "flex", gap: 24, padding: "16px 0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ width: 10, height: 10, borderRadius: "50%", background: C.teal }} /><span style={{ fontSize: "0.75rem", color: C.soft }}>Portfolio Net</span></div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ width: 10, height: 10, borderRadius: "50%", background: "#CBD5E0" }} /><span style={{ fontSize: "0.75rem", color: C.soft }}>Benchmark (Nifty)</span></div>
              </div>
              <button style={{ border: "none", background: "none", color: C.teal, fontSize: "0.75rem", fontWeight: 700, cursor: "pointer" }}>Download Detailed CSV Report</button>
            </div>
          </div>

          <div style={{ background: C.white, borderRadius: 16, border: `1px solid ${C.border}`, padding: 24, boxShadow: C.shadow }}>
            <h3 className="sora" style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 20 }}>Sector Allocation & Performance</h3>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 12, height: 240 }}>
              <div style={{ gridRow: "span 2", background: C.tealDark, borderRadius: 12, padding: 16, color: "white", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <span style={{ fontSize: "0.7rem", fontWeight: 800, opacity: 0.8 }}>Banking & Finance</span>
                <span className="mono" style={{ fontSize: "1.8rem", fontWeight: 700 }}>32.4%</span>
              </div>
              <div style={{ background: C.teal, borderRadius: 12, padding: 12, color: "white", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <span style={{ fontSize: "0.6rem", fontWeight: 800, opacity: 0.8 }}>IT Services</span>
                <span className="mono" style={{ fontSize: "1.2rem", fontWeight: 700 }}>18.2%</span>
              </div>
              <div style={{ background: "#46BBAC", borderRadius: 12, padding: 12, color: "white", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <span style={{ fontSize: "0.6rem", fontWeight: 800, opacity: 0.8 }}>Energy</span>
                <span className="mono" style={{ fontSize: "1.2rem", fontWeight: 700 }}>14.1%</span>
              </div>
              <div style={{ background: "#85F6E5", borderRadius: 12, padding: 12, color: C.tealDark, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <span style={{ fontSize: "0.6rem", fontWeight: 800, opacity: 0.8 }}>Consumer</span>
                <span className="mono" style={{ fontSize: "1.2rem", fontWeight: 700 }}>10.5%</span>
              </div>
              <div style={{ background: "#E2E8F0", borderRadius: 12, padding: 12, border: `1px solid ${C.border}`, color: C.soft, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <span style={{ fontSize: "0.6rem", fontWeight: 800, opacity: 0.8 }}>Others</span>
                <span className="mono" style={{ fontSize: "1.2rem", fontWeight: 700 }}>24.8%</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ background: C.white, borderRadius: 16, border: `1px solid ${C.border}`, padding: 24, boxShadow: C.shadow }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
              <Zap size={20} color={C.teal} />
              <h3 className="sora" style={{ fontWeight: 700, fontSize: "1rem" }}>AI Optimizer</h3>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {[
                { label: "Risk Tolerance", val: "Moderate (6/10)", pct: 60 },
                { label: "Return Objective", val: "Target 18% p.a.", pct: 75 },
                { label: "AI Confidence Filter", val: "High (>85%)", pct: 90 },
              ].map(s => (
                <div key={s.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: "0.65rem", fontWeight: 800, color: C.soft, textTransform: "uppercase" }}>{s.label}</span>
                    <span className="mono" style={{ fontSize: "0.7rem", fontWeight: 700, color: C.teal }}>{s.val}</span>
                  </div>
                  <div style={{ height: 6, background: C.panel, borderRadius: 3, position: "relative" }}>
                    <div style={{ height: "100%", width: `${s.pct}%`, background: C.teal, borderRadius: 3 }} />
                  </div>
                </div>
              ))}
              <button className="btn-hover" style={{ width: "100%", padding: "12px", background: C.grad, color: "white", border: "none", borderRadius: 10, fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10 }}>
                <Bot size={16} /> Generate Rebalance Order
              </button>
              <div style={{ background: "rgba(245, 158, 11, 0.05)", borderLeft: `4px solid ${C.amber}`, padding: 12, borderRadius: 4, display: "flex", gap: 12 }}>
                <AlertTriangle size={18} color={C.amber} />
                <div>
                  <div style={{ fontSize: "0.75rem", fontWeight: 700, color: C.text }}>Drift Detected</div>
                  <div style={{ fontSize: "0.65rem", color: C.soft, marginTop: 2 }}>IT sector weight has exceeded the mandate by 4.2%. AI suggests partial profit booking.</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ background: C.white, borderRadius: 16, border: `1px solid ${C.border}`, padding: 24, boxShadow: C.shadow }}>
            <h3 className="sora" style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 20 }}>Market Intel</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { h: "RBI Policy Outlook", b: "Stance expected to remain Neutral.", ic: <Shield size={16} />, c: "#EBF1FA", t: "#4A5568" },
                { h: "Yield Curve Inversion", b: "Short-term yields rising; high volatility predicted.", ic: <Activity size={16} />, c: "#F3E8FF", t: "#8B5CF6" },
                { h: "FII Flows Positive", b: "Fresh inflows of ₹3,400Cr today.", ic: <TrendingUp size={16} />, c: "#D1FAE5", t: "#059669" },
              ].map((n, i) => (
                <div key={i} style={{ display: "flex", gap: 12, cursor: "pointer" }} className="btn-hover">
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: n.c, color: n.t, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n.ic}</div>
                  <div>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, color: C.text }}>{n.h}</div>
                    <div style={{ fontSize: "0.65rem", color: C.soft, marginTop: 2 }}>{n.b}</div>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 12, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
                  <div className="typing-dot" style={{ width: 4, height: 4 }} />
                  <span style={{ fontSize: "0.6rem", fontWeight: 800, color: C.soft, textTransform: "uppercase" }}>AI Thinking...</span>
                </div>
                <div style={{ background: C.panel, padding: 12, borderRadius: 12, fontStyle: "italic", fontSize: "0.7rem", color: C.text, lineHeight: 1.5 }}>
                  "Based on current macro-trends, your portfolio is well-positioned for the upcoming earnings season. Keep a stop-loss at 2,850 on Reliance."
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Optimization() {
  return (
    <div style={{ padding: 24 }}>
      <h2 className="sora" style={{ fontWeight: 800, marginBottom: 24 }}>Portfolio Optimizer</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 32 }}>
        <div style={{ background: "white", padding: 24, borderRadius: 16, border: `1px solid ${C.border}`, boxShadow: C.shadow }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
            <Zap size={20} color={C.teal} /> <span className="sora" style={{ fontWeight: 700 }}>Optimization Parametric Shell</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
            {[
              { l: "Risk Tolerance", v: "Moderate-High", sub: "AGGRESSIVE", pct: 85 },
              { l: "Target Return", v: "14.5% p.a.", sub: "GROWTH", pct: 72 },
              { l: "Max Drawdown Limit", v: "12%", sub: "CAPITAL PROTECTION", pct: 40 },
            ].map(s => (
              <div key={s.l}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontSize: "0.7rem", fontWeight: 800, color: C.soft }}>{s.l}</span>
                  <span className="mono" style={{ fontSize: "0.8rem", fontWeight: 700, color: C.teal }}>{s.v}</span>
                </div>
                <div style={{ height: 6, background: C.panel, borderRadius: 3, position: "relative" }}>
                  <div style={{ height: "100%", width: `${s.pct}%`, background: C.teal, borderRadius: 3 }} />
                  <div style={{ position: "absolute", top: "50%", left: `${s.pct}%`, width: 14, height: 14, background: "white", border: `3px solid ${C.teal}`, borderRadius: "50%", transform: "translate(-50%, -50%)", cursor: "pointer", boxShadow: C.shadow }} />
                </div>
              </div>
            ))}
            <button className="btn-hover" style={{ marginTop: 10, padding: 16, background: C.grad, color: "white", border: "none", borderRadius: 12, fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
              <Zap size={18} fill="white" /> Run Mean-Variance Optimizer
            </button>
          </div>
        </div>
        <div style={{ background: "white", padding: 24, borderRadius: 16, border: `1px solid ${C.border}`, boxShadow: C.shadow, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ position: "relative", width: 220, height: 220, marginBottom: 32 }}>
            <svg viewBox="0 0 36 36" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
              <circle cx="18" cy="18" r="16" fill="none" stroke="#E2E8F0" strokeWidth="3" />
              <circle cx="18" cy="18" r="16" fill="none" stroke={C.teal} strokeWidth="3" strokeDasharray="75 100" />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: "0.7rem", fontWeight: 800, color: C.soft }}>SHARPE</div>
              <div className="mono" style={{ fontSize: "2.2rem", fontWeight: 800, color: C.text }}>2.14</div>
            </div>
          </div>
          <div style={{ width: "100%", borderTop: `1px solid ${C.border}`, pt: 16 }}>
            <div style={{ fontSize: "0.7rem", fontWeight: 800, color: C.soft, mb: 12 }}>REBALANCING STRATEGY</div>
            {["Large Cap / 38% (-4%)", "Mid Cap / 22% (+4%)", "Gold ETF / 10% (+5%)"].map((s, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", mb: 8, fontSize: "0.8rem", fontWeight: 600 }}>
                <span>{s.split(' / ')[0]}</span>
                <span style={{ color: s.includes('+') ? C.teal : C.red }}>{s.split(' / ')[1]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FundUniverse() {
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", mb: 24, alignItems: "center" }}>
        <h2 className="sora" style={{ fontWeight: 800 }}>Fund Universe</h2>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ background: "white", border: `1px solid ${C.border}`, padding: "8px 16px", borderRadius: 8, fontSize: "0.8rem", color: C.soft, display: "flex", alignItems: "center", gap: 8 }}><Filter size={14} /> FILTERS</div>
          <div style={{ background: C.grad, color: "white", padding: "8px 16px", borderRadius: 8, fontSize: "0.8rem", fontWeight: 700 }}>1,240 FUNDS TRACKED</div>
        </div>
      </div>
      <div style={{ background: "white", border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden", boxShadow: C.shadow }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: C.panel, borderBottom: `1px solid ${C.border}` }}>
              {["Fund Name", "Category", "AUM", "1Y Return", "Sharpe", "Alpha"].map(h => <th key={h} style={{ textAlign: "left", padding: "16px 20px", fontSize: "0.7rem", color: C.soft }}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {[
              ["HDFC Flexi Cap", "Large Cap", "₹42,300Cr", "18.2%", "2.41", "+4.8%"],
              ["Axis Midcap", "Mid Cap", "₹21,000Cr", "22.1%", "2.08", "+6.1%"],
              ["Quant Small Cap", "Small Cap", "₹5,400Cr", "34.5%", "1.92", "+12.4%"],
              ["ICICI Prudential", "Debt", "₹12,400Cr", "7.1%", "1.45", "+0.2%"],
            ].map((f, i) => (
              <tr key={i} className="btn-hover" style={{ borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}>
                {f.map((c, ci) => <td key={ci} style={{ padding: "16px 20px", fontSize: "0.85rem", color: ci === 0 ? C.text : C.soft, fontWeight: ci === 0 ? 700 : 400 }}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StressTesting() {
  const scenarios = [
    { n: "2008 Financial Crisis", i: "-34.2%", r: true },
    { n: "COVID-19 March 2020", i: "-28.7%", r: true },
    { n: "RBI Rate Hike 100bps", i: "-4.2%", r: true },
    { n: "USD/INR Depr 10%", i: "-2.8%", r: true },
    { n: "Oil Price Spike +40%", i: "-6.3%", r: true },
    { n: "Global Recession (mild)", i: "-18.4%", r: true },
  ];
  return (
    <div style={{ padding: 24 }}>
      <h2 className="sora" style={{ fontWeight: 800, marginBottom: 24 }}>Scenario Lab — Stress Testing</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
        {scenarios.map(s => (
          <div key={s.n} className="card-hover" style={{ background: "white", padding: 20, borderRadius: 16, border: `1px solid ${C.border}`, boxShadow: C.shadow, borderLeft: `4px solid ${C.red}` }}>
            <div style={{ fontSize: "0.85rem", fontWeight: 700, mb: 12 }}>{s.n}</div>
            <div className="mono" style={{ fontSize: "1.4rem", fontWeight: 800, color: C.red }}>{s.i}</div>
            <div style={{ mt: 12, display: "flex", justifyContent: "flex-end" }}><button style={{ background: C.panel, border: "none", padding: "4px 12px", borderRadius: 6, fontSize: "0.7rem", fontWeight: 700, cursor: "pointer" }}>Run Sim</button></div>
          </div>
        ))}
      </div>
      <div style={{ background: C.white, p: 24, borderRadius: 16, border: `1px solid ${C.border}`, borderStyle: "dashed", display: "flex", alignItems: "center", justifyContent: "center", flexDir: "column", gap: 12, minHeight: 180 }}>
        <FlaskConical size={32} color={C.soft} />
        <div style={{ fontWeight: 700 }}>Custom Simulation Engine</div>
        <button style={{ background: C.grad, color: "white", border: "none", p: "8px 24px", borderRadius: 8, fontWeight: 700 }}>Initialize Lab</button>
      </div>
    </div>
  );
}

function Attribution() {
  return (
    <div style={{ padding: 24 }}>
      <h2 className="sora" style={{ fontWeight: 800, marginBottom: 24 }}>Performance Attribution</h2>
      <div style={{ background: "white", padding: 24, borderRadius: 16, border: `1px solid ${C.border}`, boxShadow: C.shadow, marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 20 }}>
          <div style={{ fontSize: "0.9rem", fontWeight: 700 }}>Alpha Source Breakdown (YTD)</div>
          <div className="mono" style={{ fontSize: "1.2rem", fontWeight: 800, color: C.teal }}>+4.8% Total Alpha</div>
        </div>
        <div style={{ display: "flex", height: 12, borderRadius: 6, overflow: "hidden", mb: 24 }}>
          <div style={{ width: "45%", background: C.teal }} />
          <div style={{ width: "65%", background: C.navy }} />
          <div style={{ width: "10%", background: C.red }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {[
            { l: "Security Selection", v: "+3.4%", d: "Value add from stock picking", c: C.teal },
            { l: "Asset Allocation", v: "+2.1%", d: "Market timing & sector beta", c: C.navy },
            { l: "Interaction Effect", v: "-0.7%", d: "Residual cross-factor", c: C.red },
          ].map(i => (
            <div key={i.l} style={{ border: `1px solid ${C.border}`, p: 12, borderRadius: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, mb: 4 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: i.c }} />
                <span style={{ fontSize: "0.7rem", fontWeight: 800, color: C.soft }}>{i.l}</span>
              </div>
              <div className="mono" style={{ fontWeight: 700, color: i.c }}>{i.v}</div>
              <div style={{ fontSize: "0.6rem", color: C.soft, mt: 4 }}>{i.d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Compliance() {
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", mb: 24 }}>
        <h2 className="sora" style={{ fontWeight: 800 }}>Compliance Monitor</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(0,191,165,0.1)", color: C.teal, padding: "6px 14px", borderRadius: 8, fontWeight: 700, fontSize: "0.8rem" }}>
          <Shield size={16} /> ● STATUS: COMPLIANT
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 24 }}>
        <div style={{ background: "white", p: 24, borderRadius: 16, border: `1px solid ${C.border}`, display: "flex", flexDir: "column", alignItems: "center" }}>
          <div style={{ position: "relative", width: 140, height: 140, mb: 20 }}>
            <svg viewBox="0 0 36 36" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
              <circle cx="18" cy="18" r="16" fill="none" stroke="#E2E8F0" strokeWidth="4" />
              <circle cx="18" cy="18" r="16" fill="none" stroke={C.teal} strokeWidth="4" strokeDasharray="94 100" />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }} className="mono">
              <span style={{ fontSize: "1.5rem", fontWeight: 800 }}>94</span>
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontWeight: 700 }}>SEBI Regulatory Score</div>
            <div style={{ fontSize: "0.7rem", color: C.soft, mt: 4 }}>PMS Regulations 2020 Update</div>
          </div>
          <div style={{ mt: 24, width: "100%", pt: 16, borderTop: `1px solid ${C.border}` }}>
            <div style={{ fontSize: "0.65rem", fontWeight: 800, color: C.soft, mb: 10 }}>DEADLINES</div>
            <div style={{ display: "flex", justifyContent: "space-between", mb: 8, fontSize: "0.75rem" }}><span>Monthly Report</span> <span style={{ color: C.red, fontWeight: 700 }}>2 Days</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem" }}><span>Quarterly Filing</span> <span style={{ color: C.soft }}>17 Days</span></div>
          </div>
        </div>
        <div style={{ background: "white", borderRadius: 16, border: `1px solid ${C.border}`, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tr style={{ background: C.panel, borderBottom: `1px solid ${C.border}` }}>
              {["Rule", "Status", "Last Audit"].map(h => <th key={h} style={{ textAlign: "left", padding: 16, fontSize: "0.7rem", color: C.soft }}>{h}</th>)}
            </tr>
            {[
              ["Min Ticket Size ₹50L", "✔ PASS", "28 Mar"],
              ["Monthly Reports Notified", "✔ PASS", "28 Mar"],
              ["Conflict of Interest Disclosure", "⚠ REVIEW", "Pending"],
              ["F&O Exposure Limits", "✔ PASS", "28 Mar"],
            ].map((r, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={{ padding: 16, fontSize: "0.8rem", fontWeight: 600 }}>{r[0]}</td>
                <td style={{ padding: 16, fontSize: "0.75rem", color: r[1].includes("PASS") ? C.teal : C.amber, fontWeight: 700 }}>{r[1]}</td>
                <td style={{ padding: 16, fontSize: "0.75rem", color: C.soft }}>{r[2]}</td>
              </tr>
            ))}
          </table>
          <div style={{ p: 16, borderTop: `1px solid ${C.border}`, textAlign: "center" }}>
            <button style={{ background: "none", border: "none", color: C.teal, fontWeight: 700, fontSize: "0.8rem", cursor: "pointer" }}>View Full Compliance Log →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RiskEngine() {
  const riskStats = [
    { l: "VaR (95%)", v: "₹1.24L" },
    { l: "CVaR (Expected Shortfall)", v: "₹1.87L" },
    { l: "Portfolio Beta", v: "0.84" },
    { l: "Tracking Error", v: "3.2%" },
    { l: "Info Ratio", v: "1.46" },
  ];
  return (
    <div style={{ padding: 24 }}>
      <h2 className="sora" style={{ fontWeight: 800, marginBottom: 24 }}>Risk Engine</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16, marginBottom: 32 }}>
        {riskStats.map(s => <div key={s.l} style={{ background: "white", padding: 16, borderRadius: 12, border: `1px solid ${C.border}`, boxShadow: C.shadow }}>
          <div style={{ fontSize: "0.62rem", color: C.soft, fontWeight: 800 }}>{s.l}</div>
          <div className="mono" style={{ fontSize: "1.1rem", fontWeight: 700, marginTop: 4 }}>{s.v}</div>
        </div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div style={{ background: "white", padding: 24, borderRadius: 16, border: `1px solid ${C.border}` }}>
          <h3 className="sora" style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: 16 }}>VaR Contribution</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                {["Asset", "Weight", "VaR Contrib", "Beta"].map(h => <th key={h} style={{ textAlign: "left", padding: 12, fontSize: "0.7rem", color: C.soft }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {[
                ["RELIANCE", "18.3%", "₹22,400", "0.92"],
                ["TCS", "12.1%", "₹18,100", "1.18"],
                ["HDFCBANK", "22.4%", "₹28,700", "0.76"],
              ].map(r => (
                <tr key={r[0]} style={{ borderBottom: `1px solid ${C.border}` }}>
                  {r.map((c, i) => <td key={i} style={{ padding: 12, fontSize: "0.8rem", color: i === 0 ? C.text : C.soft, fontWeight: i === 0 ? 700 : 400 }}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ background: "white", padding: 24, borderRadius: 16, border: `1px solid ${C.border}` }}>
          <h3 className="sora" style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: 16 }}>Correlation Matrix</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4 }}>
            {Array.from({ length: 25 }).map((_, i) => {
              const val = (Math.random() * 2 - 1).toFixed(2);
              const color = val > 0 ? `rgba(0, 191, 165, ${val})` : `rgba(239, 68, 68, ${Math.abs(val)})`;
              return <div key={i} style={{ background: color, height: 40, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.6rem", color: Math.abs(val) > 0.5 ? "white" : C.text }}>{val}</div>
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function AIResearchPage() {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    { role: "ai", content: "Hello! I'm FinSight AI in Portfolio Manager mode. I can run quantitative analysis, check SEBI compliance, or optimize your portfolio. What would you like to work on?" }
  ]);
  const scrollRef = useRef(null);

  useEffect(() => { scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = { role: "user", content: input.trim() };
    setMessages((p) => [...p, userMsg]);
    setInput("");
    setIsLoading(true);
    setMessages((p) => [...p, { role: "ai", content: "...", isTyping: true }]);

    try {
      const data = await sendChatMessage(userMsg.content, "portfolio_manager", messages);
      setMessages((p) => [
        ...p.filter((m) => !m.isTyping),
        { role: "ai", content: data.reply, citations: data.tool_trace?.map((t) => t.tool).filter(Boolean) ?? [] },
      ]);
    } catch (err) {
      setMessages((p) => [
        ...p.filter((m) => !m.isTyping),
        { role: "ai", content: "I encountered a connection error. My quant tools suggest check your network or try again soon." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", height: "calc(100vh - 80px)" }}>
      <div style={{ display: "flex", flexDirection: "column", background: "white", borderRight: `1px solid ${C.border}` }}>
        <div ref={scrollRef} className="no-scrollbar" style={{ flex: 1, overflow: "auto", padding: 24, display: "flex", flexDirection: "column", gap: 24 }}>
          {messages.map((m, i) => {
            // ── Typing indicator ──
            if (m.isTyping) return (
              <div key={i} style={{ display: "flex", gap: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.grad, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Bot size={16} color="white" /></div>
                <div style={{ padding: "12px 16px", borderRadius: "4px 16px 16px 16px", background: C.panel, boxShadow: C.shadow }}>
                  <div style={{ display: "flex", gap: 4 }}><span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" /></div>
                </div>
              </div>
            );
            // ── User message ──
            if (m.role === "user") return (
              <div key={i} style={{ display: "flex", justifyContent: "flex-end" }}>
                <div style={{ maxWidth: "70%", padding: "12px 16px", borderRadius: "16px 4px 16px 16px", background: C.navy, color: "white", fontSize: "0.85rem", lineHeight: 1.6 }}>
                  {m.content}
                </div>
              </div>
            );
            // ── Layer 2: Split response at Sources & Compliance delimiter ──
            const SOURCES_DELIMITER = /---\s*\*\*Sources[^*]*\*\*|Sources\s*&\s*Compliance\s*:/i;
            let mainContent = m.content || "";
            let sourcesContent = null;
            const delimMatch = mainContent.search(SOURCES_DELIMITER);
            if (delimMatch !== -1) {
              sourcesContent = mainContent.slice(delimMatch).trim();
              mainContent = mainContent.slice(0, delimMatch).trim();
            }
            // ── AI message with markdown + accordion ──
            return (
              <div key={i} style={{ display: "flex", gap: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.grad, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Bot size={16} color="white" /></div>
                <div style={{ maxWidth: "75%", padding: "12px 16px", borderRadius: "4px 16px 16px 16px", background: C.panel, boxShadow: C.shadow }}>
                  {/* ── Main structured answer ── */}
                  <div className="ai-markdown" style={{ fontSize: "0.88rem", lineHeight: 1.7, color: C.text }}>
                    <ReactMarkdown>{mainContent}</ReactMarkdown>
                  </div>
                  {/* ── Layer 3: Collapsible Sources & Compliance accordion ── */}
                  {sourcesContent && (
                    <details style={{ marginTop: 14, borderTop: "1px solid rgba(216,227,240,0.5)", paddingTop: 12 }}>
                      <summary style={{
                        cursor: "pointer", fontSize: "0.72rem", fontWeight: 700,
                        letterSpacing: "0.06em", textTransform: "uppercase",
                        color: C.soft, display: "flex", alignItems: "center", gap: 6,
                        listStyle: "none", userSelect: "none"
                      }}>
                        <span style={{
                          display: "inline-flex", alignItems: "center", justifyContent: "center",
                          width: 16, height: 16, borderRadius: "50%", border: `1px solid ${C.soft}`,
                          fontSize: "0.6rem", color: C.soft
                        }} className="sources-arrow">▶</span>
                        Sources &amp; Compliance
                      </summary>
                      <div className="ai-markdown sources-block" style={{
                        marginTop: 10, fontSize: "0.78rem", lineHeight: 1.6,
                        color: C.soft,
                        background: "rgba(0,107,92,0.04)",
                        border: "1px solid rgba(0,107,92,0.1)",
                        borderRadius: 8, padding: "10px 14px"
                      }}>
                        <ReactMarkdown>{sourcesContent}</ReactMarkdown>
                      </div>
                    </details>
                  )}
                  {/* ── Fallback citation chips if no sources block ── */}
                  {!sourcesContent && m.citations?.length > 0 && (
                    <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {m.citations.map(c => <span key={c} style={{ fontSize: "0.6rem", background: "rgba(0,191,165,0.1)", color: C.teal, padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>{c}</span>)}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ padding: 24, borderTop: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", gap: 12, background: C.panel, padding: "8px 16px", borderRadius: 12, border: `1px solid ${C.border}` }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} placeholder="Ask AI about VaR, optimization, or compliance..." style={{ flex: 1, border: "none", background: "transparent", outline: "none", color: C.text }} />
            <button onClick={handleSend} style={{ border: "none", background: C.grad, color: "white", width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><TrendingUp size={16} /></button>
          </div>
        </div>
      </div>
      <div style={{ p: 20, background: C.panel, overflow: "auto" }}>
        <h4 className="sora" style={{ fontSize: "0.8rem", fontWeight: 800, marginBottom: 16 }}>LIVE INTELLIGENCE</h4>
        <div style={{ background: "white", p: 14, borderRadius: 12, boxShadow: C.shadow, mb: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", mb: 10 }}>
            <span style={{ fontSize: "0.65rem", fontWeight: 800, color: C.soft }}>SENTIMENT</span>
            <span className="mono" style={{ fontSize: "0.75rem", fontWeight: 700, color: C.teal }}>78/100</span>
          </div>
          <div style={{ height: 4, background: "#E2E8F0", borderRadius: 2 }}><div style={{ width: "78%", height: "100%", background: C.teal, borderRadius: 2 }} /></div>
        </div>
        <div style={{ fontSize: "0.7rem", fontWeight: 800, color: C.soft, mb: 10, mt: 24 }}>MOVERS</div>
        {tickers.slice(0, 3).map(t => (
          <div key={t.s} style={{ display: "flex", justifyContent: "space-between", mb: 12 }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 700 }}>{t.s}</span>
            <span style={{ fontSize: "0.75rem", color: t.up ? C.teal : C.red }}>{t.ch}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MarketIntel() {
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 className="sora" style={{ fontWeight: 800 }}>Market Intelligence Feed</h2>
        <div style={{ display: "flex", gap: 12 }}>
          {["Articles Ingested: 12,482", "Signals: 843", "Credibility: 92%"].map((s, i) => <div key={i} style={{ fontSize: "0.7rem", fontWeight: 700, background: "white", padding: "6px 12px", borderRadius: 8, border: `1px solid ${C.border}` }}>{s}</div>)}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
        {[
          { color: C.teal, label: "VERIFIED SIGNALS", news: [{ t: "RBI Signals Shift To Neutral", s: "Stance expected to remain compliance-first.", sc: 98 }] },
          { color: C.amber, label: "UNVERIFIED SIGNALS", news: [{ t: "Oil Disruption Reports", s: "Rumors of output cuts in Gulf region.", sc: 62 }] },
          { color: C.red, label: "SUSPICIOUS ACTIVITY", news: [{ t: "Deepfake CEO Video", s: "Manipulated video circulating on X.", sc: 12 }] },
        ].map(col => (
          <div key={col.label}>
            <div style={{ borderBottom: `2px solid ${col.color}`, pb: 8, mb: 16, fontSize: "0.7rem", fontWeight: 800, color: col.color }}>{col.label}</div>
            {col.news.map((n, i) => (
              <div key={i} style={{ background: "white", padding: 16, borderRadius: 12, border: `1px solid ${C.border}`, boxShadow: C.shadow, mb: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", mb: 8 }}>
                  <span style={{ fontSize: "0.6rem", background: "rgba(0,0,0,0.05)", padding: "2px 6px", borderRadius: 4 }}>SCORE: {n.sc}</span>
                  <Share2 size={12} color={C.soft} />
                </div>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, mb: 6 }}>{n.t}</div>
                <div style={{ fontSize: "0.75rem", color: C.soft, lineHeight: 1.4 }}>{n.s}</div>
                <div style={{ mt: 16, display: "flex", justifyContent: "flex-end" }}><button style={{ border: "none", background: "none", color: C.teal, fontSize: "0.7rem", fontWeight: 700 }}>Analyze →</button></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Scaffold ──────────────────────────────────────────────────────────

function TopNav({ onUserSwitch, pageLabel, user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const userName = user?.name || "PM User";
  return (
    <div style={{ background: C.white, height: 60, display: "flex", alignItems: "center", padding: "0 24px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 10 }}>
      <h1 className="sora" style={{ fontSize: "1.1rem", fontWeight: 800, color: C.text, marginRight: 40 }}>{pageLabel}</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: C.panel, borderRadius: 12, padding: "8px 16px", border: `1px solid ${C.border}`, width: 350 }}>
        <Search size={14} color={C.soft} />
        <input placeholder="Search funds, risk, signals..." style={{ border: "none", background: "transparent", outline: "none", color: C.text, width: "100%", fontSize: "0.85rem" }} />
      </div>
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
        <button style={{ border: "none", background: "none", cursor: "pointer", position: "relative" }}><Bell size={20} color={C.soft} /><div style={{ position: "absolute", top: -2, right: -2, width: 8, height: 8, background: C.red, borderRadius: "50%", border: "2px solid white" }} /></button>
        <div style={{ position: "relative" }}>
          <button onClick={() => setMenuOpen(!menuOpen)} style={{ background: "white", border: `1px solid ${C.border}`, borderRadius: 10, padding: "6px 14px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.grad, display: "flex", alignItems: "center", justifyContent: "center" }}><UserCheck size={14} color="white" /></div>
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{userName}</span>
            <ChevronDown size={14} />
          </button>
          {menuOpen && (
            <div style={{ position: "absolute", top: "100%", right: 0, marginTop: 8, width: 200, background: "white", borderRadius: 12, boxShadow: "0 10px 40px rgba(0,0,0,0.1)", border: `1px solid ${C.border}`, overflow: "hidden" }}>
              {["Retail User", "Advisor User", "PM User"].map(u => (
                <button key={u} onClick={() => { onUserSwitch(u.toLowerCase().split(' ')[0]); setMenuOpen(false); }} style={{ width: "100%", padding: "12px 16px", border: "none", background: "none", textAlign: "left", fontSize: "0.85rem", cursor: "pointer", transition: "0.2s" }} onMouseEnter={e => e.target.style.background = C.panel} onMouseLeave={e => e.target.style.background = "none"}>{u}</button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Sidebar({ currentPage, setPage, user, portfolio }) {
  const totalVal = portfolio?.total_value ? `₹${(portfolio.total_value / 10000000).toFixed(1)}Cr` : "₹482Cr";
  const change = portfolio?.daily_pnl_pct ? `(+${portfolio.daily_pnl_pct}%)` : "(+2.8%)";

  return (
    <div style={{ width: 240, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", height: "100vh", position: "fixed", left: 0, top: 0 }}>
      <div style={{ padding: "24px 20px" }}>
        <div className="sora" style={{ fontSize: "1.2rem", fontWeight: 800, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: C.teal }}>Fin</span><span style={{ color: C.text }}>Sight</span>
        </div>
        <div style={{ fontSize: "0.6rem", color: C.soft, fontWeight: 800, marginTop: 4, letterSpacing: "0.1em" }}>PORTFOLIO MANAGER</div>
      </div>
      <div style={{ padding: "0 20px 20px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ fontSize: "0.65rem", color: C.soft, fontWeight: 800, marginBottom: 4 }}>TOTAL AUM</div>
        <div className="mono" style={{ fontSize: "1.1rem", fontWeight: 700, color: C.text }}>{totalVal}</div>
        <div style={{ fontSize: "0.75rem", color: C.teal, fontWeight: 700, marginTop: 2 }}>{change}</div>
      </div>
      <div style={{ flex: 1, padding: "0 12px", overflowY: "auto" }} className="no-scrollbar">
        {nav.map(n => (
          <button key={n.id} onClick={() => setPage(n.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, border: "none", background: currentPage === n.id ? "rgba(0,191,165,0.08)" : "transparent", color: currentPage === n.id ? C.teal : "#4A5568", cursor: "pointer", marginBottom: 4, transition: "0.2s" }}>
            <n.icon size={18} />
            <span style={{ fontSize: "0.85rem", fontWeight: currentPage === n.id ? 700 : 500 }}>{n.label}</span>
          </button>
        ))}
      </div>
      <div style={{ padding: 20, borderTop: `1px solid ${C.border}` }}>
        <button style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, border: "none", background: "transparent", color: C.red, cursor: "pointer" }}>
          <LogOut size={18} /> <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default function PMApp({ onUserSwitch }) {
  const [page, setPage] = useState("pm-dashboard");
  const [user, setUser] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const u = await getUserProfile();
        setUser(u);
        const p = await getPortfolioByRole("portfolio_manager");
        setPortfolio(p);
      } catch (e) {
        console.error("Failed to load PM data", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const renderContent = () => {
    switch (page) {
      case "pm-dashboard": return <CommandCenter user={user} portfolio={portfolio} />;
      case "pm-risk": return <RiskEngine portfolio={portfolio} />;
      case "pm-optimizer": return <Optimization portfolio={portfolio} />;
      case "pm-funds": return <FundUniverse />;
      case "pm-stress": return <StressTesting portfolio={portfolio} />;
      case "pm-attribution": return <Attribution portfolio={portfolio} />;
      case "pm-compliance": return <Compliance />;
      case "pm-research": return <AIResearchPage />;
      case "pm-marketintel": return <MarketIntel />;
      default: return <div style={{ padding: 40, color: C.soft, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, mt: 40 }}>
        <Zap size={48} />
        <div className="sora" style={{ fontWeight: 700 }}>This feature is currently being calibrated in the Quant Lab.</div>
        <div style={{ fontSize: "0.85rem", opacity: 0.6 }}>Our quantitative analysts are refining the model for this module.</div>
      </div>;
    }
  };

  if (loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <Activity size={32} color={C.teal} className="animate-spin" />
        <div style={{ fontWeight: 600, color: C.navy }}>Accessing Quantitative Engine...</div>
      </div>
    </div>
  );

  return (
    <div style={{ background: C.bg, minHeight: "100vh" }}>
      <style>{css}</style>
      <Sidebar currentPage={page} setPage={setPage} user={user} portfolio={portfolio} />
      <div style={{ marginLeft: 240, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <TickerBar />
        <TopNav onUserSwitch={onUserSwitch} pageLabel={nav.find(n => n.id === page)?.label} user={user} />
        <div style={{ flex: 1 }}>{renderContent()}</div>
      </div>
    </div>
  );
}
