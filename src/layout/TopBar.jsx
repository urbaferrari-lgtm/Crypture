import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  CheckCheck,
  Menu,
  PieChart,
  Radio,
  Search,
  Settings,
  User,
} from 'lucide-react'
import { useMarket } from '../context/MarketContext'
import { formatCurrency, formatPercent } from '../utils/formatters'
import { NAV_ITEMS } from '../data/navigation'

export default function TopBar({ onOpenMobileMenu }) {
  const {
    allAssets,
    notifications,
    markAllNotificationsRead,
    settings,
    setSelectedAssetModal,
  } = useMarket()

  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const searchRef = useRef(null)
  const notifRef = useRef(null)
  const profileRef = useRef(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  const currentPage = useMemo(() => {
    return NAV_ITEMS.find((item) => item.path === location.pathname)?.label || 'Dashboard'
  }, [location.pathname])

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { assets: [], pages: [] }
    const assets = allAssets
      .filter(
        (a) =>
          a.symbol.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          (a.sector || a.category || '').toLowerCase().includes(q)
      )
      .slice(0, 6)
    const pages = NAV_ITEMS.filter((p) => p.label.toLowerCase().includes(q)).slice(0, 4)
    return { assets, pages }
  }, [allAssets, query])

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-800/70 bg-[#090e1c]/95 px-5 backdrop-blur-xl">
      {/* Left: Mobile Menu + Page Indicator */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-2 text-slate-300 hover:text-white lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden min-w-32 sm:block">
          <p className="text-[13px] text-slate-500">
            Crypto <span className="px-1.5 text-slate-700">/</span>
            <span className="font-medium text-slate-300"> {currentPage}</span>
          </p>
        </div>
      </div>

      {/* Center: Global Search */}
      <div ref={searchRef} className="relative mx-auto w-full max-w-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value)
              setSearchOpen(true)
            }}
            placeholder="Search"
            className="h-9 w-full rounded-md border border-slate-800/80 bg-[#0e1526] pl-9 pr-3 text-xs text-slate-100 placeholder-slate-600 outline-none transition focus:border-slate-700"
          />
        </div>

        {searchOpen && query.trim().length > 0 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950/98 p-2 shadow-2xl backdrop-blur-xl">
            {searchResults.assets.length === 0 && searchResults.pages.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-slate-400">
                No matching assets or modules for &ldquo;{query}&rdquo;
              </p>
            ) : (
              <>
                {searchResults.assets.length > 0 && (
                  <div className="mb-1">
                    <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Assets
                    </p>
                    {searchResults.assets.map((asset) => {
                      const pos = asset.change24h >= 0
                      return (
                        <button
                          key={asset.symbol}
                          type="button"
                          onClick={() => {
                            setSelectedAssetModal(asset)
                            setSearchOpen(false)
                            setQuery('')
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-slate-800/70"
                        >
                          <div>
                            <span className="text-sm font-semibold text-white">{asset.symbol}</span>
                            <span className="ml-2 text-xs text-slate-400">{asset.name}</span>
                          </div>
                          <div className="text-right font-mono-num text-xs">
                            <span className="font-semibold text-slate-100">
                              {formatCurrency(asset.price)}
                            </span>
                            <span className={`ml-2 ${pos ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {formatPercent(asset.change24h)}
                            </span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}

                {searchResults.pages.length > 0 && (
                  <div>
                    <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Modules
                    </p>
                    {searchResults.pages.map((page) => (
                      <button
                        key={page.path}
                        type="button"
                        onClick={() => {
                          navigate(page.path)
                          setSearchOpen(false)
                          setQuery('')
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-200 transition hover:bg-slate-800/70"
                      >
                        <page.icon className="h-3.5 w-3.5 text-blue-400" />
                        {page.label}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Right: Market Status, Notifications, User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Market Status Pill */}
        <div
          className="hidden items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs md:flex"
          title="Simulated Market Feed Status"
        >
          <Radio
            className={`h-3.5 w-3.5 text-emerald-400 ${
              settings.liveSimulation ? 'animate-pulse-soft' : ''
            }`}
          />
          <span className="font-medium text-emerald-300">
            {settings.liveSimulation ? 'Sim Feed Active' : 'Sim Feed Paused'}
          </span>
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-slate-300 transition hover:border-slate-700 hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="h-4.5 w-4.5" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-slate-700/80 bg-slate-950/98 p-3 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Market Alerts
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-400 hover:text-blue-300"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              </div>
              <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-2.5 text-xs ${
                      item.read
                        ? 'border-slate-800/60 bg-slate-900/40 text-slate-400'
                        : 'border-blue-500/30 bg-blue-500/10 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-white">{item.title}</p>
                      <span className="shrink-0 text-[10px] text-slate-400">{item.time}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 py-1.5 pl-2 pr-2.5 transition hover:border-slate-700"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-xs font-bold text-white">
              {settings.userName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold leading-tight text-white">{settings.userName}</p>
              <p className="text-[10px] leading-tight text-slate-400">Demo Account</p>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-slate-700/80 bg-slate-950/98 p-2 shadow-2xl backdrop-blur-xl">
              <div className="border-b border-slate-800 px-3 py-2">
                <p className="text-xs font-semibold text-white">{settings.userName}</p>
                <p className="text-[11px] text-slate-400">{settings.userRole}</p>
              </div>
              <div className="mt-1 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/portfolio')
                    setProfileOpen(false)
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/70"
                >
                  <PieChart className="h-3.5 w-3.5 text-blue-400" />
                  My Portfolio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/settings')
                    setProfileOpen(false)
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/70"
                >
                  <Settings className="h-3.5 w-3.5 text-purple-400" />
                  Profile &amp; Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/simulator')
                    setProfileOpen(false)
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800/70"
                >
                  <User className="h-3.5 w-3.5 text-emerald-400" />
                  Trading Simulator
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
