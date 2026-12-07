import { NavLink } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Hexagon,
  X,
} from 'lucide-react'
import { useMarket } from '../context/MarketContext'
import { NAV_ITEMS } from '../data/navigation'
import { formatCurrency } from '../utils/formatters'

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { cashBalance, totalAccountValue } = useMarket()
  const groups = [
    {
      label: 'MAIN WALLET',
      items: NAV_ITEMS.filter((item) => ['/portfolio', '/watchlist', '/'].includes(item.path)),
    },
    {
      label: 'GROWTH',
      items: NAV_ITEMS.filter((item) => ['/stocks', '/crypto', '/sentiment', '/predictor'].includes(item.path)),
    },
    {
      label: 'INSIGHT',
      items: NAV_ITEMS.filter((item) => ['/news', '/simulator', '/exchange'].includes(item.path)),
    },
    {
      label: 'TOOLS',
      items: NAV_ITEMS.filter((item) => ['/settings'].includes(item.path)),
    },
  ]

  const navContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/70 px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-600/50 bg-slate-800/60">
              <Hexagon className="h-5 w-5 text-slate-100" />
            </div>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-white">
                  Cryp<span className="text-slate-300">ture</span>
                </p>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="hidden rounded-lg border border-slate-800 bg-slate-900/70 p-1 text-slate-400 transition hover:border-slate-700 hover:text-white lg:inline-flex"
              aria-label="Toggle sidebar"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav className="mt-3 px-3">
          {groups.map((group) => (
            <div key={group.label} className="mb-4">
              {(!collapsed || isMobile) && (
                <p className="mb-1.5 px-2 text-[9px] font-semibold tracking-[0.18em] text-slate-600">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map(({ label, path, icon: Icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    end={path === '/'}
                    onClick={() => isMobile && setMobileOpen(false)}
                    className={({ isActive }) =>
                      `group flex h-9 items-center gap-3 rounded-md px-2.5 text-[13px] font-medium transition-all ${
                        isActive
                          ? 'border-l-2 border-blue-500 bg-[#121a2d] text-white'
                          : 'text-slate-500 hover:bg-slate-800/30 hover:text-slate-200'
                      }`
                    }
                    title={collapsed && !isMobile ? label : undefined}
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-slate-100' : 'text-slate-500'}`} />
                        {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Virtual Desk Footer */}
      {(!collapsed || isMobile) && (
        <div className="m-3 rounded-2xl border border-slate-800/90 bg-slate-900/75 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Virtual Desk
            </span>
            <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
              DEMO
            </span>
          </div>
          <p className="mt-1.5 font-mono-num text-base font-bold text-white">
            {formatCurrency(totalAccountValue)}
          </p>
          <p className="mt-0.5 font-mono-num text-[11px] text-slate-400">
            Cash: <span className="text-emerald-400">{formatCurrency(cashBalance)}</span>
          </p>
        </div>
      )}
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-800/70 bg-[#090e1c] transition-all duration-200 lg:block ${
          collapsed ? 'w-[74px]' : 'w-[238px]'
        }`}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 border-r border-slate-800 bg-[#080d1a]">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
