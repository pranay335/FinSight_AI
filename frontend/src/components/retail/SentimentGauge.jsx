import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts'

/* ── helpers ────────────────────────────────────────── */
function getLabel(score) {
  if (score >= 65) return { text: 'BULLISH',  color: '#16A34A' }
  if (score >= 40) return { text: 'CAUTIOUS', color: '#D97706' }
  return                   { text: 'BEARISH',  color: '#DC2626' }
}

// Convert 0-100 score to angle on the semicircle.
// startAngle=180 → endAngle=0  means left→right.
// score 0 = leftmost (180°), score 100 = rightmost (0°)
function scoreToAngle(score) {
  return 180 - (score / 100) * 180
}

/* ── Component ──────────────────────────────────────── */
export default function SentimentGauge({ score = 74, articleCount = 847 }) {
  const { text: label, color } = getLabel(score)

  // needle angle in SVG coords (0° = right, 90° = down)
  // our semicircle: left (bearing 180°) = bearish, right (0°) = bullish
  // score → needle bearing (in standard math) = 180 - score/100*180
  const bearing = 180 - (score / 100) * 180   // 180 (left) → 0 (right)
  const needleRad = (bearing * Math.PI) / 180
  const cx = 100; const cy = 100; const r = 70
  const nx = cx + r * Math.cos(needleRad)
  const ny = cy - r * Math.sin(needleRad)   // SVG y increases downward

  /* RadialBarChart data — three coloured background bands */
  const bgData = [
    { name: 'bullish',  value: 100, fill: '#DCFCE7' },
    { name: 'cautious', value: 66,  fill: '#FEF3C7' },
    { name: 'bearish',  value: 33,  fill: '#FEE2E2' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '8px 0 4px' }}>

      {/* ── Gauge using SVG directly (more control than Recharts for semicircle) ── */}
      <div style={{ position: 'relative', width: 240, height: 130 }}>
        <svg viewBox="0 0 200 110" style={{ width: '100%', height: '100%' }} overflow="visible">
          <defs>
            {/* Three-zone gradient: red → amber → green */}
            <linearGradient id="gaugeArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%"   stopColor="#EF4444" />
              <stop offset="33%"  stopColor="#EF4444" />
              <stop offset="34%"  stopColor="#F59E0B" />
              <stop offset="66%"  stopColor="#F59E0B" />
              <stop offset="67%"  stopColor="#16A34A" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
          </defs>

          {/* ── Track (grey base) ── */}
          <path
            d="M 15 100 A 85 85 0 0 1 185 100"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={18}
            strokeLinecap="round"
          />

          {/* ── Coloured arc ── */}
          <path
            d="M 15 100 A 85 85 0 0 1 185 100"
            fill="none"
            stroke="url(#gaugeArcGrad)"
            strokeWidth={18}
            strokeLinecap="round"
          />

          {/* ── Score arc overlay (white mask from right to show only filled portion) ── */}
          {/* We use a clip technique: draw a white fat arc from the score point to the right */}
          {score < 100 && (
            <path
              d="M 15 100 A 85 85 0 0 1 185 100"
              fill="none"
              stroke="#F8FAFB"
              strokeWidth={20}
              strokeLinecap="butt"
              strokeDasharray={`${267}`}
              strokeDashoffset={`${(score / 100) * 267}`}
              style={{ transformOrigin: '100px 100px', transform: 'scaleX(-1)' }}
            />
          )}

          {/* ── Needle ── */}
          <line
            x1={cx} y1={cy}
            x2={nx} y2={ny}
            stroke="#0F172A"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          {/* Needle pivot */}
          <circle cx={cx} cy={cy} r={5} fill="#0F172A" />
          <circle cx={cx} cy={cy} r={2.5} fill="white" />

          {/* ── Zone labels ── */}
          <text x="14"  y="115" fontSize="8" fill="#EF4444" textAnchor="middle" fontWeight="700">Bearish</text>
          <text x="100" y="115" fontSize="8" fill="#F59E0B" textAnchor="middle" fontWeight="700">Cautious</text>
          <text x="186" y="115" fontSize="8" fill="#16A34A" textAnchor="middle" fontWeight="700">Bullish</text>
        </svg>
      </div>

      {/* ── Centre label ── */}
      <p style={{
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontWeight: 800,
        fontSize: 28,
        color,
        marginTop: 6,
        letterSpacing: '0.02em',
      }}>
        {label}
      </p>
      <p style={{
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 13,
        color: '#334155',
        fontWeight: 600,
        marginTop: 2,
      }}>
        {score}/100
      </p>

      {/* ── Dot legend row ── */}
      <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
        {[
          { color: '#EF4444', label: 'Bearish' },
          { color: '#F59E0B', label: 'Cautious' },
          { color: '#16A34A', label: 'Bullish' },
        ].map(({ color: c, label: l }) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }} />
            <span style={{ fontSize: 11, color: '#64748B', fontWeight: 500 }}>{l}</span>
          </div>
        ))}
      </div>

      {/* ── Article count subtext ── */}
      <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 8, textAlign: 'center' }}>
        Based on {articleCount.toLocaleString('en-IN')} articles from the last 6 hours
      </p>
    </div>
  )
}
