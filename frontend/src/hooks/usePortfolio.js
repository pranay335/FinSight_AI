import { useQuery } from '@tanstack/react-query'
import { portfolioHoldings, riskMetrics, rebalancingSuggestions, portfolioAlerts } from '../data/mockData.js'
import { usePortfolioStore } from '../stores/portfolioStore.js'

export function usePortfolio() {
  const {
    setHoldings, setAlerts, setSuggestions, updateRiskMetrics,
  } = usePortfolioStore()

  const { data, isLoading } = useQuery({
    queryKey: ['portfolio'],
    queryFn: async () => {
      const payload = {
        holdings: portfolioHoldings,
        riskMetrics,
        rebalancingSuggestions,
        alerts: portfolioAlerts,
      }
      setHoldings(payload.holdings)
      setAlerts(payload.alerts)
      setSuggestions(payload.rebalancingSuggestions)
      updateRiskMetrics(payload.riskMetrics)
      return payload
    },
    staleTime: 60_000,
  })

  return {
    holdings: data?.holdings ?? [],
    riskMetrics: data?.riskMetrics ?? null,
    alerts: data?.alerts ?? [],
    rebalancingSuggestions: data?.rebalancingSuggestions ?? [],
    isLoading,
  }
}
