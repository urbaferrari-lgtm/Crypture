import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Eye, Plus, Star, Trash2 } from 'lucide-react'
import AssetBadge from '../components/AssetBadge'
import { SentimentBadge } from '../components/SentimentGauge'
import { useMarket } from '../context/MarketContext'
import { formatCompactCurrency, formatCurrency, formatPercent } from '../utils/formatters'

export default function WatchlistPage() {
  const { allAssets, assetsMap, watchlist, toggleWatchlist, setSelectedAssetModal } = useMarket()

  const [filterType, setFilterType] = useState('all')
  const [symbolToAdd, setSymbolToAdd] = useState('')

  const watchedAssets = useMemo(() => {
    return watchlist
      .map((sym) => assetsMap[sym])
      .filter(Boolean)
      .filter((asset) => filterType === 'all' || asset.type === filterType)
  }, [watchlist, assetsMap, filterType])

  const availableToAdd = useMemo(() => {
    return allAssets.filter((a) => !watchlist.includes(a.symbol))
  }, [allAssets, watchlist])

  function handleAddAsset() {
    const target = symbolToAdd || availableToAdd[0]?.symbol
    if (!target) return
    toggleWatchlist(target)
    setSymbolToAdd('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Saved Watchlist</h2>
          <p className="mt-0.5 text-sm text-slate-400">
            Track priority stocks and cryptocurrencies with automatic LocalStorage persistence.
          </p>
        </div>

        {/* Add Asset Control */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={symbolToAdd || availableToAdd[0]?.symbol || ''}
            onChange={(e) => setSymbolToAdd(e.target.value)}
            disabled={availableToAdd.length === 0}
            className="rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs font-medium text-white outline-none disabled:opacity-50"
          >
            {availableToAdd.length === 0 ? (
              <option value="">All demo assets watched</option>
            ) : (
              availableToAdd.map((a) => (
                <option key={a.symbol} value={a.symbol}>
                  {a.symbol} — {a.name} ({a.type.toUpperCase()})
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            onClick={handleAddAsset}
            disabled={availableToAdd.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            Add to Watchlist
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1 w-fit">
        {[
          { id: 'all', label: `All (${watchlist.length})` },
          { id: 'stock', label: 'Stocks' },
          { id: 'crypto', label: 'Crypto' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterType(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filterType === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Watchlist Cards */}
      {watchedAssets.length === 0 ? (
        <div className="fintech-card rounded-2xl p-10 text-center">
          <Star className="mx-auto mb-3 h-9 w-9 text-slate-600" />
          <p className="text-sm font-semibold text-slate-200">Your watchlist is empty</p>
          <p className="mt-1 text-xs text-slate-400">
            Select a stock or cryptocurrency above to start monitoring prices and daily changes.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {watchedAssets.map((asset) => {
            const pos = asset.change24h >= 0
            return (
              <div
                key={asset.symbol}
                onClick={() => setSelectedAssetModal(asset)}
                className="fintech-card fintech-card-hover cursor-pointer rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <AssetBadge
                    symbol={asset.symbol}
                    name={asset.name}
                    type={asset.type}
                    color={asset.color}
                    size="md"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleWatchlist(asset.symbol)
                    }}
                    className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400"
                    title="Remove from watchlist"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-4 flex items-baseline justify-between">
                  <p className="font-mono-num text-2xl font-bold text-white">
                    {formatCurrency(asset.price)}
                  </p>
                  <span
                    className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-0.5 font-mono-num text-xs font-semibold ${
                      pos ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    {pos ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    )}
                    {formatPercent(asset.change24h)}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                  <span className="text-slate-400">
                    MCap: <span className="font-mono-num text-slate-200">{formatCompactCurrency(asset.marketCap)}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <SentimentBadge score={asset.confidenceScore} />
                    <span className="inline-flex items-center gap-1 font-semibold text-blue-400">
                      <Eye className="h-3.5 w-3.5" />
                      Open
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
