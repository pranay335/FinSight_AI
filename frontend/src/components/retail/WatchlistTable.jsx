import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, ChevronDown, ChevronUp } from 'lucide-react'
import { stocks } from '../../data/mockData.js'
import CredibilityBadge from '../shared/CredibilityBadge.jsx'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'

const fmt = (n) => n.toLocaleString('en-IN', { minimumFractionDigits: 2 })

const COLORS = ['#16A34A', '#2563EB', '#D97706', '#7C3AED', '#DB2777']

function initials(ticker) { return ticker.slice(0, 2) }

function BreakdownRow({ stock }) {
  const score = stock.latestNewsCredibility
  const getConfig = (s) => {
    if (s >= 75) return { color: '#16A34A' }
    if (s >= 40) return { color: '#D97706' }
    return { color: '#DC2626' }
  }
  const { color } = getConfig(score)

  return (
    <div style={{
      background: '#F0FDF4',
      border: '1px solid #BBF7D0',
      borderRadius: 8,
      padding: '10px 14px',
      marginTop: 8,
      fontSize: 11,
      color: '#334155',
    }}>
      <p style={{ fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>Latest News Score</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
        <span>Source authority: NSE <span style={{ color, fontWeight: 700 }}>+30</span></span>
        <span>Sentiment: Factual <span style={{ color, fontWeight: 700 }}>+25</span></span>
        <span>Cross-verified: 3 sources <span style={{ color, fontWeight: 700 }}>+20</span></span>
        <span style={{ fontWeight: 700 }}>Total: <span style={{ color }}>{score}/100</span></span>
      </div>
    </div>
  )
}

export default function WatchlistTable() {
  const [expanded, setExpanded] = useState(null)
  const watchlist = stocks.slice(0, 5)

  const toggleExpand = (ticker) =>
    setExpanded((prev) => (prev === ticker ? null : ticker))

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #E2E8F0',
      borderRadius: 16,
      overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px',
        borderBottom: '1px solid #E2E8F0',
      }}>
        <h2 style={{
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontWeight: 700, fontSize: 16, color: '#0F172A',
        }}>
          My Watchlist
        </h2>
        <button style={{
          fontSize: 12, fontWeight: 600, color: '#16A34A',
          background: 'none', border: 'none', cursor: 'pointer',
        }}
          onMouseOver={(e) => (e.target.style.textDecoration = 'underline')}
          onMouseOut={(e) => (e.target.style.textDecoration = 'none')}
        >
          Edit
        </button>
      </div>

      {/* Column header */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr 1fr 2fr 1fr',
        padding: '8px 20px',
        background: '#F8FAFB',
        borderBottom: '1px solid #F1F5F9',
      }}>
        {['Stock', 'Price', 'Change', 'AI Summary', 'Score'].map((h) => (
          <span key={h} style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {h}
          </span>
        ))}
      </div>

      {/* Rows */}
      {watchlist.map((stock, i) => {
        const pos = stock.changePct >= 0
        const isOpen = expanded === stock.ticker

        return (
          <div key={stock.ticker}>
            {/* Main row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr 2fr 1fr',
                alignItems: 'center',
                padding: '12px 20px',
                borderBottom: '1px solid #F1F5F9',
                cursor: 'pointer',
                transition: 'background 150ms ease',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = '#F8FAFB')}
              onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              {/* Col 1: Avatar + name + ticker */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: COLORS[i % COLORS.length],
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: 11, fontWeight: 700, flexShrink: 0,
                }}>
                  {initials(stock.ticker)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', lineHeight: 1.3 }}>{stock.name}</p>
                  <p style={{ fontSize: 11, color: '#64748B' }}>{stock.ticker}</p>
                </div>
              </div>

              {/* Col 2: Price */}
              <p style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 14, fontWeight: 700, color: '#0F172A',
              }}>
                ₹{fmt(stock.price)}
              </p>

              {/* Col 3: Change pill */}
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 3,
                background: pos ? '#F0FDF4' : '#FEF2F2',
                color: pos ? '#16A34A' : '#DC2626',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 11, fontWeight: 700,
                padding: '3px 8px', borderRadius: 6,
                width: 'fit-content',
              }}>
                {pos ? '▲' : '▼'} {pos ? '+' : ''}{stock.changePct.toFixed(2)}%
              </span>

              {/* Col 4: AI Summary */}
              <p style={{
                fontSize: 11, color: '#64748B', fontStyle: 'italic',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                paddingRight: 8,
              }}>
                {stock.aiSummary}
              </p>

              {/* Col 5: Credibility + Why */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <CredibilityBadge score={stock.latestNewsCredibility} size="sm" />
                <button
                  onClick={() => toggleExpand(stock.ticker)}
                  style={{
                    background: 'none', border: '1px solid #E2E8F0',
                    borderRadius: 6, padding: '2px 6px',
                    fontSize: 10, fontWeight: 600, color: '#64748B',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 2,
                    transition: 'border-color 150ms, color 150ms',
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = '#16A34A'
                    e.currentTarget.style.color = '#16A34A'
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.color = '#64748B'
                  }}
                >
                  Why? {isOpen ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                </button>
              </div>
            </div>

            {/* Expandable breakdown */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ overflow: 'hidden', padding: '0 20px' }}
                >
                  <BreakdownRow stock={stock} />
                  <div style={{ height: 12 }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}

      {/* Add button */}
      <div style={{ padding: '12px 20px' }}>
        <button style={{
          width: '100%', padding: '10px',
          border: '1.5px dashed #BBF7D0',
          borderRadius: 10,
          background: 'transparent',
          color: '#16A34A', fontSize: 13, fontWeight: 600,
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          transition: 'background 150ms ease',
        }}
          onMouseOver={(e) => (e.currentTarget.style.background = '#F0FDF4')}
          onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Plus size={14} /> Add to watchlist
        </button>
      </div>
    </div>
  )
}
