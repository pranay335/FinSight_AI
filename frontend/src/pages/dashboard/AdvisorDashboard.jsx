import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle, XCircle, FileText,
  Bot, SendHorizonal, Zap, Download, Copy,
} from 'lucide-react'

import CommandNav        from '../../components/shared/CommandNav.jsx'
import ClientTable       from '../../components/advisor/ClientTable.jsx'
import AlertPanel        from '../../components/advisor/AlertPanel.jsx'
import SectorHeatmap     from '../../components/advisor/SectorHeatmap.jsx'
import RegulatoryUpdates from '../../components/advisor/RegulatoryUpdates.jsx'
import CredibilityBadge  from '../../components/shared/CredibilityBadge.jsx'
import { useChatStore }  from '../../stores/chatStore.js'
import { mockChatResponses } from '../../data/mockData.js'

/* ─── animation helpers ─────────────────────────────── */
const staggerContainer = { animate: { transition: { staggerChildren: 0.08 } } }
const cardItem = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
}

/* ─── KPI Card ───────────────────────────────────────── */
function KPICard({ value, label, sub, subColor, SubIcon, borderColor, valueColor }) {
  return (
    <div style={{
      flex: 1,
      background: '#fff',
      border: '1px solid #E2E8F0',
      borderLeft: `3px solid ${borderColor}`,
      borderRadius: 16,
      padding: '18px 20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    }}>
      <p style={{
        fontSize: 11, fontWeight: 700, color: '#94A3B8',
        textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8,
      }}>
        {label}
      </p>
      <p style={{
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 32, fontWeight: 700,
        color: valueColor ?? '#0F172A',
        lineHeight: 1, marginBottom: 8,
      }}>
        {value}
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        {SubIcon && <SubIcon size={13} color={subColor} />}
        <span style={{ fontSize: 12, fontWeight: 500, color: subColor }}>{sub}</span>
      </div>
    </div>
  )
}

/* ─── AI Research Assistant ──────────────────────────── */
const INITIAL_AI_MSGS = [
  {
    id: 0, role: 'user',
    text: 'Summarise HDFC Bank Q3 earnings and current market sentiment',
  },
  {
    id: 1, role: 'assistant',
    text: null, // rendered separately below for rich formatting
  },
]

const CHIPS = [
  'HDFC Bank Q3 summary',
  'RBI rate outlook',
  'Top IT sector risks this month',
  'Generate client briefing for Infosys exposure',
]

const AI_RICH_RESPONSE = {
  paragraphs: [
    `HDFC Bank reported Q3 FY25 net interest income of ₹28,470 Cr, growing 24.1% YoY — slightly below the consensus estimate of 26% ¹. Net profit came in at ₹16,373 Cr (+33.5% YoY), beating estimates on lower provisions. Management revised FY25 credit growth guidance to 13–15% (from 16–18%) citing tighter liquidity conditions ².`,
    `Current market sentiment on HDFC Bank is cautious-to-neutral. The stock trades at 2.4× book value — fair value range ¹. FII ownership declined 1.2% QoQ, suggesting institutional profit-booking. However, long-term fundamentals remain intact given NIM resilience and strong CASA ratio of 47.4%.`,
  ],
  confidence: 87,
  sources: [
    { id: 1, label: 'NSE Corporate Filings — HDFC Bank Q3 Results', score: 98 },
    { id: 2, label: 'ET Markets Analyst Consensus Report', score: 82 },
  ],
  credibility: 88,
}

function AIResearchChat() {
  const { isLoading, setLoading } = useChatStore()
  const [localMsgs, setLocalMsgs] = useState(INITIAL_AI_MSGS)
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMsgs, isLoading])

  const send = (text) => {
    if (!text.trim()) return
    setLocalMsgs((prev) => [...prev, { id: Date.now(), role: 'user', text }])
    setInput('')
    setLoading(true)
    setTimeout(() => {
      const resp = mockChatResponses.general
      setLocalMsgs((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: resp.response, credibility: resp.credibility },
      ])
      setLoading(false)
    }, 1400)
  }

  return (
    <div style={{
      background: '#fff', border: '1px solid #E2E8F0',
      borderRadius: 16, overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    }}>
      {/* Header bar */}
      <div style={{
        background: '#F0FDF4', borderBottom: '1px solid #BBF7D0',
        padding: '14px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Bot size={20} color="#16A34A" />
          <span style={{
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontWeight: 700, fontSize: 16, color: '#0F172A',
          }}>
            AI Research Assistant
          </span>
        </div>
        <span style={{
          background: '#fff', border: '1px solid #BBF7D0',
          color: '#16A34A', fontSize: 11, fontWeight: 600,
          borderRadius: 20, padding: '4px 12px',
          display: 'flex', alignItems: 'center', gap: 5,
        }}>
          <Zap size={10} color="#16A34A" /> Powered by GPT-4o + RAG
        </span>
      </div>

      {/* Content */}
      <div style={{ padding: '24px' }}>

        {/* ── Pre-loaded exchange ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* User bubble */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{
              maxWidth: '70%',
              background: '#16A34A', color: '#fff',
              borderRadius: '12px 12px 0 12px',
              padding: '10px 14px', fontSize: 14, lineHeight: 1.55,
            }}>
              Summarise HDFC Bank Q3 earnings and current market sentiment
            </div>
          </div>

          {/* AI rich response */}
          <div style={{
            maxWidth: '88%',
            background: '#F8FAFB', border: '1px solid #E2E8F0',
            borderRadius: '12px 12px 12px 0',
            padding: '16px 18px',
          }}>
            {AI_RICH_RESPONSE.paragraphs.map((p, i) => (
              <p key={i} style={{
                fontSize: 14, color: '#334155', lineHeight: 1.7,
                marginBottom: i < AI_RICH_RESPONSE.paragraphs.length - 1 ? 12 : 0,
              }}
                dangerouslySetInnerHTML={{
                  __html: p
                    .replace(/¹/g, '<sup style="color:#16A34A;font-size:10px">¹</sup>')
                    .replace(/²/g, '<sup style="color:#16A34A;font-size:10px">²</sup>'),
                }}
              />
            ))}

            {/* Confidence pill */}
            <div style={{ marginTop: 14, marginBottom: 10 }}>
              <span style={{
                background: '#F0FDF4', color: '#16A34A',
                border: '1px solid #BBF7D0',
                borderRadius: 999, fontSize: 11, fontWeight: 700,
                padding: '3px 10px',
              }}>
                ✓ Confidence: High ({AI_RICH_RESPONSE.confidence}%)
              </span>
            </div>

            {/* Source citations */}
            <div style={{
              borderTop: '1px solid #F1F5F9', paddingTop: 12, marginTop: 4,
            }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                Sources
              </p>
              {AI_RICH_RESPONSE.sources.map((s) => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 11, fontWeight: 700, color: '#16A34A',
                  }}>
                    [{s.id}]
                  </span>
                  <span style={{ fontSize: 12, color: '#64748B', flex: 1 }}>{s.label}</span>
                  <CredibilityBadge score={s.score} size="sm" />
                </div>
              ))}
            </div>

            {/* Export + Copy buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
              <button style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: '#fff', border: '1px solid #E2E8F0',
                color: '#64748B', fontSize: 12, fontWeight: 600,
                borderRadius: 8, padding: '6px 12px', cursor: 'pointer',
                transition: 'border-color 150ms, color 150ms',
              }}
                onMouseOver={(e) => { e.currentTarget.style.borderColor = '#16A34A'; e.currentTarget.style.color = '#16A34A' }}
                onMouseOut={(e)  => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#64748B' }}
              >
                <Download size={12} /> Export to PDF
              </button>
              <button style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: '#fff', border: '1px solid #E2E8F0',
                color: '#64748B', fontSize: 12, fontWeight: 600,
                borderRadius: 8, padding: '6px 12px', cursor: 'pointer',
                transition: 'border-color 150ms, color 150ms',
              }}
                onMouseOver={(e) => { e.currentTarget.style.borderColor = '#16A34A'; e.currentTarget.style.color = '#16A34A' }}
                onMouseOut={(e)  => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#64748B' }}
              >
                <Copy size={12} /> Copy for report
              </button>
            </div>
          </div>

          {/* Dynamic messages */}
          {localMsgs.slice(2).map((m) => (
            <div key={m.id} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '80%',
                background: m.role === 'user' ? '#16A34A' : '#F8FAFB',
                color: m.role === 'user' ? '#fff' : '#334155',
                border: m.role === 'user' ? 'none' : '1px solid #E2E8F0',
                borderRadius: m.role === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
                padding: '10px 14px', fontSize: 13, lineHeight: 1.6,
                whiteSpace: 'pre-line',
              }}>
                {m.text}
                {m.role === 'assistant' && m.credibility && (
                  <div style={{ marginTop: 8 }}>
                    <CredibilityBadge score={m.credibility} size="sm" />
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isLoading && (
            <div style={{
              display: 'flex', gap: 5, padding: '8px 12px', width: 'fit-content',
              background: '#F8FAFB', border: '1px solid #E2E8F0',
              borderRadius: '12px 12px 12px 0',
            }}>
              {[0, 0.15, 0.3].map((d, i) => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: '50%', background: '#16A34A',
                  animation: 'chatBounce 1.2s ease infinite',
                  animationDelay: `${d}s`,
                }} />
              ))}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* ── Quick chips ── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 20 }}>
          {CHIPS.map((c) => (
            <button
              key={c}
              onClick={() => send(c)}
              style={{
                background: '#F0FDF4', border: '1px solid #BBF7D0',
                color: '#16A34A', fontSize: 12, fontWeight: 600,
                borderRadius: 20, padding: '5px 14px', cursor: 'pointer',
                transition: 'background 150ms',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = '#DCFCE7')}
              onMouseOut={(e)  => (e.currentTarget.style.background = '#F0FDF4')}
            >
              {c}
            </button>
          ))}
        </div>

        {/* ── Input row ── */}
        <div style={{ display: 'flex', gap: 10, marginTop: 16, alignItems: 'center' }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send(input)}
            placeholder="Research anything — stocks, sectors, clients..."
            style={{
              flex: 1, background: '#F8FAFB', border: '1px solid #E2E8F0',
              borderRadius: 10, padding: '10px 14px',
              fontSize: 14, color: '#0F172A', outline: 'none',
              transition: 'border-color 150ms',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#16A34A')}
            onBlur={(e)  => (e.target.style.borderColor = '#E2E8F0')}
          />
          <button
            style={{
              background: '#fff', border: '1px solid #E2E8F0',
              borderRadius: 10, padding: '10px 14px',
              fontSize: 12, fontWeight: 600, color: '#64748B',
              cursor: 'pointer', whiteSpace: 'nowrap',
              transition: 'border-color 150ms, color 150ms',
            }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = '#16A34A'; e.currentTarget.style.color = '#16A34A' }}
            onMouseOut={(e)  => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.color = '#64748B' }}
          >
            Quick report: Generate summary for clipboard
          </button>
          <button
            onClick={() => send(input)}
            style={{
              background: '#16A34A', border: 'none',
              borderRadius: 10, padding: '10px 16px',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 150ms',
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = '#15803D')}
            onMouseOut={(e)  => (e.currentTarget.style.background = '#16A34A')}
          >
            <SendHorizonal size={16} color="#fff" />
          </button>
        </div>
      </div>

      {/* Bounce animation */}
      <style>{`
        @keyframes chatBounce {
          0%, 100% { transform: translateY(0); animation-timing-function: ease-in; }
          50%       { transform: translateY(-5px); animation-timing-function: ease-out; }
        }
      `}</style>
    </div>
  )
}

