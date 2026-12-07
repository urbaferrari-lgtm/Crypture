import { useState } from 'react'
import { CheckCircle2, Database, RotateCcw, Save, Sliders, User } from 'lucide-react'
import { useMarket } from '../context/MarketContext'

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    resetToFreshAccount,
    restoreDemoAccount,
    resetWatchlist,
  } = useMarket()

  const [userName, setUserName] = useState(settings.userName)
  const [userRole, setUserRole] = useState(settings.userRole)
  const [userEmail, setUserEmail] = useState(settings.userEmail)
  const [statusMessage, setStatusMessage] = useState('')

  function showToast(msg) {
    setStatusMessage(msg)
    setTimeout(() => setStatusMessage(''), 3500)
  }

  function handleSaveProfile(e) {
    e.preventDefault()
    updateSettings({
      userName: userName.trim() || 'Alex Mercer',
      userRole: userRole.trim() || 'Quant Portfolio Analyst',
      userEmail: userEmail.trim() || 'alex.mercer@marketpulse.demo',
    })
    showToast('Profile settings saved to LocalStorage.')
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Terminal Settings</h2>
        <p className="mt-0.5 text-sm text-slate-400">
          Configure user profile, simulated live market feed behavior, and local demo persistence.
        </p>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile Settings */}
        <form onSubmit={handleSaveProfile} className="fintech-card rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-4.5 w-4.5 text-blue-400" />
            <h3 className="text-base font-semibold text-white">User Profile</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Display Name</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Role / Desk Title</label>
              <input
                type="text"
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Demo Email</label>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-blue-500/60"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:from-blue-500 hover:to-indigo-500"
            >
              <Save className="h-3.5 w-3.5" />
              Save Profile
            </button>
          </div>
        </form>

        {/* Simulation & Preferences */}
        <div className="fintech-card space-y-5 rounded-2xl p-5">
          <div className="flex items-center gap-2">
            <Sliders className="h-4.5 w-4.5 text-purple-400" />
            <h3 className="text-base font-semibold text-white">Simulation Preferences</h3>
          </div>

          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/50 p-3.5">
              <div>
                <p className="text-xs font-semibold text-white">Simulated Live Price Ticks</p>
                <p className="text-[11px] text-slate-400">
                  Apply gentle micro-fluctuations to demo stock and crypto prices every few seconds
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.liveSimulation}
                onChange={(e) => {
                  updateSettings({ liveSimulation: e.target.checked })
                  showToast(`Simulated live ticks ${e.target.checked ? 'enabled' : 'paused'}.`)
                }}
                className="h-4 w-4 accent-blue-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/50 p-3.5">
              <div>
                <p className="text-xs font-semibold text-white">Market Alerts &amp; Notifications</p>
                <p className="text-[11px] text-slate-400">
                  Display simulated alert badges in the top navigation bar
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.priceAlertsEnabled}
                onChange={(e) => {
                  updateSettings({ priceAlertsEnabled: e.target.checked })
                  showToast('Alert preference updated.')
                }}
                className="h-4 w-4 accent-purple-500"
              />
            </label>
          </div>

          {/* LocalStorage Reset Controls */}
          <div className="border-t border-slate-800 pt-4">
            <div className="mb-3 flex items-center gap-2">
              <Database className="h-4 w-4 text-emerald-400" />
              <h4 className="text-sm font-semibold text-white">Local Demo Data Management</h4>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  resetToFreshAccount()
                  showToast('Trading simulator reset to $10,000.00 cash with empty holdings.')
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/50 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to $10,000 Fresh Account
              </button>

              <button
                type="button"
                onClick={() => {
                  restoreDemoAccount()
                  showToast('Demo starter portfolio and transactions restored.')
                }}
                className="rounded-xl border border-purple-500/35 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25"
              >
                Restore Demo Portfolio
              </button>

              <button
                type="button"
                onClick={() => {
                  resetWatchlist()
                  showToast('Watchlist restored to default symbols.')
                }}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Reset Watchlist
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
