import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, ResponsiveContainer,
} from 'recharts'
import { Bot, SendHorizonal, Zap } from 'lucide-react'

import CommandNav        from '../../components/shared/CommandNav.jsx'
import SentimentGauge   from '../../components/retail/SentimentGauge.jsx'
import WatchlistTable   from '../../components/retail/WatchlistTable.jsx'
import LearningTip      from '../../components/retail/LearningTip.jsx'
import NewsCard         from '../../components/shared/NewsCard.jsx'
import CredibilityBadge from '../../components/shared/CredibilityBadge.jsx'

import { useMarketStore } from '../../stores/marketStore.js'
import { useChatStore }   from '../../stores/chatStore.js'
import { stocks, newsArticles, mockChatResponses } from '../../data/mockData.js'

/* ─── Animation helpers ──────────────────────────────── */
const cardVariant = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
}
const containerVariant = {
  animate: { transition: { staggerChildren: 0.08 } },
}

/* ─── Spark data for market tiles ───────────────────── */
const make7Day = (base) =>
  Array.from({ length: 7 }, (_, i) => ({
    d: i,
    v: +(base * (1 + (Math.random() - 0.49) * 0.012 * (i + 1))).toFixed(0),
  }))

const INDICES = [
  { label: 'NIFTY 50',   value: 22450, change: 0.8,  data: make7Day(22000) },
  { label: 'SENSEX',     value: 74200, change: 0.7,  data: make7Day(73500) },
  { label: 'BANK NIFTY', value: 48100, change: -0.3, data: make7Day(48400) },
]

/* ─── MarketPulseTile ────────────────────────────────── */
function MarketPulseTile({ label, value, change, data }, i) {
  const pos = change >= 0
  return (
    <motion.div
      key={label}
      variants={cardVariant}
      style={{
        flex: 1,
        background: '#F8FAFB',
        border: '1px solid #E2E8F0',
        borderLeft: '3px solid #D97706',
        borderRadius: 12,
        padding: '12px 14px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <p style={{
        fontSize: 11, fontWeight: 600, color: '#64748B',
        textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4,
      }}>
        {label}
      </p>
      <p style={{
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 22, fontWeight: 700, color: '#0F172A', marginBottom: 4,
      }}>
        {value.toLocaleString('en-IN')}
      </p>
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 3,
        background: pos ? '#F0FDF4' : '#FEF2F2',
        color: pos ? '#16A34A' : '#DC2626',
        fontSize: 11, fontWeight: 700,
        padding: '2px 8px', borderRadius: 999,
        fontFamily: '"JetBrains Mono", monospace',
      }}>
        {pos ? '▲' : '▼'} {pos ? '+' : ''}{change}%
      </span>

      {/* Sparkline */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 40,
        opacity: 0.35, pointerEvents: 'none',
      }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`sg${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor={pos ? '#16A34A' : '#DC2626'} stopOpacity={0.4} />
                <stop offset="100%" stopColor={pos ? '#16A34A' : '#DC2626'} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone" dataKey="v"
              stroke={pos ? '#16A34A' : '#DC2626'} strokeWidth={1.5}
              fill={`url(#sg${label})`}
              dot={false} isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}

/* ─── RetailChat ─────────────────────────────────────── */
const INITIAL_MESSAGES = [
  {
    id: 0, role: 'user',
    text: 'Should I continue my SIP in current market conditions?',
  },
  {
    id: 1, role: 'assistant',
    text: 'Based on current market data, continuing your SIP is strongly advisable. Nifty 50 is at 22,450 (+0.8%) — and SIPs actually benefit from volatility through rupee-cost averaging. Analysts from NSE predict a target of 24,500 by Dec 2025.\n\n💡 Tip: If you can, consider increasing your SIP by 10–15% during pullbacks.\n\nSources: NSE Market Report [Verified · 91], SEBI Investor Portal [Verified · 95]',
    credibility: 88,
  },
]

const CHIPS = [
  'Should I continue my SIP?',
  'Reliance news today?',
  'Is my portfolio safe?',
]

