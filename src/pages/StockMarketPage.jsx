import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Search, Star, TrendingDown, TrendingUp } from 'lucide-react'
import AssetBadge from '../components/AssetBadge'
import PriceChart from '../components/PriceChart'
import { SentimentBadge } from '../components/SentimentGauge'
import { useMarket } from '../context/MarketContext'
import { generatePriceSeries } from '../data/marketData'
import { generateAIPrediction } from '../utils/calculations'
import { formatCompactCurrency, formatCurrency, formatPercent } from '../utils/formatters'

export default function StockMarketPage() {
  const { stocks, isInWatchlist, toggleWatchlist, setSelectedAssetModal } = useMarket()

  const [selectedSymbol, setSelectedSymbol] = useState('NVDA')
  const [timeframe, setTimeframe] = useState('1M')
  const [searchQuery, setSearchQuery] = useState('')
  const [trendFilter, setTrendFilter] = useState('all')

  const activeStock = useMemo(
    () => stocks.find((s) => s.symbol === selectedSymbol) || stocks[0],
    [stocks, selectedSymbol]
  )

  const chartSeries = useMemo(
    () =>
      generatePriceSeries(
        activeStock.price,
        activeStock.change24h,
        timeframe,
        activeStock.seed,
        activeStock.volatility
      ),
    [activeStock, timeframe]
  )

  const gainers = useMemo(
    () => [...stocks].filter((s) => s.change24h >= 0).sort((a, b) => b.change24h - a.change24h).slice(0, 3),
    [stocks]
  )
  const losers = useMemo(
    () => [...stocks].sort((a, b) => a.change24h - b.change24h).slice(0, 3),
    [stocks]
  )

  const filteredStocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return stocks.filter((s) => {
      const matchesText =
        !q ||
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q)
      const matchesTrend =
        trendFilter === 'all' ||
        (trendFilter === 'gainers' && s.change24h >= 0) ||
        (trendFilter === 'losers' && s.change24h < 0)
      return matchesText && matchesTrend
    })
  }, [stocks, searchQuery, trendFilter])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Stock Market Intelligence</h2>
        <p className="mt-0.5 text-sm text-slate-400">
          Simulated US large-cap equities with multi-timeframe interactive charts and sentiment confidence.
        </p>
      </div>

      {/* Top Interactive Chart + Gainers/Losers */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="fintech-card rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <AssetBadge
              symbol={activeStock.symbol}
              name={`${activeStock.name} • ${activeStock.sector}`}
              color={activeStock.color}
              size="lg"
            />
            <div className="text-right">
              <p className="font-mono-num text-2xl font-extrabold text-white">
                {formatCurrency(activeStock.price)}
              </p>
              <p
                className={`inline-flex items-center font-mono-num text-xs font-semibold ${
                  activeStock.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {activeStock.change24h >= 0 ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                )}
                {formatPercent(activeStock.change24h)} (24h)
              </p>
            </div>
          </div>

          <PriceChart
            data={chartSeries}
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            positive={activeStock.change24h >= 0}
            height={280}
            title={`${activeStock.symbol} Interactive Chart`}
            subtitle={`Market Cap ${formatCompactCurrency(activeStock.marketCap)} • Vol ${formatCompactCurrency(activeStock.volume24h)}`}
          />
        </div>

        <div className="space-y-4">
          {/* Top Gainers */}
          <div className="fintech-card rounded-2xl p-4">
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">Stock Top Gainers</h3>
            </div>
            <div className="space-y-2">
              {gainers.map((s) => (
                <button
                  key={s.symbol}
                  type="button"
                  onClick={() => setSelectedSymbol(s.symbol)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-800/70 bg-slate-900/40 px-3 py-2 text-left transition hover:border-emerald-500/40"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{s.symbol}</p>
                    <p className="text-[11px] text-slate-400">{s.name}</p>
                  </div>
                  <div className="text-right font-mono-num text-xs">
                    <p className="font-semibold text-white">{formatCurrency(s.price)}</p>
                    <p className="text-emerald-400">{formatPercent(s.change24h)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Top Losers */}
          <div className="fintech-card rounded-2xl p-4">
            <div className="mb-3 flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-rose-400" />
              <h3 className="text-sm font-semibold text-white">Underperformers / Movers</h3>
            </div>
            <div className="space-y-2">
              {losers.map((s) => {
                const pos = s.change24h >= 0
                return (
                  <button
                    key={s.symbol}
                    type="button"
                    onClick={() => setSelectedSymbol(s.symbol)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800/70 bg-slate-900/40 px-3 py-2 text-left transition hover:border-rose-500/40"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{s.symbol}</p>
                      <p className="text-[11px] text-slate-400">{s.name}</p>
                    </div>
                    <div className="text-right font-mono-num text-xs">
                      <p className="font-semibold text-white">{formatCurrency(s.price)}</p>
                      <p className={pos ? 'text-emerald-400' : 'text-rose-400'}>
                        {formatPercent(s.change24h)}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Controls + Equities Table */}
      <div className="fintech-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticker, company, or sector..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950/70 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500/60"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
            {[
              { id: 'all', label: 'All Stocks' },
              { id: 'gainers', label: 'Gainers' },
              { id: 'losers', label: 'Decliners' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTrendFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  trendFilter === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="pb-3 font-semibold">Company</th>
                <th className="pb-3 font-semibold">Sector</th>
                <th className="pb-3 font-semibold text-right">Price</th>
                <th className="pb-3 font-semibold text-right">24h Change</th>
                <th className="pb-3 font-semibold text-right">Market Cap</th>
                <th className="pb-3 font-semibold text-right">Trading Volume</th>
                <th className="pb-3 font-semibold text-center">AI Signal (7D)</th>
                <th className="pb-3 font-semibold text-center">Sentiment</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredStocks.map((stock) => {
                const pos = stock.change24h >= 0
                const watched = isInWatchlist(stock.symbol)
                const isSelected = stock.symbol === activeStock.symbol
                const pred = generateAIPrediction(stock, '7d')
                const isUp = pred?.direction === 'UP'
                return (
                  <tr
                    key={stock.symbol}
                    onClick={() => setSelectedSymbol(stock.symbol)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-blue-500/10' : 'hover:bg-slate-900/50'
                    }`}
                  >
                    <td className="py-3.5 pr-3">
                      <AssetBadge symbol={stock.symbol} name={stock.name} color={stock.color} size="sm" />
                    </td>
                    <td className="py-3.5 text-slate-300">{stock.sector}</td>
                    <td className="py-3.5 text-right font-mono-num font-semibold text-white">
                      {formatCurrency(stock.price)}
                    </td>
                    <td
                      className={`py-3.5 text-right font-mono-num font-semibold ${
                        pos ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatPercent(stock.change24h)}
                    </td>
                    <td className="py-3.5 text-right font-mono-num text-slate-300">
                      {formatCompactCurrency(stock.marketCap)}
                    </td>
                    <td className="py-3.5 text-right font-mono-num text-slate-300">
                      {formatCompactCurrency(stock.volume24h)}
                    </td>
                    <td className="py-3.5 text-center">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-num text-[11px] font-bold ${
                          isUp ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {isUp ? 'UP ↑' : 'DOWN ↓'} {isUp ? pred?.upProbability : pred?.downProbability}%
                      </span>
                    </td>
                    <td className="py-3.5 text-center">
                      <SentimentBadge score={stock.confidenceScore} />
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => toggleWatchlist(stock.symbol)}
                          className={`rounded-lg border p-1.5 transition ${
                            watched
                              ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                              : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                          }`}
                          title="Toggle Watchlist"
                        >
                          <Star className={`h-3.5 w-3.5 ${watched ? 'fill-amber-400' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedAssetModal(stock)}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-blue-500/50 hover:text-white"
                        >
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filteredStocks.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">
              No stocks matched your search filter.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
