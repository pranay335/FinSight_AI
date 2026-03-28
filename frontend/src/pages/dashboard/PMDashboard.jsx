import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Copy, Send } from 'lucide-react'
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine, Legend, BarChart, Bar,
} from 'recharts'
import CommandNav from '../../components/shared/CommandNav.jsx'
import RiskMetrics from '../../components/pm/RiskMetrics.jsx'
import RebalancingEngine from '../../components/pm/RebalancingEngine.jsx'
import MacroSimulator from '../../components/pm/MacroSimulator.jsx'
import CorrelationMatrix from '../../components/pm/CorrelationMatrix.jsx'
import {
  portfolioHoldings, sectorPerformance, assetAllocation, sentimentTimeline, portfolioAlerts,
} from '../../data/mockData.js'
import { useAuthStore } from '../../stores/authStore.js'

const rowContainer = {
  initial: {},
  animate: { transition: { staggerChildren: 0.06 } },
}
const rowItem = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

const donutColors = ['#16A34A', '#15803D', '#22C55E', '#34D399', '#2563EB', '#1D4ED8', '#0EA5E9', '#D97706']

function toSunburstData(holdings) {
  const grouped = holdings.reduce((acc, h) => {
    if (!acc[h.sector]) acc[h.sector] = []
    acc[h.sector].push({ id: h.name, value: Number(h.weight.toFixed(1)) })
    return acc
  }, {})
  return {
    id: 'Portfolio',
    children: Object.entries(grouped).map(([sector, children]) => ({ id: sector, children })),
  }
}

