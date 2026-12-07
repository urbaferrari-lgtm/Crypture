import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Search, Star } from 'lucide-react'
import PriceChart from '../components/PriceChart'
import { useMarket } from '../context/MarketContext'
import { generatePriceSeries } from '../data/marketData'
import { formatCompactCurrency, formatCompactSupply, formatCurrency, formatPercent } from '../utils/formatters'

export default function CryptoMarketPage() {
  const { cryptos, isInWatchlist, toggleWatchlist, setSelectedAssetModal } = useMarket()
  const [selectedSymbol, setSelectedSymbol] = useState('BTC')
  const [timeframe, setTimeframe] = useState('1M')
  const [searchQuery, setSearchQuery] = useState('')
  const [trendFilter, setTrendFilter] = useState('all')
  const [sortBy, setSortBy] = useState('marketCap')
  const [sortDir, setSortDir] = useState('desc')

  const activeCoin = useMemo(
    () => cryptos.find((coin) => coin.symbol === selectedSymbol) || cryptos[0],
    [cryptos, selectedSymbol]
  )

  const chartSeries = useMemo(
    () => generatePriceSeries(activeCoin.price, activeCoin.change24h, timeframe, activeCoin.seed, activeCoin.volatility),
    [activeCoin, timeframe]
  )

  const filteredCryptos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const list = cryptos.filter((coin) => {
      const matchesText = !query || coin.symbol.toLowerCase().includes(query) || coin.name.toLowerCase().includes(query)
      const matchesFilter =
        trendFilter === 'all' ||
        (trendFilter === 'gainers' && coin.change24h >= 0) ||
        (trendFilter === 'losers' && coin.change24h < 0) ||
        (trendFilter === 'watchlist' && isInWatchlist(coin.symbol))
      return matchesText && matchesFilter
    })
    return [...list].sort((a, b) => {
      const difference = (a[sortBy] || 0) - (b[sortBy] || 0)
      return sortDir === 'desc' ? -difference : difference
    })
  }, [cryptos, searchQuery, trendFilter, sortBy, sortDir, isInWatchlist])

  function handleSort(field) {
    if (sortBy === field) setSortDir((direction) => direction === 'desc' ? 'asc' : 'desc')
    else {
      setSortBy(field)
      setSortDir('desc')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <h2 className="text-[15px] font-semibold text-slate-100">Top Assets in the Market</h2>
        <div className="hidden items-center gap-1.5 sm:flex">
          <button type="button" onClick={() => setTrendFilter('all')} className="rounded-md border border-slate-800/70 bg-[#111827] px-3 py-1.5 text-xs text-slate-300">24h</button>
          <button type="button" onClick={() => setTrendFilter('gainers')} className="rounded-md border border-slate-800/70 bg-[#111827] px-3 py-1.5 text-xs text-slate-300">Gainers</button>
          <button type="button" onClick={() => setSortDir((direction) => direction === 'desc' ? 'asc' : 'desc')} className="rounded-md border border-slate-800/70 bg-[#111827] px-3 py-1.5 text-xs text-slate-300">
            {sortDir === 'desc' ? 'Desc' : 'Asc'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cryptos.slice(0, 4).map((coin) => (
          <button
            key={coin.symbol}
            type="button"
            onClick={() => setSelectedSymbol(coin.symbol)}
            className={`fintech-card rounded-xl p-4 text-left transition ${selectedSymbol === coin.symbol ? 'border-slate-600/30' : 'hover:border-slate-600/20'}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold" style={{ backgroundColor: `${coin.color}22`, color: coin.color }}>
                  {coin.symbol.slice(0, 1)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-200">{coin.name}</p>
                  <p className="text-[10px] text-slate-600">{coin.symbol}</p>
                </div>
              </div>
              <span className="text-slate-600">↗</span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-2">
              <p className="font-mono-num text-lg font-semibold text-slate-100">{formatCurrency(coin.price)}</p>
              <p className={`font-mono-num text-[10px] ${coin.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {coin.change24h >= 0 ? '↗' : '↘'} {formatPercent(coin.change24h)}
              </p>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="fintech-card min-w-0 rounded-xl p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-100">All Market Assets</h3>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search"
                  className="h-8 w-36 rounded-md border border-slate-800/70 bg-[#0d1423] pl-8 pr-2 text-xs text-slate-200 outline-none"
                />
              </div>
              <select value={trendFilter} onChange={(event) => setTrendFilter(event.target.value)} className="h-8 rounded-md border border-slate-800/70 bg-[#0d1423] px-2 text-xs text-slate-400 outline-none">
                <option value="all">Filter</option>
                <option value="gainers">Gainers</option>
                <option value="losers">Losers</option>
                <option value="watchlist">Watchlist</option>
              </select>
              <button type="button" className="h-8 rounded-md border border-slate-800/70 bg-[#0d1423] px-2.5 text-xs text-slate-400">USD</button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/70 text-[10px] uppercase tracking-wider text-slate-600">
                  <th className="pb-2.5 font-semibold">Token</th>
                  <th className="cursor-pointer pb-2.5 text-right font-semibold" onClick={() => handleSort('price')}>Price</th>
                  <th className="cursor-pointer pb-2.5 text-right font-semibold" onClick={() => handleSort('change24h')}>24h</th>
                  <th className="cursor-pointer pb-2.5 text-right font-semibold" onClick={() => handleSort('marketCap')}>Market Cap</th>
                  <th className="cursor-pointer pb-2.5 text-right font-semibold" onClick={() => handleSort('volume24h')}>Volume</th>
                  <th className="pb-2.5 text-right font-semibold">Supply</th>
                  <th className="pb-2.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {filteredCryptos.map((coin) => {
                  const positive = coin.change24h >= 0
                  const watched = isInWatchlist(coin.symbol)
                  return (
                    <tr key={coin.symbol} onClick={() => setSelectedSymbol(coin.symbol)} className={`cursor-pointer ${selectedSymbol === coin.symbol ? 'bg-[#111827]' : 'hover:bg-slate-900/40'}`}>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold" style={{ backgroundColor: `${coin.color}22`, color: coin.color }}>
                            {coin.symbol.slice(0, 1)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-200">{coin.name}</p>
                            <p className="text-[10px] text-slate-600">{coin.symbol}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-right font-mono-num font-semibold text-slate-200">{formatCurrency(coin.price)}</td>
                      <td className={`py-3 text-right font-mono-num ${positive ? 'text-emerald-400' : 'text-rose-400'}`}>{formatPercent(coin.change24h)}</td>
                      <td className="py-3 text-right font-mono-num text-slate-400">{formatCompactCurrency(coin.marketCap)}</td>
                      <td className="py-3 text-right font-mono-num text-slate-400">{formatCompactCurrency(coin.volume24h)}</td>
                      <td className="py-3 text-right font-mono-num text-slate-400">{formatCompactSupply(coin.circulatingSupply, coin.symbol)}</td>
                      <td className="py-3 text-right">
                        <button type="button" onClick={(event) => { event.stopPropagation(); toggleWatchlist(coin.symbol) }} className={`rounded-md border p-1.5 ${watched ? 'border-amber-500/30 text-amber-400' : 'border-slate-800 text-slate-600 hover:text-slate-300'}`} aria-label={`Toggle ${coin.name} watchlist`}>
                          <Star className={`h-3.5 w-3.5 ${watched ? 'fill-amber-400' : ''}`} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filteredCryptos.length === 0 && <p className="py-10 text-center text-xs text-slate-500">No assets matched your search.</p>}
          </div>
        </div>

        <aside className="fintech-card h-fit rounded-xl p-4">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold" style={{ backgroundColor: `${activeCoin.color}22`, color: activeCoin.color }}>
                {activeCoin.symbol.slice(0, 1)}
              </div>
              <p className="text-sm font-semibold text-slate-100">{activeCoin.name} <span className="text-slate-600">⌄</span></p>
            </div>
            <button type="button" onClick={() => toggleWatchlist(activeCoin.symbol)} className="text-[10px] text-slate-400">
              Watchlist <span className={isInWatchlist(activeCoin.symbol) ? 'ml-1 text-emerald-400' : 'ml-1 text-slate-600'}>{isInWatchlist(activeCoin.symbol) ? '●' : '○'}</span>
            </button>
          </div>

          <div className="flex items-end justify-between py-4">
            <p className="font-mono-num text-xl font-semibold text-slate-100">{formatCurrency(activeCoin.price)}</p>
            <p className={`font-mono-num text-xs ${activeCoin.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {activeCoin.change24h >= 0 ? <ArrowUpRight className="inline h-3 w-3" /> : <ArrowDownRight className="inline h-3 w-3" />}
              {formatPercent(activeCoin.change24h)}
            </p>
          </div>

          <PriceChart data={chartSeries} timeframe={timeframe} onTimeframeChange={setTimeframe} positive={activeCoin.change24h >= 0} height={190} showTimeframes={false} />

          <div className="mt-4 border-t border-slate-800/60 pt-3">
            <h4 className="mb-3 text-xs font-semibold text-slate-300">Information Details</h4>
            <div className="space-y-2.5 text-[11px]">
              <div className="flex justify-between"><span className="text-slate-600">Market Cap</span><span className="font-mono-num text-slate-300">{formatCompactCurrency(activeCoin.marketCap)}</span></div>
              <div className="flex justify-between"><span className="text-slate-600">Volume</span><span className="font-mono-num text-slate-300">{formatCompactCurrency(activeCoin.volume24h)}</span></div>
              <div className="flex justify-between"><span className="text-slate-600">Circulating Supply</span><span className="font-mono-num text-slate-300">{formatCompactSupply(activeCoin.circulatingSupply, activeCoin.symbol)}</span></div>
            </div>
            <button type="button" onClick={() => setSelectedAssetModal(activeCoin)} className="mt-4 h-9 w-full rounded-md border border-slate-700/70 bg-slate-800/40 text-xs font-semibold text-slate-200 hover:border-slate-600">View Asset Details</button>
          </div>
        </aside>
      </div>
    </div>
  )
}
