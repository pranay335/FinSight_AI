import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { regulatoryUpdates } from '../../data/mockData.js'
import CredibilityBadge from '../shared/CredibilityBadge.jsx'

const TABS = ['All', 'SEBI', 'RBI']

const srcStyle = {
  SEBI: { bg: '#2563EB', color: '#fff' },
  RBI:  { bg: '#DC2626', color: '#fff' },
}

export default function RegulatoryUpdates() {
  const [filter, setFilter] = useState('All')

  const visible = filter === 'All'
    ? regulatoryUpdates
    : regulatoryUpdates.filter((u) => u.source === filter)

  return (
    <div style={{
      background: '#fff', border: '1px solid #E2E8F0',
      borderRadius: 16, overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)', height: '100%',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Header + tabs */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid #E2E8F0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <h2 style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontWeight: 700, fontSize: 16, color: '#0F172A' }}>
            SEBI / RBI Updates
          </h2>
        </div>
        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 4 }}>
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              style={{
                padding: '4px 12px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                background: filter === tab ? '#16A34A' : 'transparent',
                color: filter === tab ? '#fff' : '#64748B',
                border: 'none', cursor: 'pointer',
                transition: 'background 150ms, color 150ms',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Update cards */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {visible.map((update) => (
              <div
                key={update.id}
                style={{
                  margin: '12px 16px',
                  background: '#F8FAFB', border: '1px solid #E2E8F0',
                  borderRadius: 10, padding: '14px',
                  cursor: 'default',
                  transition: 'border-color 150ms',
                }}
                onMouseOver={(e) => (e.currentTarget.style.borderColor = '#BBF7D0')}
                onMouseOut={(e)  => (e.currentTarget.style.borderColor = '#E2E8F0')}
              >
                {/* Source + date + badge */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{
                      background: srcStyle[update.source]?.bg ?? '#64748B',
                      color: srcStyle[update.source]?.color ?? '#fff',
                      borderRadius: 999, fontSize: 10, fontWeight: 700, padding: '2px 8px',
                    }}>
                      {update.source}
                    </span>
                    <span style={{ fontSize: 11, color: '#64748B' }}>{update.date}</span>
                  </div>
                  <CredibilityBadge score={update.credibilityScore} size="sm" />
                </div>

                {/* Title */}
                <h3 style={{
                  fontSize: 13, fontWeight: 600, color: '#0F172A',
                  lineHeight: 1.45, marginBottom: 5,
                }}>
                  {update.title}
                </h3>

                {/* Summary */}
                <p style={{ fontSize: 12, color: '#64748B', lineHeight: 1.6, marginBottom: 8 }}
                   className="line-clamp-2">
                  {update.summary}
                </p>

                {/* Link */}
                <a
                  href={update.url}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    fontSize: 12, fontWeight: 600, color: '#16A34A', textDecoration: 'none',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                  onMouseOut={(e)  => (e.currentTarget.style.textDecoration = 'none')}
                >
                  Read full circular <ExternalLink size={11} />
                </a>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer link */}
      <div style={{ padding: '12px 20px', borderTop: '1px solid #E2E8F0', textAlign: 'center' }}>
        <button style={{
          fontSize: 12, fontWeight: 600, color: '#16A34A',
          background: 'none', border: 'none', cursor: 'pointer',
        }}>
          View all regulatory updates →
        </button>
      </div>
    </div>
  )
}
