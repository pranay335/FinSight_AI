import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: null,
  role: 'retail',
  selectedRole: 'retail',
  isAuthenticated: false,

  login: (user, role = 'retail') => {
    localStorage.setItem('finsight_token', 'demo-token-' + Date.now())
    set({ user, role, selectedRole: role, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('finsight_token')
    set({ user: null, role: 'retail', selectedRole: 'retail', isAuthenticated: false })
  },

  setRole: (role) => set({ role, selectedRole: role }),
}))