/* ─── AdvisorDashboard (main export) ─────────────────── */
export default function AdvisorDashboard() {
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFB' }}>
      <CommandNav />

      <main style={{ padding: '24px', maxWidth: 1400, margin: '0 auto' }}>
        <motion.div variants={staggerContainer} initial="initial" animate="animate">

          {/* ═══ ROW 1 — KPI Cards ════════════════════════════ */}
          <motion.div variants={cardItem} style={{ display: 'flex', gap: 20, marginBottom: 24 }}>
            <KPICard
              label="Clients Under Advisory"
              value="24"
              sub="3 need attention"
              subColor="#D97706"
              SubIcon={AlertTriangle}
              borderColor="#D97706"
            />
            <KPICard
              label="Active Alerts Today"
              value="7"
              valueColor="#DC2626"
              sub="2 high priority"
              subColor="#DC2626"
              SubIcon={XCircle}
              borderColor="#DC2626"
            />
            <KPICard
              label="Regulatory Updates This Week"
              value="4"
              valueColor="#2563EB"
              sub="SEBI + RBI"
              subColor="#2563EB"
              SubIcon={FileText}
              borderColor="#2563EB"
            />
          </motion.div>

          {/* ═══ ROW 2 — Client Table + Alert Panel ═══════════ */}
          <motion.div variants={cardItem} style={{
            display: 'flex', gap: 24, marginBottom: 24, alignItems: 'flex-start',
          }}>
            <div style={{ flex: 3 }}>
              <ClientTable />
            </div>
            <div style={{ flex: 2, minHeight: 400 }}>
              <AlertPanel />
            </div>
          </motion.div>

          {/* ═══ ROW 3 — Sector Heatmap + Regulatory Updates ══ */}
          <motion.div variants={cardItem} style={{
            display: 'flex', gap: 24, marginBottom: 24, alignItems: 'flex-start',
          }}>
            {/* Heatmap card */}
            <div style={{
              flex: 1,
              background: '#fff', border: '1px solid #E2E8F0',
              borderRadius: 16, padding: '20px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}>
              <div style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', marginBottom: 20,
              }}>
                <h2 style={{
                  fontFamily: '"Plus Jakarta Sans", sans-serif',
                  fontWeight: 700, fontSize: 16, color: '#0F172A',
                }}>
                  NSE Sector Performance
                </h2>
                <span style={{ fontSize: 13, color: '#64748B' }}>{today}</span>
              </div>
              <SectorHeatmap />
            </div>

            {/* Regulatory updates card */}
            <div style={{ flex: 1, minHeight: 420 }}>
              <RegulatoryUpdates />
            </div>
          </motion.div>

          {/* ═══ ROW 4 — AI Research Assistant (full width) ═══ */}
          <motion.div variants={cardItem}>
            <AIResearchChat />
          </motion.div>

        </motion.div>
      </main>
    </div>
  )
}
