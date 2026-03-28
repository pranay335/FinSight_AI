import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import Tooltip from '../ui/tooltip.jsx'
import { riskMetrics as riskMetricsData } from '../../data/mockData.js'

const metricsConfig = [
  {
    id: 'sharpe',
    label: 'Sharpe Ratio',
    value: '1.42',
    change: '↑ +0.08 vs last month',
    changeColor: '#16A34A',
    tooltip: 'Risk-adjusted return. Higher is better. Above 1.0 is considered good.',
    stroke: '#16A34A',
    data: [1.08, 1.12, 1.18, 1.21, 1.3, 1.36, 1.42],
  },
  {
    id: 'beta',
    label: 'Portfolio Beta',
    value: '0.87',
    change: '↓ Lower than market',
    changeColor: '#16A34A',
    tooltip: 'Measures portfolio sensitivity to market moves. Below 1.0 = less volatile than Nifty 50.',
    stroke: '#2563EB',
    data: [0.95, 0.93, 0.91, 0.9, 0.89, 0.88, 0.87],
  },
  {
    id: 'var',
    label: 'VaR (95%, 1D)',
    value: '₹2.4L',
    change: 'Maximum expected daily loss',
    changeColor: '#64748B',
    tooltip: "Value at Risk: 95% chance your daily loss won't exceed this amount.",
    stroke: '#D97706',
    data: [2.1, 2.5, 2.2, 2.6, 2.3, 2.8, 2.4],
  },
  {
    id: 'drawdown',
    label: 'Max Drawdown',
    value: '−8.3%',
    change: 'Peak to trough · 90 days',
    changeColor: '#D97706',
    tooltip: 'Largest peak-to-trough decline in 90 days. Lower % is better.',
    stroke: '#DC2626',
    data: [-2.1, -3.9, -6.2, -8.3, -6.8, -6.1, -8.3],
  },
]

const fetchRiskMetrics = async () => riskMetricsData

export default function RiskMetrics() {
  useQuery({ queryKey: ['riskMetrics'], queryFn: fetchRiskMetrics })

  return (
    <motion.div
      className="flex gap-4"
      variants={{ animate: { transition: { staggerChildren: 0.08 } } }}
      initial="initial"
      animate="animate"
    >
      {metricsConfig.map((item) => (
        <motion.div
          key={item.id}
          variants={{
            initial: { opacity: 0, scale: 0.97, y: 8 },
            animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className="flex-1 bg-white border border-fs-border rounded-2xl p-5"
          style={{ borderTop: '3px solid #D97706' }}
        >
          <Tooltip content={item.tooltip}>
            <div className="w-full">
              <p className="text-[12px] text-fs-muted uppercase tracking-[0.08em] font-semibold">{item.label}</p>
              <p className="number-font text-[28px] font-bold text-fs-text leading-none mt-2">{item.value}</p>
              <p className="text-[13px] mt-1" style={{ color: item.changeColor }}>{item.change}</p>
              <div className="w-[60px] h-[28px] mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={item.data.map((v, i) => ({ i, v }))}>
                    <Line type="monotone" dataKey="v" stroke={item.stroke} strokeWidth={2} dot={false} isAnimationActive />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Tooltip>
        </motion.div>
      ))}
    </motion.div>
  )
}
