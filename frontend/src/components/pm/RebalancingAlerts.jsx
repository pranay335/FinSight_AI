import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const ALERTS = [
  {
    id: 1,
    severity: 'critical',
    type: 'Threshold Breach',
    asset: 'IT Sector',
    detail: 'Allocation 18.4% exceeds 15% cap. Immediate rebalancing required.',
    clients: ['Mehta Family Office', 'Rajan HNI', 'Sunrise Endowment'],
    time: '08:42 IST',
    action: 'Initiate SELL order — reduce by ₹3.2L',
  },
  {
    id: 2,
    severity: 'high',
    type: 'Drawdown Alert',
    asset: 'Pharma Equity',
    detail: 'Portfolio drawdown −9.1% exceeds −8% risk budget over 30 days.',
    clients: ['Patel Dynasty Trust', 'Kumar Retirement Fund'],
    time: '07:15 IST',
    action: 'Review hedging — add Nifty Put options',
  },
  {
    id: 3,
    severity: 'medium',
    type: 'Correlation Spike',
    asset: 'Gold + US Treasury',
    detail: 'Correlation rose to 0.68 (was 0.12). Diversification benefit diminished.',
    clients: ['Shah Growth Portfolio'],
    time: 'Yesterday',
    action: 'Evaluate alternative diversifiers (REITs, InvIT)',
  },
  {
    id: 4,
    severity: 'info',
    type: 'Rebalancing Window',
    asset: 'Multi-Asset AUM',
    detail: 'Optimal rebalancing window detected — low market impact cost (est. 0.04%).',
    clients: ['All Portfolios'],
    time: 'Now',
    action: 'Review suggestions in Rebalancing Engine',
  },
]

const SEV = {
  critical: { border: '#DC2626', bg: '#FEF2F2', dot: '#DC2626', pill: '#DC2626', pillBg: '#FEF2F2', label: 'CRITICAL' },
  high:     { border: '#D97706', bg: '#FFFBEB', dot: '#D97706', pill: '#D97706', pillBg: '#FFFBEB', label: 'HIGH' },
  medium:   { border: '#2563EB', bg: '#EFF6FF', dot: '#2563EB', pill: '#2563EB', pillBg: '#EFF6FF', label: 'MEDIUM' },
  info:     { border: '#16A34A', bg: '#F0FDF4', dot: '#16A34A', pill: '#16A34A', pillBg: '#F0FDF4', label: 'INFO' },
}

export default function RebalancingAlerts() {
  const [expanded, setExpanded] = useState(null)
  const [dismissed, setDismissed] = useState([])

  const visible = ALERTS.filter(a => !dismissed.includes(a.id))

  return (
    <div style={{
      background: '#fff', border: '1px solid #E2E8F0',
      borderRadius: 16, padding: '20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontWeight: 700, fontSize: 16, color: '#0F172A' }}>
            Portfolio Alerts
          </h2>
          {visible.some(a => a.severity === 'critical') && (
            <motion.div
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ repeat: Infinity, duration: 1.2 }}
              style={{
                width: 8, height: 8, borderRadius: '50%',
                background: '#DC2626',
              }}
            />
          )}
        </div>
        <span style={{
          background: '#F1F5F9', borderRadius: 16, padding: '2px 10px',
          fontSize: 11, fontWeight: 700, color: '#64748B',
        }}>
          {visible.length} Active
        </span>
      </div>

      {/* Alert list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <AnimatePresence initial={false}>
          {visible.map((alert) => {
            const cfg  = SEV[alert.severity]
            const isEx = expanded === alert.id
            return (
              <motion.div
                key={alert.id}
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30, height: 0 }}
                transition={{ duration: 0.25 }}
                style={{
                  background: cfg.bg,
                  border: `1px solid ${cfg.border}`,
                  borderLeft: `4px solid ${cfg.border}`,
                  borderRadius: 10, padding: '12px 14px',
                  cursor: 'pointer',
                }}
                onClick={() => setExpanded(isEx ? null : alert.id)}
              >
                {/* Top row */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{
                        background: cfg.pillBg, color: cfg.pill,
                        border: `1px solid ${cfg.border}`,
                        borderRadius: 99, fontSize: 9, fontWeight: 800,
                        padding: '2px 8px', letterSpacing: '0.06em',
                      }}>
                        {cfg.label}
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#0F172A' }}>
                        {alert.type} — {alert.asset}
                      </span>
                    </div>
                    <p style={{ fontSize: 12, color: '#334155', lineHeight: 1.5 }}>
                      {alert.detail}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 12, flexShrink: 0 }}>
                    <span style={{ fontSize: 10, color: '#94A3B8' }}>{alert.time}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); setDismissed(d => [...d, alert.id]) }}
                      title="Dismiss"
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: '#94A3B8', fontSize: 14, lineHeight: 1,
                        padding: '2px 4px',
                      }}
                    >✕</button>
                  </div>
                </div>

                {/* Expanded */}
                <AnimatePresence>
                  {isEx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0, marginTop: 0 }}
                      animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
                      exit={{ height: 0, opacity: 0, marginTop: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{
                        borderTop: `1px dashed ${cfg.border}`,
                        paddingTop: 10,
                      }}>
                        {/* Affected clients */}
                        <p style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 6 }}>
                          Affected Portfolios:
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                          {alert.clients.map((c) => (
                            <span key={c} style={{
                              background: '#fff',
                              border: '1px solid #E2E8F0',
                              borderRadius: 99, fontSize: 11, fontWeight: 600,
                              padding: '3px 10px', color: '#334155',
                            }}>
                              {c}
                            </span>
                          ))}
                        </div>

                        {/* Recommended action */}
                        <div style={{
                          background: '#fff', borderRadius: 8,
                          border: `1px solid ${cfg.border}`,
                          padding: '8px 12px',
                          display: 'flex', alignItems: 'center', gap: 8,
                        }}>
                          <span style={{ fontSize: 14 }}>⚡</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#0F172A' }}>
                            {alert.action}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {visible.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px', color: '#94A3B8', fontSize: 13 }}>
            ✓ All alerts cleared
          </div>
        )}
      </div>
    </div>
  )
}