function PortfolioComposition() {
  const sectorData = useMemo(() => {
    const rows = sectorPerformance.slice(0, 8)
    const total = rows.reduce((sum, row) => sum + Math.max(0.5, row['3M']), 0)
    return rows.map((row) => ({
      sector: row.sector,
      weight: Number(((Math.max(0.5, row['3M']) / total) * 100).toFixed(1)),
    }))
  }, [])
  const sunburstData = useMemo(() => toSunburstData(portfolioHoldings), [])

  return (
    <div className="bg-white border border-fs-border rounded-2xl p-6 h-full">
      <h2 className="display-font text-[16px] font-bold text-fs-text">Portfolio Composition</h2>

      <p className="text-[13px] text-fs-muted font-medium mt-2">Sector Allocation</p>
      <div className="w-full flex justify-center mt-1">
        <ResponsiveContainer width={280} height={200}>
          <PieChart>
            <Pie
              data={sectorData}
              dataKey="weight"
              nameKey="sector"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={90}
              isAnimationActive
              animationBegin={200}
              animationDuration={800}
            >
              {sectorData.map((_, i) => <Cell key={i} fill={donutColors[i % donutColors.length]} />)}
            </Pie>
            <RechartsTooltip
              contentStyle={{ background: 'white', border: '1px solid #E2E8F0', borderRadius: 10 }}
              formatter={(v, name) => [`${v}%`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-1">
        {sectorData.map((s, i) => (
          <div key={s.sector} className="flex items-center gap-2 text-[11px] text-fs-text-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: donutColors[i % donutColors.length] }} />
            <span>{s.sector}</span>
            <span className="ml-auto number-font">{s.weight}%</span>
          </div>
        ))}
      </div>

      <p className="text-[13px] text-fs-muted font-medium mt-4">Drill-Down View</p>
      <div className="h-[200px] overflow-auto border border-fs-border rounded-xl p-3 bg-[#FAFCFA]">
        <div className="space-y-2">
          {sunburstData.children.map((sectorNode) => {
            const sectorTotal = sectorNode.children.reduce((sum, c) => sum + c.value, 0)
            return (
              <details key={sectorNode.id} open className="bg-white border border-fs-border rounded-lg p-2">
                <summary className="text-[12px] font-semibold text-fs-text cursor-pointer">
                  {sectorNode.id} <span className="number-font text-fs-muted">({sectorTotal.toFixed(1)}%)</span>
                </summary>
                <div className="mt-2 space-y-1">
                  {sectorNode.children.map((stock) => (
                    <div key={stock.id} className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                      <span className="text-[11px] text-fs-text-2 flex-1">{stock.id}</span>
                      <span className="text-[11px] number-font text-fs-muted">{stock.value.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </details>
            )
          })}
        </div>
      </div>

      <p className="text-[13px] text-fs-muted font-medium mt-4">Asset Class Breakdown</p>
      <div className="mt-2 h-3 rounded-full overflow-hidden flex">
        {assetAllocation.map((item) => (
          <motion.div
            key={item.type}
            initial={{ width: 0 }}
            animate={{ width: `${item.weight}%` }}
            transition={{ duration: 0.5 }}
            style={{ background: item.color }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-4 mt-2">
        {assetAllocation.map((item) => (
          <div key={item.type} className="flex items-center gap-1.5 text-[11px] text-fs-text-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
            <span>{item.type} {item.weight}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ThresholdAlerts() {
  const colorMap = { high: '#DC2626', medium: '#D97706', low: '#2563EB' }
  return (
    <div className="bg-white border border-fs-border rounded-2xl p-6 h-full">
      <h2 className="display-font text-[16px] font-bold text-fs-text">Threshold Alerts</h2>
      <div className="mt-3">
        {portfolioAlerts.slice(0, 5).map((a) => (
          <div key={a.id} className="py-3 border-b border-[#F1F5F9] flex items-start gap-3">
            <span className="w-3 h-3 rounded-full mt-1" style={{ background: colorMap[a.severity] || '#2563EB' }} />
            <p className="text-[13px] text-fs-text-2 leading-[1.5] flex-1">{a.message}</p>
            <span className="text-[11px] text-[#94A3B8] shrink-0">{a.timestamp}</span>
            <button className="text-[11px] text-[#16A34A] shrink-0">Resolve</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function ResearchAssistantPanel() {
  const chips = [
    'Largest single-stock risk?',
    'RBI rate hike impact on debt',
    'Best rebalancing strategy?',
    'Sector correlation risks',
  ]
  const [input, setInput] = useState('')

  return (
    <div className="bg-white border border-fs-border rounded-2xl overflow-hidden h-full">
      <div className="bg-[#F0FDF4] border-b border-[#BBF7D0] px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="display-font text-[15px] font-bold text-fs-text">AI Research Assistant — PM Mode</h2>
          <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">Bloomberg-Grade Analysis</span>
        </div>
      </div>
      <div className="p-5">
        <p className="text-[13px] text-fs-text font-semibold">What is my largest single-stock concentration risk?</p>
        <div className="text-[13px] text-fs-text-2 leading-[1.7] mt-2 space-y-2">
          <p>HDFC Bank is currently your largest single-stock exposure at <b>14.2%</b>, above the recommended 10% risk threshold for concentrated portfolios.</p>
          <p>This concentration contributes disproportionately to your one-day VaR profile, and could amplify downside during financial-sector drawdowns.</p>
          <p>Suggested action: trim exposure by 3–4% and rotate into lower-correlation sectors to improve diversification efficiency.</p>
        </div>
        <p className="text-[11px] text-[#94A3B8] mt-2">Risk disclaimer: This is model-driven analysis, not investment advice.</p>
        <div className="mt-3 flex justify-end gap-2">
          <button className="btn-ghost text-[12px] px-2.5 py-1.5"><Download size={12} className="inline mr-1" />Export to PDF</button>
          <button className="btn-ghost text-[12px] px-2.5 py-1.5"><Copy size={12} className="inline mr-1" />Copy for report</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {chips.map((chip) => <button key={chip} className="text-[11px] px-2.5 py-1 rounded-full border border-fs-border bg-[#F8FAFB] text-fs-text-2">{chip}</button>)}
        </div>
        <div className="mt-4 flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} className="input-field text-[12px]" placeholder="Ask PM-mode assistant..." />
          <button className="btn-primary px-3"><Send size={14} /></button>
        </div>
      </div>
    </div>
  )
}

function SentimentSection() {
  const top5 = ['HDFCBANK', 'INFY', 'RELIANCE', 'TCS', 'ICICIBANK']
  const colorMap = {
    HDFCBANK: '#16A34A',
    INFY: '#2563EB',
    RELIANCE: '#D97706',
    TCS: '#7C3AED',
    ICICIBANK: '#DC2626',
  }
  const labels = { HDFCBANK: 'HDFC Bank', INFY: 'Infosys', RELIANCE: 'Reliance', TCS: 'TCS', ICICIBANK: 'ICICI' }
  const dateLabels = ['22 Mar', '23 Mar', '24 Mar', '25 Mar', '26 Mar', '27 Mar', '28 Mar']
  const rowData = dateLabels.map((d, i) => {
    const row = { date: d, headline: 'Top headline driving change: policy commentary and earnings revisions.' }
    sentimentTimeline.forEach((s) => {
      if (top5.includes(s.ticker)) row[s.ticker] = s.data[i]?.score ?? 50
    })
    return row
  })

  return (
    <div className="bg-white border border-fs-border rounded-2xl p-6">
      <h2 className="display-font text-[16px] font-bold text-fs-text">Sentiment Trend — Top 5 Holdings (7 Days)</h2>
      <div className="h-[260px] mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rowData} margin={{ top: 8, right: 12, bottom: 8, left: -20 }}>
            <CartesianGrid stroke="#F1F5F9" strokeDasharray="4 4" />
            <XAxis dataKey="date" axisLine={{ stroke: '#E2E8F0' }} tick={{ fontSize: 10, fill: '#64748B' }} />
            <YAxis domain={[0, 100]} axisLine={{ stroke: '#E2E8F0' }} tick={{ fontSize: 10, fill: '#64748B' }} />
            <ReferenceLine y={50} stroke="#94A3B8" strokeDasharray="4 3" label={{ value: 'Neutral', fill: '#64748B', fontSize: 10 }} />
            <RechartsTooltip
              contentStyle={{ background: 'white', borderRadius: 10, border: '1px solid #E2E8F0', boxShadow: '0 4px 14px rgba(15,23,42,0.08)' }}
              formatter={(v, n) => [`${v}/100`, labels[n] || n]}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null
                const row = payload[0]?.payload
                return (
                  <div className="bg-white border border-fs-border rounded-lg shadow-md p-2.5 text-[11px]">
                    <p className="font-semibold text-fs-text mb-1">{label}</p>
                    {payload.map((p) => (
                      <p key={p.dataKey} style={{ color: p.color }}>
                        {labels[p.dataKey] || p.dataKey}: {p.value}/100
                      </p>
                    ))}
                    <p className="italic text-fs-muted mt-1 text-[12px]">{row?.headline}</p>
                  </div>
                )
              }}
            />
            {top5.map((t) => (
              <Line key={t} type="monotone" dataKey={t} stroke={colorMap[t]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive />
            ))}
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              formatter={(value) => <span className="text-[11px] text-fs-text-2">{labels[value] || value}</span>}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function MacroImpactMiniBar() {
  const data = sectorPerformance.slice(0, 6).map((s) => ({ sector: s.sector, impact: s['1M'] }))
  return (
    <div className="mt-3">
      <p className="text-[12px] text-fs-muted mb-2">Macro Impact Snapshot</p>
      <div className="h-[120px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: 20 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="sector" tick={{ fontSize: 10, fill: '#64748B' }} width={60} />
            <Bar dataKey="impact" fill="#16A34A" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default function PMDashboard() {
  const setRole = useAuthStore((s) => s.setRole)
  useEffect(() => {
    if (useAuthStore.getState().role !== 'pm') setRole('pm')
  }, [setRole])

  return (
    <div className="min-h-screen bg-[#F8FAFB]">
      <CommandNav role="pm" />
      <main className="px-5 py-5 max-w-[1600px] mx-auto">
        <motion.div initial="initial" animate="animate" variants={rowContainer} className="space-y-5">
          <motion.div variants={rowItem}><RiskMetrics /></motion.div>

          <motion.div variants={rowItem} className="mt-5 flex gap-5">
            <div className="flex-[3]"><PortfolioComposition /></div>
            <div className="flex-[3]"><RebalancingEngine /></div>
            <div className="flex-[2]"><ThresholdAlerts /></div>
          </motion.div>

          <motion.div variants={rowItem} className="mt-5 flex gap-5">
            <div className="flex-[3]">
              <MacroSimulator />
              <MacroImpactMiniBar />
            </div>
            <div className="flex-[2]"><ResearchAssistantPanel /></div>
          </motion.div>

          <motion.div variants={rowItem} className="mt-5 flex gap-5">
            <div className="flex-[3]"><SentimentSection /></div>
            <div className="flex-[2]"><CorrelationMatrix /></div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  )
}
