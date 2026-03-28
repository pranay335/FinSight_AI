import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { sectorPerformance } from '../../data/mockData.js'

const SECTORS = ['IT','Banking','Auto','Pharma','FMCG','Energy','Metals','Realty','Infra','Telecom','Media']
const TIMEFRAMES = ['1D','1W','1M','3M']

/* ── inline colour scale: red(−5) → grey(0) → green(+5) */
function perfToColor(val) {
  const v = Math.max(-5, Math.min(5, val))
  if (v >= 0) {
    const t = v / 5
    const r = Math.round(240 - t * (240 - 22))
    const g = Math.round(240 - t * (240 - 163))
    const b = Math.round(240 - t * (240 - 74))
    return `rgb(${r},${g},${b})`
  } else {
    const t = -v / 5
    const r = Math.round(240 + t * (220 - 240))
    const g = Math.round(240 - t * 240)
    const b = Math.round(240 - t * 240)
    return `rgb(${Math.round(240 + t*(220-240))},${Math.round(240-t*190)},${Math.round(240-t*190)})`
  }
}

function perfToColorFull(val) {
  const v = Math.max(-5, Math.min(5, val))
  if (v === 0) return '#E2E8F0'
  if (v > 0) {
    const t = v / 5
    return `rgb(${Math.round(240*(1-t)+22*t)},${Math.round(240*(1-t)+163*t)},${Math.round(240*(1-t)+74*t)})`
  } else {
    const t = (-v) / 5
    return `rgb(${Math.round(240*(1-t)+220*t)},${Math.round(240*(1-t)+50*t)},${Math.round(240*(1-t)+50*t)})`
  }
}

function textColor(val) {
  return Math.abs(val) >= 2 ? '#fff' : '#334155'
}

export default function SectorHeatmap() {
  const [tooltip, setTooltip] = useState(null)

  // Build lookup: sector → { 1D, 1W, 1M, 3M }
  const lookup = {}
  sectorPerformance.forEach((row) => { lookup[row.sector] = row })

  return (
    <div style={{ position: 'relative' }}>
      {/* Column headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `120px repeat(${TIMEFRAMES.length}, 1fr)`,
        gap: 3,
        marginBottom: 4,
      }}>
        <div />
        {TIMEFRAMES.map((tf) => (
          <div key={tf} style={{
            textAlign: 'center', fontSize: 11, fontWeight: 600,
            color: '#64748B', letterSpacing: '0.05em',
          }}>
            {tf}
          </div>
        ))}
      </div>

      {/* Rows */}
      {SECTORS.map((sector, si) => {
        const row = lookup[sector]
        return (
          <motion.div
            key={sector}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: si * 0.04, duration: 0.25 }}
            style={{
              display: 'grid',
              gridTemplateColumns: `120px repeat(${TIMEFRAMES.length}, 1fr)`,
              gap: 3,
              marginBottom: 3,
            }}
          >
            {/* Sector label */}
            <div style={{
              fontSize: 12, color: '#334155', fontWeight: 500,
              display: 'flex', alignItems: 'center',
              paddingRight: 8,
            }}>
              {sector}
            </div>

            {/* Cells */}
            {TIMEFRAMES.map((tf) => {
              const val = row?.[tf] ?? 0
              const bg = perfToColorFull(val)
              const tc = textColor(val)
              const key = `${sector}-${tf}`
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: si * 0.04 + TIMEFRAMES.indexOf(tf) * 0.01, duration: 0.2 }}
                  onMouseEnter={(e) => {
                    const r = e.currentTarget.getBoundingClientRect()
                    setTooltip({ sector, tf, val, x: r.left, y: r.top })
                  }}
                  onMouseLeave={() => setTooltip(null)}
                  style={{
                    background: bg,
                    borderRadius: 4,
                    padding: '5px 4px',
                    textAlign: 'center',
                    fontSize: 10,
                    fontFamily: '"JetBrains Mono", monospace',
                    fontWeight: 600,
                    color: tc,
                    cursor: 'default',
                    userSelect: 'none',
                    transition: 'filter 150ms',
                  }}
                  whileHover={{ filter: 'brightness(0.88)', transition: { duration: 0.1 } }}
                >
                  {val > 0 ? '+' : ''}{val.toFixed(1)}%
                </motion.div>
              )
            })}
          </motion.div>
        )
      })}

      {/* Colour legend */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 16 }}>
        <div style={{
          width: 200, height: 8, borderRadius: 4,
          background: 'linear-gradient(to right, #DC2626, #E2E8F0, #16A34A)',
        }} />
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          width: 200, marginTop: 4, fontSize: 10, color: '#64748B',
        }}>
          <span>−5%</span><span>0%</span><span>+5%</span>
        </div>
      </div>

      {/* Tooltip */}
      <AnimatePresence>
        {tooltip && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: tooltip.y - 44,
              left: tooltip.x,
              background: '#0F172A',
              color: '#fff',
              fontSize: 11,
              borderRadius: 6,
              padding: '5px 10px',
              pointerEvents: 'none',
              zIndex: 9999,
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
            }}
          >
            {tooltip.sector}: {tooltip.val > 0 ? '+' : ''}{tooltip.val.toFixed(1)}% ({tooltip.tf})
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
