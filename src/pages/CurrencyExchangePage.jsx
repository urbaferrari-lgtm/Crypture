import { useMemo, useState } from 'react'
import { ArrowLeftRight, Info } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CURRENCIES,
  QUICK_PAIRS,
  generateExchangeHistory,
  getDemoExchangeRate,
} from '../data/exchangeRates'
import { formatCurrency } from '../utils/formatters'

export default function CurrencyExchangePage() {
  const [amount, setAmount] = useState('1000')
  const [fromCurrency, setFromCurrency] = useState('USD')
  const [toCurrency, setToCurrency] = useState('INR')

  const numericAmount = Math.max(0, Number(amount) || 0)
  const exchangeRate = useMemo(
    () => getDemoExchangeRate(fromCurrency, toCurrency),
    [fromCurrency, toCurrency]
  )
  const convertedAmount = numericAmount * exchangeRate

  const historyData = useMemo(
    () => generateExchangeHistory(fromCurrency, toCurrency),
    [fromCurrency, toCurrency]
  )

  const comparisonData = useMemo(() => {
    return CURRENCIES.filter((c) => c.code !== fromCurrency).map((c) => ({
      pair: `${fromCurrency}/${c.code}`,
      rate: Number(getDemoExchangeRate(fromCurrency, c.code).toFixed(4)),
      converted: Number((numericAmount * getDemoExchangeRate(fromCurrency, c.code)).toFixed(2)),
      code: c.code,
    }))
  }, [fromCurrency, numericAmount])

  function handleSwap() {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Dollar &amp; Currency Exchange</h2>
        <p className="mt-0.5 text-sm text-slate-400">
          Multi-currency FX converter and rate comparison terminal powered by simulated demo FX rates.
        </p>
      </div>

      {/* Simulated Rate Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <p>
          <span className="font-semibold text-white">Simulated Demo Exchange Rates:</span> All FX
          conversion quotes and historical comparison series shown here are static/simulated demo rates
          for demonstration purposes and do not reflect live interbank spot quotes.
        </p>
      </div>

      {/* Quick Pair Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-400">Quick Pairs:</span>
        {QUICK_PAIRS.map((pair) => {
          const active = fromCurrency === pair.from && toCurrency === pair.to
          return (
            <button
              key={pair.label}
              type="button"
              onClick={() => {
                setFromCurrency(pair.from)
                setToCurrency(pair.to)
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-blue-500/60 bg-blue-600/20 text-blue-300'
                  : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              {pair.label}
            </button>
          )
        })}
      </div>

      {/* Converter Card + Pair Comparison */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="fintech-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Currency Converter</h3>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              Simulated Rate
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Amount</label>
              <input
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 font-mono-num text-lg font-bold text-white outline-none focus:border-blue-500/60"
              />
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">From</label>
                <select
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2.5 text-sm font-semibold text-white outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleSwap}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-blue-500/50 hover:text-white"
                title="Swap currencies"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">To</label>
                <select
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2.5 text-sm font-semibold text-white outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-500/15 to-purple-500/10 p-4">
              <p className="text-xs text-slate-300">
                {formatCurrency(numericAmount, fromCurrency)} =
              </p>
              <p className="mt-1 font-mono-num text-3xl font-extrabold text-white">
                {formatCurrency(convertedAmount, toCurrency)}
              </p>
              <p className="mt-2 font-mono-num text-xs text-blue-300">
                Demo Exchange Rate: 1 {fromCurrency} ={' '}
                {exchangeRate.toFixed(exchangeRate < 1 ? 5 : exchangeRate > 50 ? 2 : 4)} {toCurrency}
              </p>
            </div>
          </div>
        </div>

        {/* 30D Pair Trend Chart */}
        <div className="fintech-card rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">
                {fromCurrency} / {toCurrency} Demo Rate Trajectory
              </h3>
              <p className="text-xs text-slate-400">Simulated 30-day currency pair comparison curve</p>
            </div>
            <span className="font-mono-num text-xs font-semibold text-emerald-400">
              1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
            </span>
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historyData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: 'rgba(148,163,184,0.2)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  name={`${fromCurrency}/${toCurrency}`}
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#3b82f6' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Cross-Currency Comparison Chart & Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="fintech-card rounded-2xl p-5">
          <h3 className="text-base font-semibold text-white">
            Converted Value Comparison ({formatCurrency(numericAmount, fromCurrency)})
          </h3>
          <p className="mb-4 text-xs text-slate-400">
            Simulated equivalents across major global currencies
          </p>
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="code" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    borderColor: 'rgba(148,163,184,0.2)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="converted" name="Converted Amount" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="fintech-card rounded-2xl p-5">
          <h3 className="text-base font-semibold text-white">Demo FX Reference Matrix</h3>
          <p className="mb-4 text-xs text-slate-400">Instant cross-rates relative to {fromCurrency}</p>
          <div className="divide-y divide-slate-800/70">
            {comparisonData.map((row) => {
              const meta = CURRENCIES.find((c) => c.code === row.code)
              return (
                <div
                  key={row.code}
                  onClick={() => setToCurrency(row.code)}
                  className="flex cursor-pointer items-center justify-between py-3 transition hover:bg-slate-900/40 px-2 rounded-lg"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">{meta?.flag}</span>
                    <div>
                      <p className="text-xs font-bold text-white">{row.pair}</p>
                      <p className="text-[11px] text-slate-400">{meta?.name}</p>
                    </div>
                  </div>
                  <div className="text-right font-mono-num">
                    <p className="text-xs font-bold text-white">
                      {formatCurrency(row.converted, row.code)}
                    </p>
                    <p className="text-[11px] text-slate-400">Rate: {row.rate}</p>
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
