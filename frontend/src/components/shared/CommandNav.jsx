import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Leaf, Search, Bell, ChevronDown, UserCircle2, LayoutDashboard, TrendingUp, Newspaper, Bot, Briefcase, Settings, LogOut } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore.js'
import MarketTicker from './MarketTicker.jsx'
import ContextDrawer from './ContextDrawer.jsx'

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { id: 'markets', label: 'Markets', icon: TrendingUp, path: '/markets' },
  { id: 'news', label: 'News', icon: Newspaper, path: '/news' },
  { id: 'ai', label: 'AI Assistant', icon: Bot, path: '/ai' },
  { id: 'portfolio', label: 'Portfolio', icon: Briefcase, path: '/portfolio' },
  { id: 'alerts', label: 'Alerts', icon: Bell, path: '/alerts' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
]

const roleMap = {
  retail: { label: 'Retail Investor', route: '/dashboard/retail' },
  advisor: { label: 'Financial Advisor', route: '/dashboard/advisor' },
  pm: { label: 'Portfolio Manager', route: '/dashboard/pm' },
}

export default function CommandNav({ role }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { role: storeRole, setRole, logout, user } = useAuthStore()
  const activeRole = role || storeRole
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerView, setDrawerView] = useState('context')
  const [showSearch, setShowSearch] = useState(false)
  const [showRoleMenu, setShowRoleMenu] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const unread = 3

  const activeTab = useMemo(() => {
    const p = location.pathname
    if (p.includes('/dashboard/pm')) return 'portfolio'
    if (p.includes('/dashboard/retail') || p.includes('/dashboard/advisor')) return 'dashboard'
    const m = tabs.find((t) => p.includes(`/${t.id}`))
    return m?.id || 'dashboard'
  }, [location.pathname])

  const switchRole = (r) => {
    setRole(r)
    setShowRoleMenu(false)
    navigate(roleMap[r].route)
  }

  const initials = user?.name
    ? user.name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase()
    : 'FS'

  const onTabClick = (id) => {
    if (id === 'dashboard') navigate(roleMap[activeRole]?.route || '/dashboard/retail')
    else navigate((roleMap[activeRole]?.route || '/dashboard/retail') + `/${id}`)
  }

  return (
    <>
      <header className="h-14 sticky top-0 z-50 bg-white border-b border-[#E2E8F0]">
        <div className="h-full px-4 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Leaf size={20} color="#16A34A" />
            <span className="display-font text-[16px] font-extrabold text-[#0F172A]">FinSight</span>
            <span className="display-font text-[16px] font-extrabold text-[#16A34A]">AI</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0]">v1.0</span>
          </div>

          <div className="flex-1 overflow-hidden mx-8">
            <MarketTicker />
          </div>

          <div className="flex items-center gap-2">
            <button className="w-9 h-9 rounded-md hover:bg-fs-bg flex items-center justify-center" onClick={() => setShowSearch(true)}>
              <Search size={17} />
            </button>
            <button
              className="relative w-9 h-9 rounded-md hover:bg-fs-bg flex items-center justify-center"
              onClick={() => { setDrawerView('notifications'); setDrawerOpen(true) }}
            >
              <Bell size={17} />
              {unread > 0 && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500" />}
            </button>

            <div className="relative">
              <button
                className="inline-flex items-center gap-1 text-[13px] px-3 py-1.5 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A]"
                onClick={() => setShowRoleMenu((v) => !v)}
              >
                {roleMap[activeRole]?.label || 'Retail Investor'} <ChevronDown size={13} />
              </button>
              {showRoleMenu && (
                <div className="absolute right-0 top-10 bg-white border border-fs-border rounded-xl shadow-md w-44 z-50">
                  {Object.keys(roleMap).map((r) => (
                    <button key={r} className="w-full text-left px-3 py-2 text-[12px] hover:bg-fs-bg" onClick={() => switchRole(r)}>
                      {roleMap[r].label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button className="w-9 h-9 rounded-full bg-[#16A34A] text-white text-[14px] font-semibold" onClick={() => setShowUserMenu((v) => !v)}>
                {initials}
              </button>
              {showUserMenu && (
                <div className="absolute right-0 top-11 bg-white border border-fs-border rounded-xl shadow-md w-40 z-50 overflow-hidden">
                  <button className="w-full text-left px-3 py-2 text-[12px] hover:bg-fs-bg flex items-center gap-2"><UserCircle2 size={13} />Profile</button>
                  <button className="w-full text-left px-3 py-2 text-[12px] hover:bg-fs-bg flex items-center gap-2"><Settings size={13} />Settings</button>
                  <button className="w-full text-left px-3 py-2 text-[12px] hover:bg-red-50 text-red-600 flex items-center gap-2" onClick={() => { logout(); navigate('/login') }}>
                    <LogOut size={13} />Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="h-11 bg-white border-b-2 border-[#F0FDF4] overflow-x-auto">
        <div className="h-full px-4 flex items-center">
          <div className="flex items-center whitespace-nowrap">
            {tabs.map((t) => {
              const Icon = t.icon
              const active = t.id === activeTab
              return (
                <button
                  key={t.id}
                  onClick={() => onTabClick(t.id)}
                  className={`relative px-4 py-2 text-[13px] transition-all duration-150 flex items-center gap-1.5 ${
                    active ? 'text-[#16A34A] bg-[#F0FDF4] rounded-full border-b-2 border-[#16A34A]' : 'text-[#64748B] hover:bg-[#F8FAFB]'
                  }`}
                >
                  <Icon size={14} />
                  {t.label}
                </button>
              )
            })}
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse-green" />
            <span className="text-[#16A34A] font-medium">Live</span>
            <span className="text-[#64748B] ml-2">Updated 2m ago</span>
          </div>
        </div>
      </div>

      <ContextDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} view={drawerView} />

      {showSearch && (
        <div className="fixed inset-0 z-[60] bg-black/20 flex items-start justify-center pt-20" onClick={() => setShowSearch(false)}>
          <div className="w-[560px] bg-white border border-fs-border rounded-xl shadow-xl p-4" onClick={(e) => e.stopPropagation()}>
            <input className="input-field" placeholder="Search commands, stocks, pages..." autoFocus />
            <div className="mt-3 text-[12px] text-fs-muted">Recent: HDFC Bank, RBI repo rate, Portfolio risk alerts</div>
          </div>
        </div>
      )}
    </>
  )
}
