import { Info } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import AssetBadge from '../components/AssetBadge'
import { SentimentBadge, SentimentGauge } from '../components/SentimentGauge'
import { useMarket } from '../context/MarketContext'
import { GLOBAL_SENTIMENT, SENTIMENT_TREND_HISTORY } from '../data/sentimentData'
import { formatCurrency, formatPercent } from '../utils/formatters'

export default function MarketSentimentPage() {
  const { stocks, cryptos, setSelectedAssetModal } = useMarket()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          Stock Up Confidence &amp; Market Sentiment
        </h2>
        <p className="mt-0.5 text-sm text-slate-400">
          Cross-asset bullish/bearish positioning, confidence scores (0–100), and sentiment momentum curves.
        </p>
      </div>

      {/* Illustrative Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4 text-xs text-blue-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
        <p className="leading-relaxed">
          <span className="font-semibold text-white">Illustrative Demo Analytics:</span> All confidence
          scores (0–100) and sentiment classifications (<span className="font-medium">Strong Bullish</span>,{' '}
          <span className="font-medium">Bullish</span>, <span className="font-medium">Neutral</span>,{' '}
          <span className="font-medium">Bearish</span>, <span className="font-medium">Strong Bearish</span>)
          are generated using simulated demo datasets for educational visualization only and are not
          guaranteed predictions or financial advice.
        </p>
      </div>

      {/* Overall Breakdown + Trend Chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="fintech-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <h3 className="text-base font-semibold text-white">Overall Market Confidence</h3>
            <p className="text-xs text-slate-400">Aggregate simulated sentiment score</p>
          </div>

          <div className="my-5 flex justify-center">
            <SentimentGauge score={GLOBAL_SENTIMENT.confidenceScore} label={GLOBAL_SENTIMENT.label} />
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3">
              <p className="text-[11px] font-medium text-emerald-300">Bullish</p>
              <p className="mt-1 font-mono-num text-lg font-bold text-white">
                {GLOBAL_SENTIMENT.bullishPct}%
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
              <p className="text-[11px] font-medium text-amber-300">Neutral</p>
              <p className="mt-1 font-mono-num text-lg font-bold text-white">
                {GLOBAL_SENTIMENT.neutralPct}%
              </p>
            </div>
            <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3">
              <p className="text-[11px] font-medium text-rose-300">Bearish</p>
              <p className="mt-1 font-mono-num text-lg font-bold text-white">
                {GLOBAL_SENTIMENT.bearishPct}%
              </p>
            </div>
          </div>
        </div>

        <div className="fintech-card rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">30-Day Sentiment Trend</h3>
            <p className="text-xs text-slate-400">
              Historical distribution of bullish, neutral, and bearish simulated market breadth
            </p>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SENTIMENT_TREND_HISTORY} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sentBull" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="sentBear" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: 'rgba(148,163,184,0.2)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="bullish"
                  name="Bullish %"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#sentBull)"
                />
                <Area
                  type="monotone"
                  dataKey="confidence"
                  name="Confidence Score"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={0}
                />
                <Area
                  type="monotone"
                  dataKey="bearish"
                  name="Bearish %"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fill="url(#sentBear)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Individual Stock & Crypto Confidence Scores */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Stock Confidence Scores */}
        <div className="fintech-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">Individual Stock Confidence Scores</h3>
            <p className="text-xs text-slate-400">Stock Up confidence ratings across tracked equities</p>
          </div>
          <div className="space-y-3">
            {stocks.map((stock) => {
              const pos = stock.change24h >= 0
              return (
                <div
                  key={stock.symbol}
                  onClick={() => setSelectedAssetModal(stock)}
                  className="cursor-pointer rounded-xl border border-slate-800/70 bg-slate-900/40 p-3 transition hover:border-blue-500/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <AssetBadge symbol={stock.symbol} name={stock.name} color={stock.color} size="sm" />
                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono-num text-xs">
                        <p className="font-semibold text-white">{formatCurrency(stock.price)}</p>
                        <p className={pos ? 'text-emerald-400' : 'text-rose-400'}>
                          {formatPercent(stock.change24h)}
                        </p>
                      </div>
                      <SentimentBadge score={stock.confidenceScore} />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          stock.confidenceScore >= 70
                            ? 'bg-emerald-500'
                            : stock.confidenceScore >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${stock.confidenceScore}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-xs font-bold text-slate-200">
                      {stock.confidenceScore}/100
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Crypto Confidence Scores */}
        <div className="fintech-card rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">
              Individual Cryptocurrency Confidence Scores
            </h3>
            <p className="text-xs text-slate-400">Illustrative digital asset sentiment ratings</p>
          </div>
          <div className="space-y-3">
            {cryptos.map((coin) => {
              const pos = coin.change24h >= 0
              return (
                <div
                  key={coin.symbol}
                  onClick={() => setSelectedAssetModal(coin)}
                  className="cursor-pointer rounded-xl border border-slate-800/70 bg-slate-900/40 p-3 transition hover:border-purple-500/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <AssetBadge symbol={coin.symbol} name={coin.name} color={coin.color} size="sm" />
                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono-num text-xs">
                        <p className="font-semibold text-white">{formatCurrency(coin.price)}</p>
                        <p className={pos ? 'text-emerald-400' : 'text-rose-400'}>
                          {formatPercent(coin.change24h)}
                        </p>
                      </div>
                      <SentimentBadge score={coin.confidenceScore} />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          coin.confidenceScore >= 70
                            ? 'bg-emerald-500'
                            : coin.confidenceScore >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${coin.confidenceScore}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-xs font-bold text-slate-200">
                      {coin.confidenceScore}/100
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
