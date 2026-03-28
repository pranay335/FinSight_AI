import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'
import CredibilityBadge from './CredibilityBadge.jsx'

const tierConfig = {
  1: { label: 'Tier 1 Source', cls: 'bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]' },
  2: { label: 'Tier 2 Source', cls: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]' },
  3: { label: 'Tier 3 Source', cls: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]' },
}

function getRelativeTime(ts) {
  if (typeof ts === 'string' && ts.includes('ago')) return ts
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return 'just now'
  const diff = Math.max(0, Date.now() - d.getTime())
  const h = Math.floor(diff / 3600000)
  if (h > 0) return `${h}h ago`
  const m = Math.max(1, Math.floor(diff / 60000))
  return `${m}m ago`
}

export default function NewsCard({ article, compact = false, showDivider = false }) {
  const [showWhy, setShowWhy] = useState(false)
  const tier = tierConfig[article.sourceTier] ?? tierConfig[2]
  const bd = article.credibilityBreakdown
  const timeAgo = useMemo(() => getRelativeTime(article.timestamp), [article.timestamp])

  const showScoreSection = !compact
  return (
    <div>
      <div className={`py-4 ${compact ? 'px-0' : 'px-1'} hover:bg-fs-bg transition-colors rounded-lg px-2`}>

        {/* ── Top row: source | time | tier | badge ── */}
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-fs-text-2">{article.source}</span>
            <span className="text-[11px] text-fs-muted">{timeAgo}</span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tier.cls}`}>
              {tier.label}
            </span>
          </div>
          <div className="shrink-0">
            <CredibilityBadge
              score={article.credibilityScore}
              showWhy
              breakdown={article.credibilityBreakdown}
              size={compact ? 'sm' : 'md'}
            />
          </div>
        </div>

        {/* ── Headline ── */}
        <h4 style={{
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontWeight: 600,
          fontSize: compact ? 13 : 15,
          color: '#0F172A',
          lineHeight: 1.4,
          marginBottom: 4,
        }}>
          {article.headline}
        </h4>

        {/* ── Summary ── */}
        {!compact && (
          <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6, marginBottom: 6 }}
            className="line-clamp-2">
            {article.summary}
          </p>
        )}

        {/* ── Why this score? expandable ── */}
        {bd && showScoreSection && (
          <div>
            <button
              onClick={() => setShowWhy((v) => !v)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                fontSize: 12, color: '#16A34A', fontWeight: 500,
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                marginTop: 4,
              }}
            >
              Why this score? {showWhy ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>

            <AnimatePresence>
              {showWhy && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{
                    background: '#F0FDF4',
                    border: '1px solid #BBF7D0',
                    borderRadius: 8,
                    padding: '10px 12px',
                    marginTop: 8,
                    fontSize: 12,
                    color: '#334155',
                  }}>
                    <p style={{ fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>Score Breakdown</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Source authority</span>
                        <span style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 600, color: '#16A34A' }}>
                          +{bd.sourceAuthority}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Sentiment analysis</span>
                        <span style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 600, color: '#16A34A' }}>
                          +{bd.sentiment}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748B' }}>Cross-verified sources</span>
                        <span style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 600, color: '#16A34A' }}>
                          +{bd.crossVerification}
                        </span>
                      </div>
                      <div style={{
                        display: 'flex', justifyContent: 'space-between',
                        borderTop: '1px solid #BBF7D0', paddingTop: 6, marginTop: 2,
                      }}>
                        <span style={{ fontWeight: 600, color: '#0F172A' }}>Total Score</span>
                        <span style={{
                          fontFamily: '"JetBrains Mono", monospace',
                          fontWeight: 700, color: '#16A34A',
                        }}>
                          {article.credibilityScore}/100
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {showDivider && <div style={{ height: 1, background: '#F1F5F9' }} />}
    </div>
  )
}
