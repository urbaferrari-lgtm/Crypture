import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight, BrainCircuit, Repeat, Star, X } from 'lucide-react'
import { useMarket } from '../context/MarketContext'
import { generatePriceSeries } from '../data/marketData'
import { formatCompactCurrency, formatCompactSupply, formatCurrency, formatPercent } from '../utils/formatters'
import AssetBadge from './AssetBadge'
import PriceChart from './PriceChart'
import { SentimentBadge } from './SentimentGauge'

export default function AssetDetailModal() {
  const { selectedAssetModal, setSelectedAssetModal, assetsMap, isInWatchlist, toggleWatchlist } =
    useMarket()
  const [timeframe, setTimeframe] = useState('1M')
  const navigate = useNavigate()

  const liveAsset = selectedAssetModal ? assetsMap[selectedAssetModal.symbol] || selectedAssetModal : null

  const chartData = useMemo(() => {
    if (!liveAsset) return []
    return generatePriceSeries(
      liveAsset.price,
      liveAsset.change24h,
      timeframe,
      liveAsset.seed,
      liveAsset.volatility
    )
  }, [liveAsset, timeframe])

  if (!liveAsset) return null

  const positive = liveAsset.change24h >= 0
  const watched = isInWatchlist(liveAsset.symbol)

  function handleNavigate(path) {
    setSelectedAssetModal(null)
    navigate(path, { state: { selectedSymbol: liveAsset.symbol } })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => setSelectedAssetModal(null)}
    >
      <div
        className="fintech-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700/60 p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <AssetBadge
              symbol={liveAsset.symbol}
              name={liveAsset.name}
              type={liveAsset.type}
              color={liveAsset.color}
              size="lg"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleWatchlist(liveAsset.symbol)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                watched
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${watched ? 'fill-amber-400 text-amber-400' : ''}`} />
              {watched ? 'In Watchlist' : 'Watchlist'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedAssetModal(null)}
              className="rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-slate-400 hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">
              {liveAsset.sector || liveAsset.category}
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="font-mono-num text-3xl font-extrabold text-white">
                {formatCurrency(liveAsset.price)}
              </span>
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-0.5 font-mono-num text-xs font-semibold ${
                  positive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                {formatPercent(liveAsset.change24h)} (24h)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Confidence:</span>
            <span className="font-mono-num text-sm font-bold text-white">{liveAsset.confidenceScore}/100</span>
            <SentimentBadge score={liveAsset.confidenceScore} />
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4">
          <PriceChart
            data={chartData}
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            positive={positive}
            height={250}
            title={`${liveAsset.symbol} Simulated Price Action`}
            subtitle="Illustrative demo market series"
          />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-3">
            <p className="text-[11px] text-slate-400">Market Cap</p>
            <p className="mt-1 font-mono-num text-sm font-bold text-white">
              {formatCompactCurrency(liveAsset.marketCap)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-3">
            <p className="text-[11px] text-slate-400">24h Volume</p>
            <p className="mt-1 font-mono-num text-sm font-bold text-white">
              {formatCompactCurrency(liveAsset.volume24h)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-3">
            <p className="text-[11px] text-slate-400">24h High / Low</p>
            <p className="mt-1 font-mono-num text-xs font-semibold text-slate-200">
              {formatCurrency(liveAsset.high24h)} / {formatCurrency(liveAsset.low24h)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-3">
            <p className="text-[11px] text-slate-400">
              {liveAsset.type === 'crypto' ? 'Circulating Supply' : 'P/E Ratio (Demo)'}
            </p>
            <p className="mt-1 font-mono-num text-sm font-bold text-white">
              {liveAsset.type === 'crypto'
                ? formatCompactSupply(liveAsset.circulatingSupply, liveAsset.symbol)
                : `${liveAsset.peRatio}x`}
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">{liveAsset.description}</p>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={() => handleNavigate('/predictor')}
            className="inline-flex items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/15 px-4 py-2 text-xs font-semibold text-purple-200 transition hover:bg-purple-500/25"
          >
            <BrainCircuit className="h-4 w-4" />
            Predict {liveAsset.symbol} Up / Down
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('/simulator')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500"
          >
            <Repeat className="h-4 w-4" />
            Trade {liveAsset.symbol} in Simulator
          </button>
        </div>
      </div>
    </div>
  )
}
