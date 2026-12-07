import { generatePriceSeries } from '../data/marketData.js'
import { getSentimentLabel } from '../data/sentimentData.js'

/**
 * Compute detailed portfolio summary from holdings + asset market prices.
 */
export function calculatePortfolioSummary(holdings, assetsMap, realizedPnl = 0) {
  let totalHoldingsValue = 0
  let totalInvested = 0
  let totalDailyPnl = 0

  const enrichedHoldings = holdings
    .filter((h) => h.quantity > 0.000001)
    .map((h) => {
      const asset = assetsMap[h.symbol]
      const currentPrice = asset ? asset.price : h.avgPrice
      const change24h = asset ? asset.change24h : 0
      const marketValue = h.quantity * currentPrice
      const investedAmount = h.quantity * h.avgPrice
      const unrealizedPnl = marketValue - investedAmount
      const returnPct = investedAmount > 0 ? (unrealizedPnl / investedAmount) * 100 : 0
      const dailyAssetPnl = marketValue * (change24h / 100)

      totalHoldingsValue += marketValue
      totalInvested += investedAmount
      totalDailyPnl += dailyAssetPnl

      return {
        ...h,
        name: asset ? asset.name : h.name || h.symbol,
        type: asset ? asset.type : h.type || 'crypto',
        color: asset ? asset.color : '#3b82f6',
        currentPrice,
        change24h,
        marketValue,
        investedAmount,
        unrealizedPnl,
        returnPct,
        dailyAssetPnl,
      }
    })
    .sort((a, b) => b.marketValue - a.marketValue)

  const unrealizedTotalPnl = totalHoldingsValue - totalInvested
  const totalPnl = unrealizedTotalPnl + realizedPnl
  const totalReturnPct = totalInvested > 0 ? (unrealizedTotalPnl / totalInvested) * 100 : 0
  const dailyPnlPct = totalHoldingsValue > 0 ? (totalDailyPnl / totalHoldingsValue) * 100 : 0

  const allocation = enrichedHoldings.map((item) => ({
    name: item.symbol,
    fullName: item.name,
    value: Number(item.marketValue.toFixed(2)),
    percentage: totalHoldingsValue > 0 ? Number(((item.marketValue / totalHoldingsValue) * 100).toFixed(1)) : 0,
    color: item.color,
  }))

  return {
    enrichedHoldings,
    totalHoldingsValue,
    totalInvested,
    unrealizedTotalPnl,
    realizedPnl,
    totalPnl,
    totalReturnPct,
    totalDailyPnl,
    dailyPnlPct,
    allocation,
  }
}

/**
 * Generate simulated historical portfolio curve scaled to current portfolio value.
 */
export function generatePortfolioGrowthSeries(currentTotalValue, investedAmount, timeframe = '1M') {
  const pointsMap = {
    '1D': 12,
    '1W': 14,
    '1M': 20,
    '3M': 24,
    '1Y': 28,
    'ALL': 32,
  }
  const points = pointsMap[timeframe] || 20
  const baseValue = Math.max(1000, investedAmount || currentTotalValue * 0.88)
  const target = Math.max(0, currentTotalValue)

  return Array.from({ length: points }, (_, idx) => {
    const progress = idx / (points - 1)
    const wave = Math.sin(progress * Math.PI * 2.5 + 0.8) * (baseValue * 0.025)
    const val =
      idx === points - 1
        ? target
        : Math.max(0, baseValue + (target - baseValue) * Math.pow(progress, 0.9) + wave)
    return {
      label: timeframe === '1D' ? `${idx * 2}:00` : `T-${points - 1 - idx}`,
      value: Number(val.toFixed(2)),
      invested: Number(baseValue.toFixed(2)),
    }
  })
}

/**
 * Parse comma, whitespace, or CSV numeric inputs into a clean array of positive prices.
 */
export function parseCustomPriceInput(rawText) {
  if (!rawText || typeof rawText !== 'string') return []
  const tokens = rawText
    .replace(/[$₹€£¥]/g, '')
    .split(/[\s,;|\n\r]+/)
    .map((t) => t.trim())
    .filter(Boolean)

  const numbers = []
  for (const token of tokens) {
    const val = Number(token)
    if (Number.isFinite(val) && val > 0) {
      numbers.push(val)
    }
  }
  return numbers
}

/**
 * Ordinary Least Squares (OLS) linear regression on price array.
 */