function RetailChat() {
  const { messages, isLoading, addMessage, setLoading } = useChatStore()
  const [input, setInput] = useState('')
  const [localMsgs, setLocalMsgs] = useState(INITIAL_MESSAGES)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMsgs, isLoading])

  const send = (text) => {
    if (!text.trim()) return
    const userMsg = { id: Date.now(), role: 'user', text }
    setLocalMsgs((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    setTimeout(() => {
      const resp =
        Object.values(mockChatResponses).find((r) =>
          r.query.toLowerCase().includes(text.toLowerCase().slice(0, 6))
        ) || mockChatResponses.general

      setLocalMsgs((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: resp.response, credibility: resp.credibility },
      ])
      setLoading(false)
    }, 1200)
  }

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #E2E8F0',
      borderRadius: 16,
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
      height: '100%',
      minHeight: 480,
    }}>
      {/* Header */}
      <div style={{
        background: '#F0FDF4',
        borderBottom: '1px solid #BBF7D0',
        padding: '14px 16px',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <Bot size={16} color="#16A34A" />
        <span style={{
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontWeight: 700, fontSize: 14, color: '#0F172A',
        }}>
          Ask FinSight AI
        </span>
        <span style={{
          fontSize: 10, color: '#64748B',
          background: '#fff', border: '1px solid #E2E8F0',
          borderRadius: 999, padding: '2px 8px',
          display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto',
        }}>
          <Zap size={9} color="#16A34A" /> Powered by FinBERT + GPT
        </span>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: '16px', display: 'flex', flexDirection: 'column', gap: 12,
        minHeight: 300,
      }}>
        {localMsgs.map((m) => (
          <div key={m.id} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '88%',
              background: m.role === 'user' ? '#16A34A' : '#F8FAFB',
              border: m.role === 'user' ? 'none' : '1px solid #E2E8F0',
              borderRadius: m.role === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
              padding: '10px 13px',
              fontSize: 13,
              color: m.role === 'user' ? '#fff' : '#334155',
              lineHeight: 1.55,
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
          <div style={{ display: 'flex', gap: 5, padding: '8px 12px', width: 'fit-content', background: '#F8FAFB', border: '1px solid #E2E8F0', borderRadius: '12px 12px 12px 0' }}>
            {[0, 0.15, 0.3].map((d, i) => (
              <div key={i} style={{
                width: 6, height: 6, borderRadius: '50%', background: '#16A34A',
                animation: 'bounce 1.2s ease infinite',
                animationDelay: `${d}s`,
              }} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick chips */}
      <div style={{
        padding: '10px 14px', borderTop: '1px solid #F1F5F9',
        display: 'flex', gap: 6, overflowX: 'auto',
        scrollbarWidth: 'none',
      }}>
        {CHIPS.map((c) => (
          <button
            key={c}
            onClick={() => send(c)}
            style={{
              background: '#F0FDF4', border: '1px solid #BBF7D0',
              color: '#16A34A', fontSize: 11, fontWeight: 600,
              borderRadius: 999, padding: '5px 12px',
              cursor: 'pointer', whiteSpace: 'nowrap',
              transition: 'background 150ms',
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = '#DCFCE7')}
            onMouseOut={(e) => (e.currentTarget.style.background = '#F0FDF4')}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div style={{
        padding: '10px 12px', borderTop: '1px solid #E2E8F0',
        display: 'flex', gap: 8,
      }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(input)}
          placeholder="Ask about markets, SIPs, or your portfolio..."
          style={{
            flex: 1, background: '#F8FAFB', border: '1px solid #E2E8F0',
            borderRadius: 8, padding: '8px 12px',
            fontSize: 13, color: '#0F172A', outline: 'none',
            fontFamily: '"DM Sans", sans-serif',
            transition: 'border-color 150ms',
          }}
          onFocus={(e) => (e.target.style.borderColor = '#16A34A')}
          onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
        />
        <button
          onClick={() => send(input)}
          style={{
            background: '#16A34A', border: 'none',
            borderRadius: 8, padding: '8px 12px',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 150ms',
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = '#15803D')}
          onMouseOut={(e) => (e.currentTarget.style.background = '#16A34A')}
        >
          <SendHorizonal size={16} color="#fff" />
        </button>
      </div>

      {/* Bounce animation */}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); animation-timing-function: ease-in; }
          50%       { transform: translateY(-5px); animation-timing-function: ease-out; }
        }
      `}</style>
    </div>
  )
}

/* ─── RetailDashboard (main) ─────────────────────────── */
export default function RetailDashboard() {
  const topNews = newsArticles.slice(0, 5)

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFB' }}>
      <CommandNav />

      <main style={{ padding: '24px', maxWidth: 1280, margin: '0 auto' }}>
        <motion.div variants={containerVariant} initial="initial" animate="animate">

          {/* ═══ ROW 1 — Market Pulse Bar ══════════════════ */}
          <motion.div variants={cardVariant} style={{ marginBottom: 24 }}>
            <div style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              padding: 16,
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}>
              <div style={{ display: 'flex', gap: 16 }}>
                {INDICES.map((idx, i) => MarketPulseTile(idx, i))}
              </div>
            </div>
          </motion.div>

          {/* ═══ ROW 2 — Sentiment Gauge + Learning Tip ═══ */}
          <motion.div variants={cardVariant} style={{
            display: 'flex', gap: 24, marginBottom: 24,
          }}>
            {/* Left: Mood card (flex-[2]) */}
            <div style={{
              flex: 2,
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              padding: '20px 24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}>
              <h2 style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontWeight: 700, fontSize: 16, color: '#0F172A',
                marginBottom: 2,
              }}>
                Today's Market Mood
              </h2>
              <p style={{ fontSize: 12, color: '#64748B', marginBottom: 8 }}>
                Based on 847 articles from the last 6 hours
              </p>
              <SentimentGauge score={74} articleCount={847} />
            </div>

            {/* Right: LearningTip (flex-[1]) */}
            <div style={{ flex: 1 }}>
              <LearningTip />
            </div>
          </motion.div>

          {/* ═══ ROW 3 — My Watchlist ══════════════════════ */}
          <motion.div variants={cardVariant} style={{ marginBottom: 24 }}>
            <WatchlistTable />
          </motion.div>

          {/* ═══ ROW 4 — Top News + AI Chat ═══════════════ */}
          <motion.div variants={cardVariant} style={{
            display: 'flex', gap: 24, alignItems: 'flex-start',
          }}>
            {/* Left: News (flex-[3]) */}
            <div style={{
              flex: 3,
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              padding: '20px 20px 8px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}>
              <h2 style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontWeight: 700, fontSize: 16, color: '#0F172A',
                marginBottom: 4,
              }}>
                Today's Top News
              </h2>
              <p style={{ fontSize: 12, color: '#64748B', marginBottom: 8 }}>
                Credibility-scored from verified and cross-referenced sources
              </p>

              {topNews.map((article, i) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  showDivider={i < topNews.length - 1}
                />
              ))}
            </div>

            {/* Right: AI Chat (flex-[2]) */}
            <div style={{ flex: 2, position: 'sticky', top: 110 }}>
              <RetailChat />
            </div>
          </motion.div>

        </motion.div>
      </main>
    </div>
  )
}
