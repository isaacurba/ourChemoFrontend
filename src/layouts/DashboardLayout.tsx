import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Pill,
  PlusCircle,
  ShoppingCart,
  ReceiptText,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
} from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import { cn, getInitials } from '../utils/format'

interface NavItem {
  label: string
  to: string
  icon: typeof LayoutDashboard
  end?: boolean
  badge?: number
}

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [quickQuery, setQuickQuery] = useState('')

  const { session, logout } = useAuth()
  const { cartItemCount } = useAppData()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const navItems: NavItem[] = [
    { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
    { label: 'Inventory', to: '/medicines', icon: Pill, end: true },
    { label: 'Add Medicine', to: '/medicines/new', icon: PlusCircle },
    { label: 'Point of Sale', to: '/sales/new', icon: ShoppingCart, badge: cartItemCount || undefined },
    { label: 'Sales Lookup', to: '/sales', icon: ReceiptText, end: true },
    { label: 'Settings', to: '/settings', icon: Settings },
  ]

  const displayName = session?.fullName || session?.userName || 'Chemist'

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    const result = await logout()
    setLoggingOut(false)
    if (result.backendSynced) {
      toast.success('Signed out', 'Your chemist session has been ended.')
    } else {
      toast.info('Signed out locally', result.warning || 'Could not reach the backend to sync logout.')
    }
    navigate('/login', { replace: true })
  }

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = quickQuery.trim()
    if (!trimmed) {
      navigate('/medicines')
      return
    }
    navigate(`/medicines?mode=brand&q=${encodeURIComponent(trimmed)}`)
    setQuickQuery('')
    setSidebarOpen(false)
  }

  const pageTitle = (() => {
    const p = location.pathname
    if (p === '/') return 'Dashboard'
    if (p === '/medicines/new') return 'Add Medicine'
    if (p.startsWith('/medicines/')) return 'Medicine Details'
    if (p === '/medicines') return 'Inventory'
    if (p === '/sales/new') return 'Point of Sale'
    if (p.startsWith('/sales/')) return 'Sale Receipt'
    if (p === '/sales') return 'Sales Lookup'
    if (p === '/settings') return 'Settings'
    return 'Our Chemist'
  })()

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
        <NavLink to="/" onClick={() => setSidebarOpen(false)} className="focus:outline-none">
          <BrandLogo />
        </NavLink>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Workspace
        </p>
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        'h-[18px] w-[18px] shrink-0 transition-colors',
                        isActive ? 'text-teal-700' : 'text-slate-400 group-hover:text-slate-600',
                      )}
                    />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="tabular-nums rounded-full bg-teal-700 px-2 py-0.5 text-[11px] font-semibold text-white">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-xs font-bold text-white">
            {getInitials(displayName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
            <p className="truncate text-xs text-slate-500">@{session?.userName}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" />
          {loggingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          'no-print fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 bg-white transition-transform duration-200 ease-out lg:hidden',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {sidebarContent}
      </aside>

      {/* Desktop fixed sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200/90 bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Main content area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="truncate text-sm font-semibold text-slate-900 sm:hidden">
              {pageTitle}
            </span>
            <form onSubmit={handleQuickSearch} className="relative hidden w-72 sm:block md:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search medicines by brand name…"
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </form>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <NavLink
              to="/sales/new"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span
                className={cn(
                  'tabular-nums rounded-full px-1.5 py-0.5 text-[11px] font-bold',
                  cartItemCount > 0 ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-600',
                )}
              >
                {cartItemCount}
              </span>
            </NavLink>
            <div className="hidden h-5 w-px bg-slate-200 sm:block" />
            <NavLink
              to="/settings"
              className="hidden items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 sm:flex"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-800">@{session?.userName}</span>
            </NavLink>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 print-reset">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
