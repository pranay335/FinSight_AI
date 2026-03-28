import { create } from 'zustand'

export const useMarketStore = create((set) => ({
  nifty50: 22450,
  nifty50Change: 0.8,
  sensex: 74200,
  sensexChange: 0.7,
  bankNifty: 48100,
  bankNiftyChange: 0.5,
  lastUpdated: new Date(),

  updateMarket: (data) => set({ ...data, lastUpdated: new Date() }),
}))
