import { create } from 'zustand'

export const usePortfolioStore = create((set) => ({
  holdings: [],
  riskMetrics: {
    sharpe: 1.42,
    beta: 0.87,
    var95: 240000,
    maxDrawdown: -8.3,
  },
  alerts: [],
  rebalancingSuggestions: [],
  macroPulseTick: 0,
  pmDrawer: { open: false, title: '', content: '' },

  setHoldings: (holdings) => set({ holdings }),
  setAlerts: (alerts) => set({ alerts }),
  setSuggestions: (rebalancingSuggestions) => set({ rebalancingSuggestions }),
  updateRiskMetrics: (metrics) => set((s) => ({ riskMetrics: { ...s.riskMetrics, ...metrics } })),
  triggerMacroPulse: () => set((s) => ({ macroPulseTick: s.macroPulseTick + 1 })),
  openPmDrawer: (title, content) => set({ pmDrawer: { open: true, title, content } }),
  closePmDrawer: () => set((s) => ({ pmDrawer: { ...s.pmDrawer, open: false } })),
}))
