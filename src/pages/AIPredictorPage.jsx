import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart2,
  Bitcoin,
  BrainCircuit,
  CandlestickChart,
  CheckCircle2,
  Database,
  FileUp,
  PlusCircle,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import AssetBadge from '../components/AssetBadge'
import { SentimentBadge } from '../components/SentimentGauge'
import { useMarket } from '../context/MarketContext'
import { CUSTOM_DATA_PRESETS } from '../data/marketData'
import {
  generateAIPrediction,
  generateCustomDataPrediction,
  parseCustomPriceInput,
} from '../utils/calculations'
import { formatCurrency, formatPercent } from '../utils/formatters'

const DURATIONS = [
  { id: '24h', label: '24 Hours' },
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
]

const MODEL_ENGINES = [
  { id: 'ensemble', label: 'Weighted Ensemble' },
  { id: 'regression', label: 'OLS Linear Regression' },
  { id: 'momentum', label: 'EMA + RSI Momentum' },
]

export default function AIPredictorPage() {
  const location = useLocation()
  const { stocks, cryptos, assetsMap, addCustomAsset, toggleWatchlist, isInWatchlist } = useMarket()

  const passedAsset = location.state?.selectedSymbol
    ? assetsMap[location.state.selectedSymbol]
    : null

  const [mode, setMode] = useState(passedAsset?.type === 'crypto' ? 'crypto' : 'stock')
  const [selectedStockSymbol, setSelectedStockSymbol] = useState(
    passedAsset?.type === 'stock' ? passedAsset.symbol : 'NVDA'
  )
  const [selectedCryptoSymbol, setSelectedCryptoSymbol] = useState(
    passedAsset?.type === 'crypto' ? passedAsset.symbol : 'BTC'
  )
  const [duration, setDuration] = useState('7d')
  const [modelType, setModelType] = useState('ensemble')

  // Custom Data Input state
  const [customName, setCustomName] = useState(CUSTOM_DATA_PRESETS[0].name)
  const [customSymbol, setCustomSymbol] = useState(CUSTOM_DATA_PRESETS[0].symbol)
  const [customAssetType, setCustomAssetType] = useState(CUSTOM_DATA_PRESETS[0].type)
  const [customSentiment, setCustomSentiment] = useState(CUSTOM_DATA_PRESETS[0].sentimentScore)
  const [customPricesText, setCustomPricesText] = useState(CUSTOM_DATA_PRESETS[0].pricesText)
  const [customSaveStatus, setCustomSaveStatus] = useState(null)

  const selectedStock = useMemo(
    () => stocks.find((s) => s.symbol === selectedStockSymbol) || stocks[0],
    [stocks, selectedStockSymbol]
  )
  const selectedCrypto = useMemo(
    () => cryptos.find((c) => c.symbol === selectedCryptoSymbol) || cryptos[0],
    [cryptos, selectedCryptoSymbol]
  )

  const parsedCustomPrices = useMemo(
    () => parseCustomPriceInput(customPricesText),
    [customPricesText]
  )

  const prediction = useMemo(() => {
    if (mode === 'custom') {
      if (parsedCustomPrices.length < 4) return null
      return generateCustomDataPrediction({
        name: customName,
        symbol: customSymbol,
        assetType: customAssetType,
        prices: parsedCustomPrices,
        duration,
        modelType,
        sentimentScore: customSentiment,
      })
    }
    const targetAsset = mode === 'stock' ? selectedStock : selectedCrypto
    return generateAIPrediction(targetAsset, duration, modelType)
  }, [
    mode,
    selectedStock,
    selectedCrypto,
    parsedCustomPrices,
    customName,
    customSymbol,
    customAssetType,
    customSentiment,
    duration,
    modelType,
  ])

  // Screener predictions for all stocks or all cryptos
  const screenerList = useMemo(() => {
    const list = mode === 'crypto' ? cryptos : stocks
    return list
      .map((item) => generateAIPrediction(item, duration, modelType))
      .filter(Boolean)
  }, [mode, stocks, cryptos, duration, modelType])

  function handleApplyPreset(preset) {
    setCustomName(preset.name)
    setCustomSymbol(preset.symbol)
    setCustomAssetType(preset.type)
    setCustomSentiment(preset.sentimentScore)
    setCustomPricesText(preset.pricesText)
    setCustomSaveStatus(null)
  }

  function handleCsvUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '')
      const extracted = parseCustomPriceInput(text)
      if (extracted.length >= 4) {
        setCustomPricesText(extracted.slice(-60).join(', '))
        setCustomSaveStatus({
          type: 'success',
          text: `Loaded ${Math.min(extracted.length, 60)} numeric price points from ${file.name}.`,
        })
      } else {
        setCustomSaveStatus({
          type: 'error',
          text: 'Could not find at least 4 positive numeric prices in the uploaded file.',
        })
      }
    }
    reader.readAsText(file)
  }

  function handleSaveCustomToMarket() {
    if (parsedCustomPrices.length < 4) {
      setCustomSaveStatus({
        type: 'error',
        text: 'Enter at least 4 valid price numbers before saving as a custom asset.',
      })
      return
    }
    const last = parsedCustomPrices[parsedCustomPrices.length - 1]
    const prev = parsedCustomPrices[parsedCustomPrices.length - 2]
    const pct = prev > 0 ? ((last - prev) / prev) * 100 : 0
    const res = addCustomAsset({
      symbol: customSymbol,
      name: customName,
      type: customAssetType,
      price: last,
      change24h: pct,
      confidenceScore: customSentiment,
      customHistory: parsedCustomPrices.slice(-30),
    })
    if (res.ok) {
      if (!isInWatchlist(res.asset.symbol)) {
        toggleWatchlist(res.asset.symbol)
      }
      setCustomSaveStatus({
        type: 'success',
        text: `Saved ${res.asset.symbol} to Markets, Watchlist, and Trading Simulator!`,
      })
    } else {
      setCustomSaveStatus({ type: 'error', text: res.error })
    }
  }

  const riskStyles = {
    Low: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Medium: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    Elevated: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    High: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  }

  const isUp = prediction?.direction === 'UP'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              AI Stock &amp; Multi-Coin Predictor
            </h2>
            <span className="rounded-full border border-purple-500/40 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple-300">
              OLS + EMA + RSI Engine
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-400">
            Predict whether stocks or cryptocurrencies are trending UP or DOWN using demo datasets or your own custom price input.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-950/80 p-1.5">
          <button
            type="button"
            onClick={() => setMode('stock')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === 'stock'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CandlestickChart className="h-3.5 w-3.5" />
            Stocks ({stocks.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('crypto')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === 'crypto'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bitcoin className="h-3.5 w-3.5" />
            Multi-Coin Crypto ({cryptos.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('custom')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === 'custom'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            Custom Data Input
          </button>
        </div>
      </div>

      {/* Honest Demo Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-purple-500/30 bg-purple-500/10 p-4 text-xs text-purple-100">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-purple-300" />
        <p className="leading-relaxed">
          <span className="font-semibold text-white">Client-Side Analytical Demo:</span> Predictions use
          in-browser OLS Linear Regression, EMA crossovers, RSI-14 momentum, and simulated sentiment
          scoring on demo datasets or your custom input. Outputs are for demonstration and educational
          analysis only, not real financial advice.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="fintech-card flex flex-wrap items-end justify-between gap-4 rounded-2xl p-4 sm:p-5">
        {mode !== 'custom' ? (
          <div className="min-w-[240px] flex-1">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {mode === 'stock' ? 'Select Stock (Up / Down Analysis)' : 'Select Cryptocurrency (Multi-Coin)'}
            </label>
            <select
              value={mode === 'stock' ? selectedStock.symbol : selectedCrypto.symbol}
              onChange={(e) =>
                mode === 'stock'
                  ? setSelectedStockSymbol(e.target.value)
                  : setSelectedCryptoSymbol(e.target.value)
              }
              className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-blue-500/60"
            >
              {(mode === 'stock' ? stocks : cryptos).map((item) => (
                <option key={item.symbol} value={item.symbol}>
                  {item.symbol} — {item.name} ({formatCurrency(item.price)})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-emerald-300">Demo Input Presets:</span>
            {CUSTOM_DATA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-end gap-4">
          {/* Model Engine */}
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Model Algorithm
            </span>
            <select
              value={modelType}
              onChange={(e) => setModelType(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-100 outline-none"
            >
              {MODEL_ENGINES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Duration */}
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Prediction Window
            </span>
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/80 p-1">
              {DURATIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDuration(d.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    duration === d.id
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Custom Data Input Panel */}
      {mode === 'custom' && (
        <div className="fintech-card rounded-2xl border border-emerald-500/30 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                Custom Historical Price Input &amp; Dataset Builder
              </h3>
              <p className="text-xs text-slate-400">
                Paste comma/newline-separated closing prices, upload a CSV/TXT series, or load a demo preset.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/50 hover:text-white">
              <FileUp className="h-3.5 w-3.5 text-blue-400" />
              Import CSV / TXT
              <input type="file" accept=".csv,.txt" onChange={handleCsvUpload} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Asset Name</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs text-white outline-none focus:border-emerald-500/60"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Symbol / Ticker</label>
              <input
                type="text"
                value={customSymbol}
                onChange={(e) => setCustomSymbol(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 font-mono-num text-xs text-white outline-none focus:border-emerald-500/60"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Asset Type</label>
              <select
                value={customAssetType}
                onChange={(e) => setCustomAssetType(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs text-white outline-none"
              >
                <option value="stock">Stock / Equity</option>
                <option value="crypto">Cryptocurrency</option>
              </select>
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs text-slate-400">
                <span>Sentiment Score</span>
                <span className="font-mono-num font-bold text-white">{customSentiment}/100</span>
              </label>
              <input
                type="range"
                min="10"
                max="95"
                value={customSentiment}
                onChange={(e) => setCustomSentiment(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-500"
              />
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label className="text-slate-400">
                Historical Price Sequence (oldest → latest, minimum 4 numbers)
              </label>
              <span className="font-mono-num text-emerald-400">
                {parsedCustomPrices.length} valid data points detected
              </span>
            </div>
            <textarea
              rows={3}
              value={customPricesText}
              onChange={(e) => {
                setCustomPricesText(e.target.value)
                setCustomSaveStatus(null)
              }}
              placeholder="e.g. 120.5, 122.0, 121.4, 124.8, 127.2, 129.5"
              className="w-full rounded-xl border border-slate-800 bg-slate-950/90 p-3 font-mono-num text-xs text-slate-100 outline-none focus:border-emerald-500/60"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            {customSaveStatus ? (
              <div
                className={`flex items-center gap-1.5 text-xs ${
                  customSaveStatus.type === 'success' ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {customSaveStatus.text}
              </div>
            ) : (
              <span className="text-xs text-slate-400">
                Tip: Edit any number above and watch the OLS regression, RSI, EMA, and UP/DOWN prediction update live.
              </span>
            )}

            <button
              type="button"
              onClick={handleSaveCustomToMarket}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:from-emerald-500 hover:to-teal-500"
            >
              <PlusCircle className="h-4 w-4" />
              Save as Custom Asset to Workspace
            </button>
          </div>
        </div>
      )}

      {/* Main Prediction Output */}
      {!prediction ? (
        <div className="fintech-card rounded-2xl p-10 text-center text-sm text-slate-400">
          Enter at least 4 valid positive numbers in the Custom Data Input box to run the prediction model.
        </div>
      ) : (
        <>
          {/* Bold UP / DOWN Hero Verdict Banner */}
          <div
            className={`fintech-card rounded-2xl border p-5 ${
              isUp
                ? 'border-emerald-500/40 bg-gradient-to-r from-emerald-500/15 via-slate-900/80 to-blue-500/10'
                : 'border-rose-500/40 bg-gradient-to-r from-rose-500/15 via-slate-900/80 to-purple-500/10'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                    isUp
                      ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                      : 'border-rose-500/40 bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {isUp ? <TrendingUp className="h-7 w-7" /> : <TrendingDown className="h-7 w-7" />}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {prediction.assetType === 'stock' ? 'Stock Movement Prediction' : 'Crypto Movement Prediction'} •{' '}
                    {prediction.durationLabel}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <h3 className="text-xl font-extrabold text-white sm:text-2xl">
                      {prediction.symbol}:{' '}
                      <span className={isUp ? 'text-emerald-400' : 'text-rose-400'}>
                        {isUp ? 'PREDICTED GOING UP ↑' : 'PREDICTED GOING DOWN ↓'}
                      </span>
                    </h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono-num text-xs font-bold ${
                        isUp
                          ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                          : 'border-rose-500/40 bg-rose-500/20 text-rose-200'
                      }`}
                    >
                      {isUp ? `${prediction.upProbability}% UP` : `${prediction.downProbability}% DOWN`}
                    </span>
                  </div>
                </div>
              </div>

              {/* UP vs DOWN Probability Split Bar */}
              <div className="w-full max-w-xs">
                <div className="mb-1.5 flex justify-between font-mono-num text-xs font-semibold">
                  <span className="text-emerald-400">UP {prediction.upProbability}%</span>
                  <span className="text-rose-400">DOWN {prediction.downProbability}%</span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="bg-emerald-500 transition-all duration-300"
                    style={{ width: `${prediction.upProbability}%` }}
                  />
                  <div
                    className="bg-rose-500 transition-all duration-300"
                    style={{ width: `${prediction.downProbability}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4 Metric Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="fintech-card rounded-2xl p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Current Price
              </p>
              <p className="mt-2 font-mono-num text-2xl font-bold text-white">
                {formatCurrency(prediction.currentPrice)}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Latest step:{' '}
                <span className={prediction.recentDeltaPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {formatPercent(prediction.recentDeltaPct)}
                </span>
              </p>
            </div>

            <div className="fintech-card rounded-2xl border border-purple-500/30 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-purple-300">
                Predicted Target ({prediction.durationLabel})
              </p>
              <p className="mt-2 font-mono-num text-2xl font-bold text-white">
                {formatCurrency(prediction.predictedPrice)}
              </p>
              <p
                className={`mt-2 inline-flex items-center font-mono-num text-xs font-semibold ${
                  isUp ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isUp ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                Expected {formatPercent(prediction.expectedChangePct)}
              </p>
            </div>

            <div className="fintech-card rounded-2xl p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Model Confidence &amp; R² Fit
              </p>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="font-mono-num text-2xl font-bold text-white">
                  {prediction.aiConfidence}%
                </span>
                <span className="font-mono-num text-xs text-blue-300">
                  R² = {prediction.metrics.rSquared.toFixed(2)}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                  style={{ width: `${prediction.aiConfidence}%` }}
                />
              </div>
            </div>

            <div className="fintech-card rounded-2xl p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                RSI-14 &amp; Volatility Risk
              </p>
              <div className="mt-2 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-amber-400" />
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                    riskStyles[prediction.riskLevel] || riskStyles.Medium
                  }`}
                >
                  {prediction.riskLevel} Risk ({prediction.metrics.volatilityPct}%)
                </span>
              </div>
              <p className="mt-2.5 font-mono-num text-xs text-slate-300">
                RSI-14: <span className="font-bold text-white">{prediction.metrics.rsi}</span> • EMA5:{' '}
                {formatCurrency(prediction.metrics.emaShort)}
              </p>
            </div>
          </div>

          {/* Prediction Chart + Indicator Votes + Backtest */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="fintech-card rounded-2xl p-5 xl:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <AssetBadge
                  symbol={prediction.symbol}
                  name={`${prediction.name} • ${prediction.durationLabel} Projection`}
                  type={prediction.assetType}
                  color={prediction.color}
                  size="md"
                />
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Solid = Input History • Dashed = Projected Path
                </span>
              </div>

              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={prediction.chartData}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={18}
                    />
                    <YAxis
                      domain={['auto', 'auto']}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={70}
                      tickFormatter={(v) => formatCurrency(v)}
                    />
                    <Tooltip
                      formatter={(value) => (value !== null ? formatCurrency(value) : '—')}
                      contentStyle={{
                        backgroundColor: '#020617',
                        borderColor: 'rgba(148,163,184,0.2)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="historical"
                      name="Historical / Input Prices"
                      stroke="#38bdf8"
                      strokeWidth={2.5}
                      dot={false}
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      name="Projected Path"
                      stroke={isUp ? '#10b981' : '#f43f5e'}
                      strokeWidth={2.6}
                      strokeDasharray="6 4"
                      dot={{ r: 3, fill: isUp ? '#10b981' : '#f43f5e' }}
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="upperBand"
                      name="Upper Band"
                      stroke="rgba(16, 185, 129, 0.4)"
                      strokeWidth={1.2}
                      strokeDasharray="3 3"
                      dot={false}
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="lowerBand"
                      name="Lower Band"
                      stroke="rgba(244, 63, 94, 0.4)"
                      strokeWidth={1.2}
                      strokeDasharray="3 3"
                      dot={false}
                      connectNulls={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Factor Votes + Explanation + Backtest */}
            <div className="fintech-card flex flex-col justify-between space-y-4 rounded-2xl p-5">
              <div>
                <div className="flex items-center gap-2">
                  <BrainCircuit className="h-5 w-5 text-purple-400" />
                  <h3 className="text-base font-semibold text-white">Model Factor Breakdown</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {prediction.explanation}
                </p>

                <div className="mt-4 space-y-2">
                  {prediction.votes.map((v) => (
                    <div
                      key={v.factor}
                      className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/50 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold text-slate-200">{v.factor}</p>
                        <p className="truncate font-mono-num text-[11px] text-slate-400">{v.value}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          v.signal === 'UP'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {v.signal === 'UP' ? 'UP ↑' : 'DOWN ↓'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Walk-Forward Backtest */}
              <div className="border-t border-slate-800 pt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <BarChart2 className="h-3.5 w-3.5 text-blue-400" />
                    Demo Rolling Backtest
                  </span>
                  <span className="font-mono-num font-bold text-blue-300">
                    {prediction.backtest.evaluatedSteps > 0
                      ? `${prediction.backtest.hitRate}% hit (${prediction.backtest.evaluatedSteps} steps)`
                      : 'Need 8+ pts'}
                  </span>
                </div>

                {prediction.backtest.recentChecks.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {prediction.backtest.recentChecks.map((chk) => (
                      <span
                        key={chk.step}
                        className={`rounded-lg border px-2 py-0.5 font-mono-num text-[10px] ${
                          chk.matched
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                        }`}
                      >
                        {chk.step}: Pred {chk.predicted} / Act {chk.actual}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Stock Up/Down Screener OR Multi-Coin Leaderboard */}
      {mode !== 'custom' && (
        <div className="fintech-card rounded-2xl p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-white">
                {mode === 'stock'
                  ? `All Stocks Up / Down Forecast (${stocks.length} Equities)`
                  : `Multi-Coin Prediction Screener (${cryptos.length} Cryptocurrencies)`}
              </h3>
              <p className="text-xs text-slate-400">
                Click any row to inspect full regression, EMA, RSI, and chart projection ({duration})
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Activity className="h-3.5 w-3.5 text-blue-400" />
              Live client-side scan
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 font-semibold">Asset</th>
                  <th className="pb-2.5 font-semibold text-right">Current Price</th>
                  <th className="pb-2.5 font-semibold text-center">Direction</th>
                  <th className="pb-2.5 font-semibold text-right">Up Prob.</th>
                  <th className="pb-2.5 font-semibold text-right">Target ({duration})</th>
                  <th className="pb-2.5 font-semibold text-right">Expected Move</th>
                  <th className="pb-2.5 font-semibold text-right">RSI-14</th>
                  <th className="pb-2.5 font-semibold text-center">Sentiment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {screenerList.map((row) => {
                  const rowUp = row.direction === 'UP'
                  const selected =
                    (mode === 'stock' ? selectedStock.symbol : selectedCrypto.symbol) ===
                    row.symbol
                  return (
                    <tr
                      key={row.symbol}
                      onClick={() =>
                        mode === 'stock'
                          ? setSelectedStockSymbol(row.symbol)
                          : setSelectedCryptoSymbol(row.symbol)
                      }
                      className={`cursor-pointer transition ${
                        selected ? 'bg-blue-500/10' : 'hover:bg-slate-900/50'
                      }`}
                    >
                      <td className="py-3 pr-2">
                        <AssetBadge
                          symbol={row.symbol}
                          name={row.name}
                          type={row.assetType}
                          color={row.color}
                          size="sm"
                        />
                      </td>
                      <td className="py-3 text-right font-mono-num font-semibold text-white">
                        {formatCurrency(row.currentPrice)}
                      </td>
                      <td className="py-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            rowUp
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {rowUp ? 'GOING UP ↑' : 'GOING DOWN ↓'}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono-num text-slate-200">
                        {row.upProbability}%
                      </td>
                      <td className="py-3 text-right font-mono-num font-bold text-white">
                        {formatCurrency(row.predictedPrice)}
                      </td>
                      <td
                        className={`py-3 text-right font-mono-num font-semibold ${
                          rowUp ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {formatPercent(row.expectedChangePct)}
                      </td>
                      <td className="py-3 text-right font-mono-num text-slate-300">
                        {row.metrics.rsi}
                      </td>
                      <td className="py-3 text-center">
                        <SentimentBadge score={row.asset?.confidenceScore || 65} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
