import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Plus, ChevronDown, ChevronRight, AlertCircle } from 'lucide-react'
import { clients, newsArticles } from '../../data/mockData.js'
import CredibilityBadge from '../shared/CredibilityBadge.jsx'

const fmt  = (n) => '₹' + (n / 100000).toFixed(1) + 'L'
const riskStyle = {
  Conservative: { bg: '#F0FDF4', color: '#16A34A', border: '#BBF7D0' },
  Moderate:     { bg: '#FFFBEB', color: '#D97706', border: '#FDE68A' },
  Aggressive:   { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
}
const ALLOC_COLORS = { equity: '#16A34A', debt: '#2563EB', gold: '#D97706', cash: '#94A3B8' }
const AVATAR_COLORS = ['#16A34A','#2563EB','#7C3AED','#D97706','#DB2777','#0891B2']

// Pick 2 relevant news per client (just use first 2 filtered articles)
const clientNews = newsArticles.slice(0, 2)

export default function ClientTable() {
  const [expanded, setExpanded] = useState(null)
  const [search,   setSearch]   = useState('')

  const filtered = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{
      background: '#fff', border: '1px solid #E2E8F0',
      borderRadius: 16, overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    }}>
      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px', borderBottom: '1px solid #E2E8F0', gap: 12,
      }}>
        <h2 style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontWeight: 700, fontSize: 16, color: '#0F172A' }}>
          My Clients
        </h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={13} color="#94A3B8" style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clients..."
              style={{
                background: '#F8FAFB', border: '1px solid #E2E8F0',
                borderRadius: 8, padding: '6px 10px 6px 28px',
                fontSize: 12, color: '#0F172A', outline: 'none', width: 180,
              }}
              onFocus={(e) => (e.target.style.borderColor = '#16A34A')}
              onBlur={(e)  => (e.target.style.borderColor = '#E2E8F0')}
            />
          </div>
          <button style={{
            background: '#16A34A', color: '#fff', border: 'none',
            borderRadius: 8, padding: '6px 12px', fontSize: 12,
            fontWeight: 600, cursor: 'pointer', height: 32,
            display: 'flex', alignItems: 'center', gap: 4,
          }}>
            <Plus size={12} />Add Client
          </button>
        </div>
      </div>

      {/* ── Column headers ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr 1fr 1.4fr 0.5fr 1fr',
        padding: '8px 20px',
        background: '#F8FAFB', borderBottom: '1px solid #E2E8F0',
        gap: 8,
      }}>
        {['Client','Portfolio','Risk','Allocation','Alerts','Last Active'].map((h) => (
          <span key={h} style={{
            fontSize: 10, fontWeight: 700, color: '#94A3B8',
            textTransform: 'uppercase', letterSpacing: '0.07em',
          }}>
            {h}
          </span>
        ))}
      </div>

      {/* ── Rows ── */}
      {filtered.map((client, idx) => {
        const isOpen = expanded === client.id
        const risk   = riskStyle[client.riskLevel]
        const initials = client.name.split(' ').map((w) => w[0]).join('')

        return (
          <div key={client.id}>
            {/* Main row */}
            <button
              onClick={() => setExpanded(isOpen ? null : client.id)}
              style={{
                width: '100%', display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr 1.4fr 0.5fr 1fr',
                padding: '12px 20px',
                gap: 8,
                background: 'transparent',
                border: 'none', borderBottom: '1px solid #F1F5F9',
                textAlign: 'left', cursor: 'pointer',
                alignItems: 'center',
                transition: 'background 150ms',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = '#F8FAFB')}
              onMouseOut={(e)  => (e.currentTarget.style.background = 'transparent')}
            >
              {/* Client name + avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: AVATAR_COLORS[idx % AVATAR_COLORS.length],
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: 11, fontWeight: 700, flexShrink: 0,
                }}>
                  {initials}
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{client.name}</span>
                {isOpen
                  ? <ChevronDown size={13} color="#94A3B8" />
                  : <ChevronRight size={13} color="#94A3B8" />
                }
              </div>

              {/* Portfolio value */}
              <span style={{ fontFamily: '"JetBrains Mono",monospace', fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                {fmt(client.portfolioValue)}
              </span>

              {/* Risk pill */}
              <span style={{
                background: risk.bg, color: risk.color,
                border: `1px solid ${risk.border}`,
                borderRadius: 999, fontSize: 11, fontWeight: 700,
                padding: '2px 8px', display: 'inline-block',
              }}>
                {client.riskLevel}
              </span>

              {/* Mini allocation bar */}
              <div style={{ display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', width: '100%' }}>
                {Object.entries(client.allocation).map(([k, v]) => (
                  <div
                    key={k}
                    title={`${k}: ${v}%`}
                    style={{ width: `${v}%`, background: ALLOC_COLORS[k] ?? '#94A3B8' }}
                  />
                ))}
              </div>

              {/* Alerts */}
              <span>
                {client.alerts > 0 ? (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 3,
                    background: '#FEF2F2', color: '#DC2626',
                    border: '1px solid #FECACA',
                    borderRadius: 999, fontSize: 10, fontWeight: 700, padding: '2px 6px',
                  }}>
                    <AlertCircle size={10} />{client.alerts}
                  </span>
                ) : (
                  <span style={{ color: '#94A3B8', fontSize: 12 }}>—</span>
                )}
              </span>

              {/* Last Active */}
              <span style={{ fontSize: 12, color: '#64748B' }}>{client.lastActivity}</span>
            </button>

            {/* ── Expanded detail panel ── */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{
                    background: '#F0FDF4',
                    borderTop: '1px solid #BBF7D0',
                    borderBottom: '1px solid #BBF7D0',
                    padding: '14px 20px',
                    display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 20,
                  }}>
                    {/* Top holdings */}
                    <div>
                      <p style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
                        Top Holdings
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {client.holdings.map((h) => (
                          <span key={h} style={{
                            display: 'inline-flex', alignItems: 'center',
                            background: '#fff', border: '1px solid #BBF7D0',
                            borderRadius: 6, fontSize: 11, fontWeight: 700,
                            color: '#16A34A', padding: '2px 8px', width: 'fit-content',
                          }}>
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Recent news */}
                    <div>
                      <p style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
                        Recent News
                      </p>
                      {clientNews.map((n) => (
                        <div key={n.id} style={{ marginBottom: 8 }}>
                          <p style={{ fontSize: 11, color: '#334155', lineHeight: 1.4, marginBottom: 3 }} className="line-clamp-2">
                            {n.headline}
                          </p>
                          <CredibilityBadge score={n.credibilityScore} size="sm" />
                        </div>
                      ))}
                    </div>

                    {/* View report */}
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <p style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
                          Risk Score
                        </p>
                        <p style={{ fontFamily: '"JetBrains Mono",monospace', fontSize: 28, fontWeight: 700, color: '#0F172A' }}>
                          {client.riskScore}<span style={{ fontSize: 13, color: '#64748B' }}>/100</span>
                        </p>
                      </div>
                      <button style={{
                        background: '#16A34A', color: '#fff', border: 'none',
                        borderRadius: 8, padding: '8px 14px', fontSize: 12,
                        fontWeight: 600, cursor: 'pointer', alignSelf: 'flex-start',
                        marginTop: 12,
                      }}>
                        View Full Report →
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
