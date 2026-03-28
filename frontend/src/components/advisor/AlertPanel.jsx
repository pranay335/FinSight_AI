import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { advisorAlerts } from '../../data/mockData.js'

const SEV = {
  high:   { dot: '#DC2626', leftBorder: '#DC2626', affBg: '#FEF2F2', affText: '#DC2626', affBorder: '#FECACA' },
  medium: { dot: '#D97706', leftBorder: '#D97706', affBg: '#FFFBEB', affText: '#D97706', affBorder: '#FDE68A' },
  low:    { dot: '#2563EB', leftBorder: '#2563EB', affBg: '#EFF6FF', affText: '#2563EB', affBorder: '#BFDBFE' },
}

export default function AlertPanel() {
  const [expanded,  setExpanded]  = useState(null)
  const [dismissed, setDismissed] = useState([])

  const visible = advisorAlerts.filter((a) => !dismissed.includes(a.id))

  return (
    <div style={{
      background: '#fff', border: '1px solid #E2E8F0',
      borderRadius: 16, overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)', height: '100%',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px', borderBottom: '1px solid #E2E8F0',
      }}>
        <h2 style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontWeight: 700, fontSize: 16, color: '#0F172A' }}>
          Active Alerts
        </h2>
        <button
          onClick={() => setDismissed(advisorAlerts.map((a) => a.id))}
          style={{
            fontSize: 13, color: '#16A34A', background: 'none',
            border: 'none', cursor: 'pointer', fontWeight: 500,
          }}
          onMouseOver={(e) => (e.target.style.textDecoration = 'underline')}
          onMouseOut={(e)  => (e.target.style.textDecoration = 'none')}
        >
          Mark all read
        </button>
      </div>

      {visible.length === 0 && (
        <div style={{ padding: '32px 20px', textAlign: 'center', color: '#64748B', fontSize: 13 }}>
          ✓ All caught up — no active alerts.
        </div>
      )}

      {visible.map((alert) => {
        const cfg   = SEV[alert.severity]
        const isOpen = expanded === alert.id

        return (
          <div key={alert.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
            <button
              onClick={() => setExpanded(isOpen ? null : alert.id)}
              style={{
                width: '100%', textAlign: 'left',
                padding: '12px 20px 12px 16px',
                display: 'flex', gap: 12, alignItems: 'flex-start',
                background: 'transparent', border: 'none',
                borderLeft: `3px solid ${cfg.leftBorder}`,
                cursor: 'pointer',
                transition: 'background 150ms',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = '#F8FAFB')}
              onMouseOut={(e)  => (e.currentTarget.style.background = 'transparent')}
            >
              {/* Severity dot */}
              <span style={{
                width: 9, height: 9, borderRadius: '50%',
                background: cfg.dot, flexShrink: 0, marginTop: 4,
              }} />

              {/* Text */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.45, marginBottom: 6 }}>
                  {alert.message}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    background: cfg.affBg, color: cfg.affText,
                    border: `1px solid ${cfg.affBorder}`,
                    borderRadius: 999, fontSize: 10, fontWeight: 700,
                    padding: '2px 7px',
                  }}>
                    {alert.affectedClients.length === 1
                      ? '1 client'
                      : `${alert.affectedClients.length} clients`}
                  </span>
                  <span style={{ fontSize: 11, color: '#94A3B8' }}>{alert.time}</span>
                </div>
              </div>
            </button>

            {/* Expanded affected clients */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{
                    padding: '8px 20px 12px 36px',
                    borderLeft: `3px solid ${cfg.leftBorder}`,
                  }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
                      Affected clients
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {alert.affectedClients.map((c) => (
                        <span key={c} style={{
                          background: '#F0FDF4', color: '#16A34A',
                          border: '1px solid #BBF7D0',
                          borderRadius: 999, fontSize: 11, fontWeight: 600, padding: '2px 8px',
                        }}>
                          {c}
                        </span>
                      ))}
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
