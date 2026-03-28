import { useQuery } from '@tanstack/react-query'
import { useMarketStore } from '../stores/marketStore.js'

export function useMarketData() {
  const {
    nifty50, nifty50Change, sensex, sensexChange, bankNifty, bankNiftyChange, lastUpdated, updateMarket,
  } = useMarketStore()

  const { isLoading } = useQuery({
    queryKey: ['market'],
    queryFn: async () => {
      const rand = (base) => +(base + (Math.random() - 0.5) * base * 0.001).toFixed(2)
      const payload = {
        nifty50: rand(22450),
        nifty50Change: +(0.4 + Math.random() * 1.2).toFixed(1),
        sensex:  rand(74200),
        sensexChange: +(0.3 + Math.random() * 1.1).toFixed(1),
        bankNifty: rand(48100),
        bankNiftyChange: +((Math.random() - 0.3) * 1.4).toFixed(1),
      }
      updateMarket(payload)
      return payload
    },
    refetchInterval: 60_000,
  })

  return {
    nifty50,
    nifty50Change,
    sensex,
    sensexChange,
    bankNifty,
    bankNiftyChange,
    isLoading,
    lastUpdated,
  }
}
