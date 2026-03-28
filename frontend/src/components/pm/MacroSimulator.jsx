import { useEffect, useMemo, useState } from 'react'
import Slider from '../ui/slider.jsx'
import { usePortfolioStore } from '../../stores/portfolioStore.js'

const baseSectors = ['Financials', 'IT', 'Energy', 'FMCG', 'Telecom', 'Healthcare', 'Auto', 'Cash']

function calcImpacts(rateBps, cpiShift) {
  return baseSectors.map((sector, i) => {
    const sensitivity = [0.8, 0.6, 0.4, 0.3, 0.5, 0.2, 0.7, 0.1][i]
    const impact = Number(((-rateBps / 100) * sensitivity + (-cpiShift) * (0.35 + i * 0.03)).toFixed(1))
    return { sector, impact }
  })
}

export default function MacroSimulator() {
  const [rateBps, setRateBps] = useState(0)
  const [cpiShift, setCpiShift] = useState(0)
  const { triggerMacroPulse, openPmDrawer } = usePortfolioStore()

  const impacts = useMemo(() => calcImpacts(rateBps, cpiShift), [rateBps, cpiShift])
  const maxAbs = Math.max(...impacts.map((d) => Math.abs(d.impact)), 1)

  useEffect(() => {
    triggerMacroPulse()
  }, [rateBps, cpiShift, triggerMacroPulse])

  return (
    <div className="bg-white border border-fs-border rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="display-font text-[16px] font-bold text-fs-text">Macro Scenario Simulator</h2>
          <p className="text-[12px] text-fs-muted mt-1">Simulate how macro changes affect your portfolio</p>
        </div>
        <span className="text-[10px] font-bold px-3 py-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]">Experimental</span>
      </div>

      <div className="mt-5">
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-[13px] font-medium text-fs-muted">RBI Rate Change</label>
            <span className="number-font text-[12px] px-2 py-1 rounded-md bg-[#F8FAFB] border border-fs-border text-fs-text">{rateBps > 0 ? `+${rateBps}` : rateBps} bps</span>
          </div>
          <Slider value={[rateBps]} min={-100} max={100} step={25} onValueChange={(v) => setRateBps(v[0])} fillClassName={rateBps > 0 ? 'bg-[#DC2626]' : 'bg-[#16A34A]'} />
        </div>

        <div className="mt-5">
          <div className="flex justify-between items-center mb-1">
            <label className="text-[13px] font-medium text-fs-muted">CPI Inflation Shift</label>
            <span className="number-font text-[12px] px-2 py-1 rounded-md bg-[#F8FAFB] border border-fs-border text-fs-text">{cpiShift > 0 ? `+${cpiShift}` : cpiShift}%</span>
          </div>
          <Slider value={[cpiShift]} min={-2} max={4} step={0.5} onValueChange={(v) => setCpiShift(v[0])} fillClassName={cpiShift > 0 ? 'bg-[#DC2626]' : 'bg-[#16A34A]'} />
        </div>
      </div>

      <div className="mt-5 border border-fs-border rounded-xl p-3 bg-[#FCFDFD]">
        <div className="space-y-2">
          {impacts.map((d) => {
            const w = `${(Math.abs(d.impact) / maxAbs) * 48}%`
            return (
              <div key={d.sector} className="flex items-center gap-2">
                <div className="w-24 text-[11px] text-[#334155]">{d.sector}</div>
                <div className="relative flex-1 h-5 bg-[#F1F5F9] rounded overflow-hidden">
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#CBD5E1]" />
                  <div
                    className="absolute top-0 bottom-0"
                    style={{
                      width: w,
                      left: d.impact >= 0 ? '50%' : `calc(50% - ${w})`,
                      background: d.impact >= 0 ? '#16A34A' : '#DC2626',
                      transition: 'width 400ms ease, left 400ms ease',
                    }}
                  />
                </div>
                <div className="w-12 text-right text-[11px] text-fs-text-2">{d.impact > 0 ? '+' : ''}{d.impact}%</div>
              </div>
            )
          })}
        </div>
      </div>

      <button
        className="btn-primary w-full mt-4 py-2.5 text-[13px] font-semibold"
        onClick={() =>
          openPmDrawer(
            'Macro Scenario Analysis',
            `Scenario Summary\n\nRBI rate change: ${rateBps > 0 ? '+' : ''}${rateBps} bps\nCPI shift: ${cpiShift > 0 ? '+' : ''}${cpiShift}%\n\nTop impact sectors:\n${impacts.slice().sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact)).slice(0, 3).map((x) => `• ${x.sector}: ${x.impact > 0 ? '+' : ''}${x.impact}%`).join('\n')}\n\nRecommendation: rebalance defensives if negative macro shock persists.`
          )
        }
      >
        Analyze full scenario
      </button>
    </div>
  )
}
