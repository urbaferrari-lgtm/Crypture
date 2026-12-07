import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bitcoin,
  BrainCircuit,
  Flame,
  Gauge,
  Globe2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import AssetBadge from '../components/AssetBadge'
import PriceChart from '../components/PriceChart'
import { SentimentBadge, SentimentGauge } from '../components/SentimentGauge'
import StatCard from '../components/StatCard'
import { useMarket } from '../context/MarketContext'
import { GLOBAL_MARKET_STATS } from '../data/marketData'
import { GLOBAL_SENTIMENT } from '../data/sentimentData'
import { generateAIPrediction, generatePortfolioGrowthSeries } from '../utils/calculations'
import {
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
  formatTimestamp,
} from '../utils/formatters'

export default function DashboardPage() {
  const {
    allAssets,
    stocks,
    cryptos,
    portfolioSummary,
    totalAccountValue,
    cashBalance,
    transactions,
    setSelectedAssetModal,
  } = useMarket()

  const [portfolioTimeframe, setPortfolioTimeframe] = useState('1M')

  const topGainers = useMemo(
    () => [...allAssets].sort((a, b) => b.change24h - a.change24h).slice(0, 4),
    [allAssets]
  )

  const topLosers = useMemo(
    () => [...allAssets].sort((a, b) => a.change24h - b.change24h).slice(0, 4),
    [allAssets]
  )

  const trendingCryptos = useMemo(
    () => [...cryptos].sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h)).slice(0, 5),
    [cryptos]
  )

  const portfolioSeries = useMemo(
    () =>
      generatePortfolioGrowthSeries(
        totalAccountValue,
        portfolioSummary.totalInvested + cashBalance,
        portfolioTimeframe
      ).map((pt) => ({ label: pt.label, price: pt.value })),
    [totalAccountValue, portfolioSummary.totalInvested, cashBalance, portfolioTimeframe]
  )

  const avgStockChange = useMemo(
    () => stocks.reduce((acc, s) => acc + s.change24h, 0) / stocks.length,
    [stocks]
  )
  const avgCryptoChange = useMemo(
    () => cryptos.reduce((acc, c) => acc + c.change24h, 0) / cryptos.length,
    [cryptos]
  )

  const stockPredictions = useMemo(
    () => stocks.slice(0, 6).map((s) => generateAIPrediction(s, '7d')).filter(Boolean),
    [stocks]
  )

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Market Intelligence Overview</h2>
          <p className="mt-0.5 text-sm text-slate-400">
            Unified simulated snapshot across equities, digital assets, sentiment, and virtual portfolio.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/simulator"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:from-blue-500 hover:to-indigo-500"
          >
            Launch Trade Simulator
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/predictor"
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/35 bg-purple-500/15 px-4 py-2 text-xs font-semibold text-purple-200 transition hover:bg-purple-500/25"
          >
            AI Stock &amp; Crypto Predictor
          </Link>
        </div>
      </div>

      {/* Top 6 KPI Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Market Capitalization"
          value={formatCompactCurrency(GLOBAL_MARKET_STATS.totalMarketCap)}
          change={GLOBAL_MARKET_STATS.marketCapChange24h}
          subtitle="Demo Equities + Crypto"
          icon={Globe2}
          accent="blue"
        />
        <StatCard
          title="Total Trading Volume (24h)"
          value={formatCompactCurrency(GLOBAL_MARKET_STATS.totalTradingVolume)}
          change={GLOBAL_MARKET_STATS.volumeChange24h}
          subtitle="Cross-market liquidity"
          icon={BarChart3}
          accent="purple"
        />
        <StatCard
          title="Bitcoin Dominance"
          value={`${GLOBAL_MARKET_STATS.btcDominance}%`}
          change={GLOBAL_MARKET_STATS.btcDominanceChange}
          subtitle={`Crypto Cap ${formatCompactCurrency(GLOBAL_MARKET_STATS.cryptoMarketCap)}`}
          icon={Bitcoin}
          accent="amber"
        />
        <StatCard
          title="Global Market Sentiment"
          value={`${GLOBAL_SENTIMENT.confidenceScore} / 100`}
          changeLabel={GLOBAL_SENTIMENT.label}
          subtitle={`${GLOBAL_SENTIMENT.bullishPct}% Bullish breadth`}
          icon={Gauge}
          accent="emerald"
        />
        <StatCard
          title="Total Portfolio Value"
          value={formatCurrency(totalAccountValue)}
          change={portfolioSummary.totalReturnPct}
          subtitle={`Cash ${formatCurrency(cashBalance)}`}
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          title="Daily Profit / Loss"
          value={`${portfolioSummary.totalDailyPnl >= 0 ? '+' : ''}${formatCurrency(portfolioSummary.totalDailyPnl)}`}
          change={portfolioSummary.dailyPnlPct}
          subtitle="24h holdings move"
          icon={Activity}
          accent={portfolioSummary.totalDailyPnl >= 0 ? 'emerald' : 'rose'}
        />
      </div>

      {/* Portfolio Performance Chart + Market Sentiment Indicator */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="fintech-card rounded-2xl p-5 xl:col-span-2">
          <PriceChart
            data={portfolioSeries}
            timeframe={portfolioTimeframe}
            onTimeframeChange={setPortfolioTimeframe}
            positive={portfolioSummary.unrealizedTotalPnl >= 0}
            height={280}
            title="Portfolio Performance"
            subtitle={`Holdings ${formatCurrency(portfolioSummary.totalHoldingsValue)} + Virtual Cash ${formatCurrency(cashBalance)}`}
          />
        </div>

        <div className="fintech-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Market Sentiment Indicator</h3>
              <Link to="/sentiment" className="text-xs font-medium text-blue-400 hover:text-blue-300">
                Deep Dive →
              </Link>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">Illustrative cross-asset confidence index</p>
          </div>

          <div className="my-4 flex justify-center">
            <SentimentGauge score={GLOBAL_SENTIMENT.confidenceScore} label={GLOBAL_SENTIMENT.label} />
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-emerald-400">Bullish</span>
                <span className="font-mono-num text-slate-200">{GLOBAL_SENTIMENT.bullishPct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-emerald-500" style={{ width: `${GLOBAL_SENTIMENT.bullishPct}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-amber-400">Neutral</span>
                <span className="font-mono-num text-slate-200">{GLOBAL_SENTIMENT.neutralPct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-amber-500" style={{ width: `${GLOBAL_SENTIMENT.neutralPct}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-rose-400">Bearish</span>
                <span className="font-mono-num text-slate-200">{GLOBAL_SENTIMENT.bearishPct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-rose-500" style={{ width: `${GLOBAL_SENTIMENT.bearishPct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stock Market Overview + Crypto Market Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Stock Market Overview */}
        <div className="fintech-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">Stock Market Overview</h3>
              <p className="text-xs text-slate-400">
                {stocks.length} tracked equities • Avg 24h:{' '}
                <span className={avgStockChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {formatPercent(avgStockChange)}
                </span>
              </p>
            </div>
            <Link to="/stocks" className="text-xs font-semibold text-blue-400 hover:text-blue-300">
              View All Stocks →
            </Link>
          </div>
          <div className="divide-y divide-slate-800/70">
            {stocks.slice(0, 5).map((stock) => {
              const pos = stock.change24h >= 0
              return (
                <button
                  key={stock.symbol}
                  type="button"
                  onClick={() => setSelectedAssetModal(stock)}
                  className="flex w-full items-center justify-between py-2.5 text-left transition hover:bg-slate-800/30 rounded-lg px-2"
                >
                  <AssetBadge symbol={stock.symbol} name={stock.name} color={stock.color} size="sm" />
                  <div className="text-right">
                    <p className="font-mono-num text-sm font-semibold text-white">
                      {formatCurrency(stock.price)}
                    </p>
                    <p className={`font-mono-num text-xs ${pos ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {formatPercent(stock.change24h)}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Crypto Market Overview */}
        <div className="fintech-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">Cryptocurrency Market Overview</h3>
              <p className="text-xs text-slate-400">
                {cryptos.length} tracked coins • Avg 24h:{' '}
                <span className={avgCryptoChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {formatPercent(avgCryptoChange)}
                </span>
              </p>
            </div>
            <Link to="/crypto" className="text-xs font-semibold text-purple-400 hover:text-purple-300">
              View All Crypto →
            </Link>
          </div>
          <div className="divide-y divide-slate-800/70">
            {cryptos.slice(0, 5).map((coin) => {
              const pos = coin.change24h >= 0
              return (
                <button
                  key={coin.symbol}
                  type="button"
                  onClick={() => setSelectedAssetModal(coin)}
                  className="flex w-full items-center justify-between py-2.5 text-left transition hover:bg-slate-800/30 rounded-lg px-2"
                >
                  <AssetBadge symbol={coin.symbol} name={coin.name} color={coin.color} size="sm" />
                  <div className="text-right">
                    <p className="font-mono-num text-sm font-semibold text-white">
                      {formatCurrency(coin.price)}
                    </p>
                    <p className={`font-mono-num text-xs ${pos ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {formatPercent(coin.change24h)}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* AI Stock Up / Down Signals Strip */}
      <div className="fintech-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-4.5 w-4.5 text-purple-400" />
            <div>
              <h3 className="text-base font-semibold text-white">
                Stock Up / Down AI Signals (7-Day Model)
              </h3>
              <p className="text-xs text-slate-400">
                Client-side OLS regression + EMA + RSI directional forecast across equities
              </p>
            </div>
          </div>
          <Link to="/predictor" className="text-xs font-semibold text-purple-400 hover:text-purple-300">
            Open Full Predictor &amp; Custom Input →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {stockPredictions.map((pred) => {
            const up = pred.direction === 'UP'
            return (
              <Link
                key={pred.symbol}
                to="/predictor"
                state={{ selectedSymbol: pred.symbol }}
                className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-3 transition hover:border-purple-500/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-xs font-bold text-white">{pred.symbol}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      up ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {up ? 'UP ↑' : 'DOWN ↓'}
                  </span>
                </div>
                <p className="mt-1.5 font-mono-num text-sm font-bold text-slate-100">
                  {formatCurrency(pred.predictedPrice)}
                </p>
                <p className={`mt-0.5 font-mono-num text-[11px] ${up ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {formatPercent(pred.expectedChangePct)} ({up ? pred.upProbability : pred.downProbability}% prob)
                </p>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Top Gainers, Top Losers, Trending Cryptos */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Top Gainers */}
        <div className="fintech-card rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2">
            <TrendingUp className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="text-base font-semibold text-white">Top Gainers</h3>
          </div>
          <div className="space-y-2.5">
            {topGainers.map((asset) => (
              <button
                key={asset.symbol}
                type="button"
                onClick={() => setSelectedAssetModal(asset)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-800/70 bg-slate-900/40 px-3 py-2.5 text-left transition hover:border-emerald-500/35"
              >
                <AssetBadge symbol={asset.symbol} name={asset.name} type={asset.type} color={asset.color} size="sm" />
                <div className="text-right font-mono-num">
                  <p className="text-xs font-semibold text-white">{formatCurrency(asset.price)}</p>
                  <p className="inline-flex items-center text-xs font-semibold text-emerald-400">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    {formatPercent(asset.change24h)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Top Losers */}
        <div className="fintech-card rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2">
            <TrendingDown className="h-4.5 w-4.5 text-rose-400" />
            <h3 className="text-base font-semibold text-white">Top Losers</h3>
          </div>
          <div className="space-y-2.5">
            {topLosers.map((asset) => {
              const pos = asset.change24h >= 0
              return (
                <button
                  key={asset.symbol}
                  type="button"
                  onClick={() => setSelectedAssetModal(asset)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-800/70 bg-slate-900/40 px-3 py-2.5 text-left transition hover:border-rose-500/35"
                >
                  <AssetBadge symbol={asset.symbol} name={asset.name} type={asset.type} color={asset.color} size="sm" />
                  <div className="text-right font-mono-num">
                    <p className="text-xs font-semibold text-white">{formatCurrency(asset.price)}</p>
                    <p
                      className={`inline-flex items-center text-xs font-semibold ${
                        pos ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {pos ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                      {formatPercent(asset.change24h)}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Trending Cryptocurrencies */}
        <div className="fintech-card rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2">
            <Flame className="h-4.5 w-4.5 text-amber-400" />
            <h3 className="text-base font-semibold text-white">Trending Cryptocurrencies</h3>
          </div>
          <div className="space-y-2.5">
            {trendingCryptos.map((coin) => {
              const pos = coin.change24h >= 0
              return (
                <button
                  key={coin.symbol}
                  type="button"
                  onClick={() => setSelectedAssetModal(coin)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-800/70 bg-slate-900/40 px-3 py-2 text-left transition hover:border-purple-500/35"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">
                      {coin.name} <span className="text-slate-400">({coin.symbol})</span>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Vol {formatCompactCurrency(coin.volume24h)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <SentimentBadge score={coin.confidenceScore} />
                    <span
                      className={`font-mono-num text-xs font-semibold ${
                        pos ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatPercent(coin.change24h)}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Recent Trading Activity */}
      <div className="fintech-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">Recent Trading Activity</h3>
            <p className="text-xs text-slate-400">Latest virtual orders executed in Trading Simulator</p>
          </div>
          <Link to="/simulator" className="text-xs font-semibold text-blue-400 hover:text-blue-300">
            Trade Now →
          </Link>
        </div>

        {transactions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
            No simulated transactions yet. Open the Trading Simulator to execute your first order.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 font-semibold">Time</th>
                  <th className="pb-2.5 font-semibold">Side</th>
                  <th className="pb-2.5 font-semibold">Asset</th>
                  <th className="pb-2.5 font-semibold text-right">Quantity</th>
                  <th className="pb-2.5 font-semibold text-right">Price</th>
                  <th className="pb-2.5 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {transactions.slice(0, 6).map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-900/40">
                    <td className="py-3 text-slate-400">{formatTimestamp(tx.timestamp)}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          tx.side === 'BUY'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {tx.side}
                      </span>
                    </td>
                    <td className="py-3 font-semibold text-white">
                      {tx.symbol} <span className="font-normal text-slate-400">({tx.name})</span>
                    </td>
                    <td className="py-3 text-right font-mono-num text-slate-200">{tx.quantity}</td>
                    <td className="py-3 text-right font-mono-num text-slate-300">
                      {formatCurrency(tx.price)}
                    </td>
                    <td className="py-3 text-right font-mono-num font-semibold text-white">
                      {formatCurrency(tx.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
