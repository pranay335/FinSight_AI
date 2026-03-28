import { correlationMatrix, correlationTickers } from '../../data/mockData.js'

function descriptor(v) {
  if (v >= 0.75) return 'High correlation'
  if (v >= 0.35) return 'Moderate correlation'
  return 'Low correlation (good for diversification)'
}

function cellColor(v) {
  const t = (v + 1) / 2
  const r = Math.round(30 + t * 190)
  const g = Math.round(40 + (1 - Math.abs(v)) * 180)
  const b = Math.round(200 - t * 170)
  return `rgb(${r}, ${g}, ${b})`
}

export default function CorrelationMatrix() {
  return (
    <div className="bg-white border border-fs-border rounded-2xl p-6 h-full">
      <h2 className="display-font text-[16px] font-bold text-fs-text">Portfolio Correlation Matrix</h2>

      <div className="mt-3 overflow-x-auto">
        <div className="min-w-[420px]">
          <div className="grid" style={{ gridTemplateColumns: `80px repeat(${correlationTickers.length}, minmax(0, 1fr))`, gap: 4 }}>
            <div />
            {correlationTickers.map((t) => (
              <div key={`h-${t}`} className="text-[10px] text-[#334155] -rotate-45 origin-left whitespace-nowrap">{t}</div>
            ))}
            {correlationTickers.map((rowName, r) => (
              <div key={`row-${rowName}`} className="contents">
                <div key={`r-${rowName}`} className="text-[10px] text-[#334155] flex items-center">{rowName}</div>
                {correlationTickers.map((colName, c) => {
                  const val = correlationMatrix[r][c]
                  return (
                    <div
                      key={`${rowName}-${colName}`}
                      title={`${rowName} × ${colName}: ${val.toFixed(2)} — ${descriptor(val)}`}
                      className="h-8 rounded border border-[#E2E8F0] flex items-center justify-center number-font text-[9px]"
                      style={{ background: cellColor(val), color: Math.abs(val) > 0.6 ? '#fff' : '#0F172A' }}
                    >
                      {val.toFixed(2)}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <span className="inline-flex items-center text-[12px] font-semibold px-3 py-1 rounded-full bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0]">
          Diversification Score: 78/100 — Good
        </span>
        <p className="text-[11px] text-fs-muted mt-1">
          Most holdings have low-to-moderate correlation — good portfolio diversification across sectors.
        </p>
      </div>
    </div>
  )
}