export function computeLinearRegression(values) {
  const n = values.length
  if (n < 2) {
    return { slope: 0, intercept: values[0] || 0, rSquared: 0, slopePctPerStep: 0 }
  }

  let sumX = 0
  let sumY = 0
  let sumXY = 0
  let sumXX = 0

  for (let i = 0; i < n; i++) {
    sumX += i
    sumY += values[i]
    sumXY += i * values[i]
    sumXX += i * i
  }

  const denom = n * sumXX - sumX * sumX
  const slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0
  const intercept = (sumY - slope * sumX) / n

  const meanY = sumY / n
  let ssTot = 0
  let ssRes = 0
  for (let i = 0; i < n; i++) {
    const pred = slope * i + intercept
    ssTot += (values[i] - meanY) ** 2
    ssRes += (values[i] - pred) ** 2
  }
  const rSquared = ssTot > 0 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 0
  const lastVal = values[n - 1] || 1
  const slopePctPerStep = (slope / lastVal) * 100

  return { slope, intercept, rSquared, slopePctPerStep }
}

/**
 * Exponential Moving Average (EMA) returning final value.
 */
export function computeEMA(values, period = 7) {
  if (!values.length) return 0
  const k = 2 / (period + 1)
  let ema = values[0]
  for (let i = 1; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k)
  }
  return ema
}

/**
 * Relative Strength Index (RSI) on price series (0 - 100).
 */
export function computeRSI(values, period = 14) {
  if (values.length < 3) return 50
  const lookback = Math.min(period, values.length - 1)
  let gains = 0
  let losses = 0

  for (let i = values.length - lookback; i < values.length; i++) {
    const diff = values[i] - values[i - 1]
    if (diff >= 0) gains += diff
    else losses += Math.abs(diff)
  }

  if (losses === 0) return gains === 0 ? 50 : 88
  const rs = gains / losses
  return Number((100 - 100 / (1 + rs)).toFixed(1))
}

/**
 * Walk-forward directional backtest over historical slice.
 */
export function runDirectionalBacktest(prices) {
  if (!prices || prices.length < 8) {
    return { hitRate: 0, evaluatedSteps: 0, recentChecks: [] }
  }

  const startIdx = Math.max(5, prices.length - 10)
  const checks = []
  let hits = 0

  for (let i = startIdx; i < prices.length - 1; i++) {
    const windowSlice = prices.slice(Math.max(0, i - 7), i + 1)
    const reg = computeLinearRegression(windowSlice)
    const emaS = computeEMA(windowSlice, 3)
    const emaL = computeEMA(windowSlice, 6)
    const score = reg.slopePctPerStep * 1.4 + ((emaS - emaL) / Math.max(0.0001, emaL)) * 100
    const predictedDir = score >= 0 ? 'UP' : 'DOWN'
    const actualDir = prices[i + 1] >= prices[i] ? 'UP' : 'DOWN'
    const matched = predictedDir === actualDir
    if (matched) hits += 1

    checks.push({
      step: `T-${prices.length - 1 - i}`,
      predicted: predictedDir,
      actual: actualDir,
      matched,
      price: prices[i + 1],
    })
  }

  const evaluatedSteps = checks.length
  const hitRate = evaluatedSteps > 0 ? Math.round((hits / evaluatedSteps) * 100) : 0
  return { hitRate, evaluatedSteps, recentChecks: checks.slice(-5).reverse() }
}

/**
 * Core client-side quantitative / ML-inspired predictor operating on any price array.
 */
