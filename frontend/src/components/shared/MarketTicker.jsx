import { useMarketData } from '../../hooks/useMarketData.js'

const fmt = (n) => n.toLocaleString('en-IN')

export default function MarketTicker() {
  const { nifty50, nifty50Change, sensex, sensexChange, bankNifty, bankNiftyChange } = useMarketData()

  const indices = [
    { label: 'NIFTY 50', value: nifty50, change: nifty50Change },
    { label: 'SENSEX', value: sensex, change: sensexChange },
    { label: 'BANK NIFTY', value: bankNifty, change: bankNiftyChange },
  ]
  const loop = [...indices, ...indices]

  return (
    <div className="overflow-hidden flex-1 mx-8">
      <div className="flex gap-6 whitespace-nowrap w-max animate-marquee hover:[animation-play-state:paused]">
        {loop.map((idx, i) => {
          const pos = idx.change >= 0
          return (
            <div
              key={i}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8FAFB] border border-[#E2E8F0] rounded-full"
            >
              <span className="text-[11px] text-fs-muted">{idx.label}</span>
              <span className="number-font text-[12px] text-fs-text font-semibold">{fmt(idx.value)}</span>
              <span className={`number-font text-[12px] ${pos ? 'text-fs-green' : 'text-fs-danger'}`}>
                {pos ? '▲' : '▼'} {pos ? '+' : ''}{Math.abs(idx.change)}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
