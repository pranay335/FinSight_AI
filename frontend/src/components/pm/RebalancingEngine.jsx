import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { rebalancingSuggestions } from '../../data/mockData.js'
import { usePortfolioStore } from '../../stores/portfolioStore.js'

const fmtAmount = (n) => `₹${(n / 100000).toFixed(1)}L`

export default function RebalancingEngine() {
  const macroPulseTick = usePortfolioStore((s) => s.macroPulseTick)

  const cards = useMemo(() => rebalancingSuggestions.map((s, idx) => {
    const overweight = s.type === 'overweight'
    const current = overweight ? 16 - idx : 4 + idx
    const target = overweight ? current - Math.min(5, Math.abs(s.deviation)) : current + Math.min(5, Math.abs(s.deviation))
    return { ...s, overweight, current, target }
  }), [])

  return (
    <div className="bg-white border border-fs-border rounded-2xl p-6 h-full">
      <div className="flex items-center justify-between">
        <h2 className="display-font text-[16px] font-bold text-fs-text">Rebalancing Suggestions</h2>
        <span className="text-[10px] font-bold px-3 py-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] text-[#16A34A]">AI-Powered</span>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {cards.map((s) => (
          <motion.div
            key={s.sector}
            animate={macroPulseTick > 0 ? { borderColor: ['#16A34A', '#BBF7D0', '#16A34A'] } : {}}
            transition={{ duration: 1.1 }}
            className="bg-[#F8FAFB] rounded-[10px] p-4 border border-fs-border"
            style={{ borderLeft: `4px solid ${s.overweight ? '#DC2626' : '#16A34A'}` }}
          >
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-semibold text-fs-text">{s.sector}</p>
              <span
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                style={{
                  background: s.overweight ? '#FEF2F2' : '#F0FDF4',
                  color: s.overweight ? '#DC2626' : '#16A34A',
                }}
              >
                {s.overweight ? `Overweight +${Math.abs(s.deviation)}%` : `Underweight −${Math.abs(s.deviation)}%`}
              </span>
            </div>
            <p className="text-[13px] text-fs-text-2 mt-1">
              {s.overweight ? 'Reduce exposure by ' : 'Increase exposure by '}{fmtAmount(s.amount)}
            </p>

            <div className="h-[40px] mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: 'Current', value: s.current, color: '#2563EB' },
                    { name: 'Target', value: s.target, color: '#16A34A' },
                  ]}
                  layout="vertical"
                  margin={{ top: 2, right: 14, bottom: 2, left: 46 }}
                >
                  <XAxis type="number" hide domain={[0, Math.max(s.current, s.target) + 4]} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: '#64748B' }} width={44} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {[
                      { color: '#2563EB' },
                      { color: '#16A34A' },
                    ].map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 flex gap-3">
        <button className="btn-primary flex-1 py-2.5 text-[13px] font-semibold">Apply All Suggestions</button>
        <button className="btn-ghost flex-1 py-2.5 text-[13px] font-semibold">Export Report</button>
      </div>
    </div>
  )
}