export function runPredictionModel({
  name,
  symbol,
  assetType = 'stock',
  prices,
  labels,
  sentimentScore = 65,
  volatility = 0.025,
  duration = '7d',
  modelType = 'ensemble',
  seed = 19,
  color = '#3b82f6',
}) {
  const cleanPrices = (prices || []).filter((p) => Number.isFinite(p) && p > 0)
  if (cleanPrices.length < 2) return null

  const currentPrice = cleanPrices[cleanPrices.length - 1]
  const prevPrice = cleanPrices[cleanPrices.length - 2]
  const recentDeltaPct = ((currentPrice - prevPrice) / prevPrice) * 100

  const durationConfigs = {
    '24h': { label: '24 Hours', horizonSteps: 6, stepLabel: (i) => `+${(i + 1) * 4}h`, scale: 0.55 },
    '7d': { label: '7 Days', horizonSteps: 7, stepLabel: (i) => `Day +${i + 1}`, scale: 1.5 },
    '30d': { label: '30 Days', horizonSteps: 10, stepLabel: (i) => `Day +${(i + 1) * 3}`, scale: 3.1 },
  }
  const cfg = durationConfigs[duration] || durationConfigs['7d']

  // 1. OLS Linear Regression
  const reg = computeLinearRegression(cleanPrices)
  const regressionDeltaPct = Math.max(-7, Math.min(8, reg.slopePctPerStep * 3.8))

  // 2. EMA Crossover
  const emaShort = computeEMA(cleanPrices, Math.min(5, cleanPrices.length))
  const emaLong = computeEMA(cleanPrices, Math.min(12, cleanPrices.length))
  const emaSpreadPct = ((emaShort - emaLong) / Math.max(0.0001, emaLong)) * 100
  const emaSignal = emaSpreadPct >= 0 ? 'UP' : 'DOWN'

  // 3. RSI Momentum
  const rsi = computeRSI(cleanPrices, 14)
  const rsiBiasPct = rsi >= 72 ? -0.9 : rsi <= 30 ? 1.4 : (rsi - 50) * 0.08

  // 4. Sentiment Weight
  const sentimentBiasPct = (sentimentScore - 55) * 0.11

  // Combine according to chosen algorithm
  let baseStepPct = 0
  if (modelType === 'regression') {
    baseStepPct = regressionDeltaPct * 1.15
  } else if (modelType === 'momentum') {
    baseStepPct = emaSpreadPct * 1.2 + rsiBiasPct
  } else {
    // Weighted Ensemble
    baseStepPct =
      regressionDeltaPct * 0.42 +
      emaSpreadPct * 0.28 +
      rsiBiasPct * 0.15 +
      sentimentBiasPct * 0.35
  }

  const combinedDeltaPct = Math.max(-35, Math.min(45, baseStepPct * cfg.scale))
  const predictedPrice = Math.max(
    currentPrice * 0.25,
    currentPrice * (1 + combinedDeltaPct / 100)
  )
  const expectedChangePct = ((predictedPrice - currentPrice) / currentPrice) * 100

  const isUp = expectedChangePct >= 0
  const direction = isUp ? 'UP' : 'DOWN'
  const trendLabel = isUp ? 'Bullish' : 'Bearish'

  // Compute UP vs DOWN probability
  const rawScore = 50 + combinedDeltaPct * 4.2 + (reg.rSquared * (isUp ? 8 : -8))
  const upProbability = Math.max(12, Math.min(91, Math.round(rawScore)))
  const downProbability = 100 - upProbability

  // Confidence score blends R^2 fit, agreement across indicators, and horizon decay
  const horizonDecay = duration === '24h' ? 3 : duration === '7d' ? -2 : -8
  const agreementBonus =
    (reg.slopePctPerStep >= 0) === isUp && (emaSpreadPct >= 0) === isUp ? 7 : -4
  const aiConfidence = Math.max(
    42,
    Math.min(94, Math.round(58 + reg.rSquared * 22 + agreementBonus + horizonDecay))
  )

  // Realized series volatility
  const returns = []
  for (let i = 1; i < cleanPrices.length; i++) {
    returns.push(Math.abs((cleanPrices[i] - cleanPrices[i - 1]) / cleanPrices[i - 1]))
  }
  const avgVol = returns.length
    ? returns.reduce((a, b) => a + b, 0) / returns.length
    : volatility
  const volatilityPct = Number((avgVol * 100).toFixed(2))
  const riskIndex = volatilityPct + (duration === '30d' ? 1.4 : duration === '7d' ? 0.5 : 0)

  let riskLevel = 'Low'
  if (riskIndex >= 5.2) riskLevel = 'High'
  else if (riskIndex >= 3.6) riskLevel = 'Elevated'
  else if (riskIndex >= 2.2) riskLevel = 'Medium'

  const priceDecimals = currentPrice < 0.01 ? 6 : currentPrice < 5 ? 4 : 2

  // Historical + forecast chart points
  const chartData = cleanPrices.map((p, idx) => ({
    label: labels?.[idx] || `T-${cleanPrices.length - 1 - idx}`,
    historical: Number(p.toFixed(priceDecimals)),
    predicted: idx === cleanPrices.length - 1 ? Number(p.toFixed(priceDecimals)) : null,
    upperBand: idx === cleanPrices.length - 1 ? Number(p.toFixed(priceDecimals)) : null,
    lowerBand: idx === cleanPrices.length - 1 ? Number(p.toFixed(priceDecimals)) : null,
  }))

  for (let i = 0; i < cfg.horizonSteps; i++) {
    const progress = (i + 1) / cfg.horizonSteps
    const wave =
      Math.sin(progress * Math.PI * 1.2 + seed) * Math.max(0.008, avgVol) * 0.4 * currentPrice
    const proj =
      i === cfg.horizonSteps - 1
        ? predictedPrice
        : currentPrice + (predictedPrice - currentPrice) * Math.pow(progress, 0.92) + wave
    const bandSpread = proj * Math.max(0.015, avgVol) * (1 + progress * 1.5)
    chartData.push({
      label: cfg.stepLabel(i),
      historical: null,
      predicted: Number(proj.toFixed(priceDecimals)),
      upperBand: Number((proj + bandSpread).toFixed(priceDecimals)),
      lowerBand: Number(Math.max(0, proj - bandSpread).toFixed(priceDecimals)),
    })
  }

  const votes = [
    {
      factor: 'OLS Linear Regression',
      value: `${reg.slopePctPerStep >= 0 ? '+' : ''}${reg.slopePctPerStep.toFixed(2)}%/step (R²=${reg.rSquared.toFixed(2)})`,
      signal: reg.slopePctPerStep >= 0 ? 'UP' : 'DOWN',
    },
    {
      factor: 'EMA (5 vs 12) Crossover',
      value: `${emaSpreadPct >= 0 ? '+' : ''}${emaSpreadPct.toFixed(2)}% spread`,
      signal: emaSignal,
    },
    {
      factor: 'RSI (14) Momentum',
      value: `${rsi} (${rsi >= 70 ? 'Overbought' : rsi <= 30 ? 'Oversold' : 'Balanced'})`,
      signal: rsi >= 50 && rsi < 75 ? 'UP' : rsi <= 32 ? 'UP' : 'DOWN',
    },
    {
      factor: 'Sentiment Score',
      value: `${sentimentScore}/100 (${getSentimentLabel(sentimentScore)})`,
      signal: sentimentScore >= 55 ? 'UP' : 'DOWN',
    },
  ]

  const backtest = runDirectionalBacktest(cleanPrices)

  const explanation = isUp
    ? `${name} (${symbol}) is classified as GOING UP over the ${cfg.label.toLowerCase()} horizon (${upProbability}% Up probability). Client-side OLS regression shows a ${reg.slopePctPerStep >= 0 ? 'positive' : 'moderating'} slope (R²=${reg.rSquared.toFixed(2)}), EMA-5 sits ${emaSpreadPct >= 0 ? 'above' : 'near'} EMA-12, and RSI-14 reads ${rsi}.`
    : `${name} (${symbol}) is classified as GOING DOWN over the ${cfg.label.toLowerCase()} horizon (${downProbability}% Down probability). Regression slope (${reg.slopePctPerStep.toFixed(2)}%/step) and momentum signals (EMA spread ${emaSpreadPct.toFixed(2)}%, RSI ${rsi}) indicate near-term downside pressure.`

  return {
    name,
    symbol,
    assetType,
    color,
    duration,
    durationLabel: cfg.label,
    modelType,
    currentPrice: Number(currentPrice.toFixed(priceDecimals)),
    recentDeltaPct: Number(recentDeltaPct.toFixed(2)),
    predictedPrice: Number(predictedPrice.toFixed(priceDecimals)),
    expectedChangePct: Number(expectedChangePct.toFixed(2)),
    direction,
    trendLabel,
    upProbability,
    downProbability,
    aiConfidence,
    riskLevel,
    explanation,
    metrics: {
      regressionSlopePct: Number(reg.slopePctPerStep.toFixed(2)),
      rSquared: Number(reg.rSquared.toFixed(2)),
      rsi,
      emaShort: Number(emaShort.toFixed(priceDecimals)),
      emaLong: Number(emaLong.toFixed(priceDecimals)),
      emaSignal,
      volatilityPct,
    },
    votes,
    backtest,
    chartData,
  }
}

