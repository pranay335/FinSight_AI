import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * CredibilityBadge — micro-component for showing verified/unverified/suspicious status.
 * Props:
 *   score: number (0-100)
 *   breakdown: { sourceAuthority, sentiment, crossVerification }
 *   size: 'sm' | 'md' | 'lg'
 */
export default function CredibilityBadge({ score, showWhy = false, breakdown, size = 'md' }) {
  const [showWhyOpen, setShowWhyOpen] = useState(false)

  const getConfig = (s) => {
    if (s >= 75) return { label: `✓ Verified`, className: 'badge-verified',   color: '#16A34A' }
    if (s >= 40) return { label: `⚠ Unverified`, className: 'badge-unverified', color: '#D97706' }
    return              { label: `✗ Suspicious`, className: 'badge-suspicious', color: '#DC2626' }
  }

  const cfg = getConfig(score)
  const sizeClass = size === 'lg' ? 'text-xs px-3 py-1' : size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-0.5'

  return (
    <motion.div
      className="inline-flex flex-col gap-1"
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <div className="inline-flex items-center gap-1.5">
        <span className={`${cfg.className} ${sizeClass} font-semibold`}>
          {cfg.label} · {score}
        </span>
        {showWhy && breakdown && (
          <button
            onClick={() => setShowWhyOpen((v) => !v)}
            className="text-[10px] text-fs-muted hover:text-fs-green border border-fs-border rounded-full px-1.5 py-0.5 transition-colors"
          >
            Why?
          </button>
        )}
      </div>

      <AnimatePresence>
        {showWhyOpen && breakdown && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-fs-bg border border-fs-border rounded-lg p-2.5 text-[11px] text-fs-text-2 space-y-1">
              <p className="font-semibold text-fs-text mb-1.5">Score Breakdown:</p>
              {breakdown.sourceAuthority !== undefined && (
                <div className="flex justify-between">
                  <span className="text-fs-muted">Source Authority</span>
                  <span className="number-font font-semibold" style={{ color: cfg.color }}>+{breakdown.sourceAuthority}</span>
                </div>
              )}
              {breakdown.sentiment !== undefined && (
                <div className="flex justify-between">
                  <span className="text-fs-muted">Sentiment Analysis</span>
                  <span className="number-font font-semibold" style={{ color: cfg.color }}>+{breakdown.sentiment}</span>
                </div>
              )}
              {breakdown.crossVerification !== undefined && (
                <div className="flex justify-between">
                  <span className="text-fs-muted">Cross-Verification</span>
                  <span className="number-font font-semibold" style={{ color: cfg.color }}>+{breakdown.crossVerification}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-fs-border pt-1 mt-1">
                <span className="font-semibold text-fs-text">Total Score</span>
                <span className="number-font font-bold" style={{ color: cfg.color }}>{score}/100</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
