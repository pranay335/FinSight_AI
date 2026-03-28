import { create } from 'zustand'

export const useChatStore = create((set) => ({
  messages: [],
  isLoading: false,

  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setLoading: (isLoading) => set({ isLoading }),
  clearChat: () => set({ messages: [], isLoading: false }),
}))