/**
 * Run prediction on any built-in or user-created asset.
 */
export function generateAIPrediction(asset, duration = '7d', modelType = 'ensemble') {
  if (!asset) return null

  const historyRaw = asset.customHistory?.length
    ? asset.customHistory.map((p, i) => ({ label: `Pt ${i + 1}`, price: p }))
    : generatePriceSeries(asset.price, asset.change24h, '1M', asset.seed, asset.volatility).slice(-18)

  const prices = historyRaw.map((pt) => pt.price)
  const labels = historyRaw.map((pt) => pt.label)

  const result = runPredictionModel({
    name: asset.name,
    symbol: asset.symbol,
    assetType: asset.type,
    prices,
    labels,
    sentimentScore: asset.confidenceScore,
    volatility: asset.volatility,
    duration,
    modelType,
    seed: asset.seed,
    color: asset.color,
  })

  return result ? { ...result, asset } : null
}

/**
 * Run prediction directly on custom user-supplied numerical price series.
 */
export function generateCustomDataPrediction({
  name = 'Custom Asset',
  symbol = 'CUSTOM',
  assetType = 'stock',
  prices = [],
  duration = '7d',
  modelType = 'ensemble',
  sentimentScore = 65,
}) {
  return runPredictionModel({
    name: name.trim() || 'Custom Asset',
    symbol: (symbol.trim() || 'CUSTOM').toUpperCase(),
    assetType,
    prices,
    labels: prices.map((_, idx) => `Input ${idx + 1}`),
    sentimentScore,
    volatility: assetType === 'crypto' ? 0.04 : 0.025,
    duration,
    modelType,
    seed: 77,
    color: assetType === 'crypto' ? '#a855f7' : '#38bdf8',
  })
}
