import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ALL_ASSETS, CRYPTO_ASSETS, STOCK_ASSETS } from '../data/marketData'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { calculatePortfolioSummary } from '../utils/calculations'

const MarketContext = createContext(null)

const INITIAL_HOLDINGS = [
  { symbol: 'BTC', name: 'Bitcoin', type: 'crypto', quantity: 0.045, avgPrice: 89200.0 },
  { symbol: 'ETH', name: 'Ethereum', type: 'crypto', quantity: 0.85, avgPrice: 3320.0 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', type: 'stock', quantity: 14, avgPrice: 128.5 },
  { symbol: 'AAPL', name: 'Apple Inc.', type: 'stock', quantity: 10, avgPrice: 215.4 },
]

const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-104',
    timestamp: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    side: 'BUY',
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    assetType: 'stock',
    quantity: 14,
    price: 128.5,
    total: 1799.0,
  },
  {
    id: 'tx-103',
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    side: 'BUY',
    symbol: 'ETH',
    name: 'Ethereum',
    assetType: 'crypto',
    quantity: 0.85,
    price: 3320.0,
    total: 2822.0,
  },
  {
    id: 'tx-102',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
    side: 'BUY',
    symbol: 'AAPL',
    name: 'Apple Inc.',
    assetType: 'stock',
    quantity: 10,
    price: 215.4,
    total: 2154.0,
  },
  {
    id: 'tx-101',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    side: 'BUY',
    symbol: 'BTC',
    name: 'Bitcoin',
    assetType: 'crypto',
    quantity: 0.045,
    price: 89200.0,
    total: 4014.0,
  },
]

const INITIAL_WATCHLIST = ['BTC', 'ETH', 'SOL', 'NVDA', 'AAPL', 'MSFT']

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'SOL momentum surged +6.18%',
    description: 'Solana crossed $238.45 in simulated demo trading.',
    time: '12m ago',
    read: false,
  },
  {
    id: 'n-2',
    title: 'NVDA AI confidence at 86/100',
    description: 'Semiconductor sentiment remains Strong Bullish.',
    time: '45m ago',
    read: false,
  },
  {
    id: 'n-3',
    title: 'Virtual Trading Desk Ready',
    description: '$10,000.00 virtual cash balance available for simulation.',
    time: '2h ago',
    read: true,
  },
]

const INITIAL_SETTINGS = {
  userName: 'Alex Mercer',
  userRole: 'Quant Portfolio Analyst',
  userEmail: 'alex.mercer@marketpulse.demo',
  liveSimulation: true,
  displayCurrency: 'USD',
  compactNumbers: false,
  priceAlertsEnabled: true,
}

export function MarketProvider({ children }) {
  const [cashBalance, setCashBalance] = useLocalStorage('mp_cash_balance', 10000)
  const [holdings, setHoldings] = useLocalStorage('mp_holdings', INITIAL_HOLDINGS)
  const [transactions, setTransactions] = useLocalStorage('mp_transactions', INITIAL_TRANSACTIONS)
  const [realizedPnl, setRealizedPnl] = useLocalStorage('mp_realized_pnl', 428.5)
  const [watchlist, setWatchlist] = useLocalStorage('mp_watchlist', INITIAL_WATCHLIST)
  const [settings, setSettings] = useLocalStorage('mp_settings', INITIAL_SETTINGS)
  const [notifications, setNotifications] = useLocalStorage('mp_notifications', INITIAL_NOTIFICATIONS)
  const [customAssets, setCustomAssets] = useLocalStorage('mp_custom_assets', [])

  const [selectedAssetModal, setSelectedAssetModal] = useState(null)
  const [liveOffsets, setLiveOffsets] = useState({})

  const combinedBaseAssets = useMemo(
    () => [...ALL_ASSETS, ...customAssets],
    [customAssets]
  )

  // Optional gentle simulated live price micro-ticks
  useEffect(() => {
    if (!settings.liveSimulation) return undefined
    const timer = setInterval(() => {
      setLiveOffsets((prev) => {
        const next = { ...prev }
        combinedBaseAssets.forEach((asset) => {
          const prevOffset = prev[asset.symbol] || 0
          const delta = (Math.random() - 0.49) * 0.003
          next[asset.symbol] = Math.max(-0.015, Math.min(0.015, prevOffset + delta))
        })
        return next
      })
    }, 4500)
    return () => clearInterval(timer)
  }, [settings.liveSimulation, combinedBaseAssets])

  const liveAssets = useMemo(() => {
    return combinedBaseAssets.map((asset) => {
      const offset = settings.liveSimulation ? liveOffsets[asset.symbol] || 0 : 0
      const price = Number((asset.price * (1 + offset)).toFixed(asset.price < 5 ? 4 : 2))
      const change24h = Number((asset.change24h + offset * 100).toFixed(2))
      return {
        ...asset,
        price,
        change24h,
      }
    })
  }, [liveOffsets, settings.liveSimulation, combinedBaseAssets])

  const stocks = useMemo(() => liveAssets.filter((a) => a.type === 'stock'), [liveAssets])
  const cryptos = useMemo(() => liveAssets.filter((a) => a.type === 'crypto'), [liveAssets])

  const assetsMap = useMemo(() => {
    const map = {}
    liveAssets.forEach((a) => {
      map[a.symbol] = a
    })
    return map
  }, [liveAssets])

  const portfolioSummary = useMemo(
    () => calculatePortfolioSummary(holdings, assetsMap, realizedPnl),
    [holdings, assetsMap, realizedPnl]
  )

  const totalAccountValue = cashBalance + portfolioSummary.totalHoldingsValue

  function executeTrade({ symbol, side, quantity }) {
    const qty = Number(quantity)
    const asset = assetsMap[symbol]
    if (!asset) return { ok: false, error: 'Selected asset not found.' }
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, error: 'Please enter a valid positive quantity.' }
    }

    const totalCost = qty * asset.price

    if (side === 'BUY') {
      if (totalCost > cashBalance + 0.0001) {
        return {
          ok: false,
          error: `Insufficient virtual cash. Required $${totalCost.toFixed(2)}, available $${cashBalance.toFixed(2)}.`,
        }
      }

      setCashBalance((prev) => Number(Math.max(0, prev - totalCost).toFixed(2)))
      setHoldings((prev) => {
        const existing = prev.find((h) => h.symbol === symbol)
        if (existing) {
          const newQty = existing.quantity + qty
          const newAvg = (existing.quantity * existing.avgPrice + totalCost) / newQty
          return prev.map((h) =>
            h.symbol === symbol
              ? { ...h, quantity: Number(newQty.toFixed(6)), avgPrice: Number(newAvg.toFixed(4)) }
              : h
          )
        }
        return [
          ...prev,
          {
            symbol: asset.symbol,
            name: asset.name,
            type: asset.type,
            quantity: Number(qty.toFixed(6)),
            avgPrice: asset.price,
          },
        ]
      })
    } else if (side === 'SELL') {
      const existing = holdings.find((h) => h.symbol === symbol)
      if (!existing || existing.quantity < qty - 0.000001) {
        const available = existing ? existing.quantity : 0
        return {
          ok: false,
          error: `Insufficient ${symbol} holdings. Available: ${available}, attempted to sell: ${qty}.`,
        }
      }

      const tradeRealized = (asset.price - existing.avgPrice) * qty
      setRealizedPnl((prev) => Number((prev + tradeRealized).toFixed(2)))
      setCashBalance((prev) => Number((prev + totalCost).toFixed(2)))
      setHoldings((prev) =>
        prev
          .map((h) =>
            h.symbol === symbol ? { ...h, quantity: Number((h.quantity - qty).toFixed(6)) } : h
          )
          .filter((h) => h.quantity > 0.000001)
      )
    }

    const tx = {
      id: `tx-${Date.now()}`,
      timestamp: new Date().toISOString(),
      side,
      symbol: asset.symbol,
      name: asset.name,
      assetType: asset.type,
      quantity: Number(qty.toFixed(6)),
      price: asset.price,
      total: Number(totalCost.toFixed(2)),
    }
    setTransactions((prev) => [tx, ...prev])

    return { ok: true, transaction: tx }
  }

  function addDemoHolding({ symbol, quantity, avgPrice }) {
    const asset = assetsMap[symbol]
    const qty = Number(quantity)
    const entryPrice = Number(avgPrice) || asset?.price || 0
    if (!asset || !Number.isFinite(qty) || qty <= 0 || entryPrice <= 0) {
      return { ok: false, error: 'Provide valid asset, quantity, and purchase price.' }
    }

    setHoldings((prev) => {
      const existing = prev.find((h) => h.symbol === symbol)
      if (existing) {
        const newQty = existing.quantity + qty
        const newAvg = (existing.quantity * existing.avgPrice + qty * entryPrice) / newQty
        return prev.map((h) =>
          h.symbol === symbol
            ? { ...h, quantity: Number(newQty.toFixed(6)), avgPrice: Number(newAvg.toFixed(4)) }
            : h
        )
      }
      return [
        ...prev,
        {
          symbol: asset.symbol,
          name: asset.name,
          type: asset.type,
          quantity: Number(qty.toFixed(6)),
          avgPrice: Number(entryPrice.toFixed(4)),
        },
      ]
    })
    return { ok: true }
  }

  function removeHolding(symbol) {
    setHoldings((prev) => prev.filter((h) => h.symbol !== symbol))
  }

  function toggleWatchlist(symbol) {
    setWatchlist((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    )
  }

  function isInWatchlist(symbol) {
    return watchlist.includes(symbol)
  }

  function markAllNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  function resetToFreshAccount() {
    setCashBalance(10000)
    setHoldings([])
    setTransactions([])
    setRealizedPnl(0)
  }

  function restoreDemoAccount() {
    setCashBalance(10000)
    setHoldings(INITIAL_HOLDINGS)
    setTransactions(INITIAL_TRANSACTIONS)
    setRealizedPnl(428.5)
  }

  function resetWatchlist() {
    setWatchlist(INITIAL_WATCHLIST)
  }

  function updateSettings(partial) {
    setSettings((prev) => ({ ...prev, ...partial }))
  }

  function addCustomAsset({ symbol, name, type, price, change24h, confidenceScore, sectorOrCategory, customHistory }) {
    const cleanSymbol = String(symbol || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8)
    const numericPrice = Number(price)
    if (!cleanSymbol || !name?.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      return { ok: false, error: 'Enter a valid symbol, asset name, and positive price.' }
    }
    if (ALL_ASSETS.some((a) => a.symbol === cleanSymbol)) {
      return { ok: false, error: `${cleanSymbol} already exists in built-in demo datasets.` }
    }

    const change = Number.isFinite(Number(change24h)) ? Number(change24h) : 2.15
    const conf = Math.max(15, Math.min(95, Math.round(Number(confidenceScore) || 68)))
    const assetType = type === 'stock' ? 'stock' : 'crypto'
    const newAsset = {
      id: cleanSymbol,
      symbol: cleanSymbol,
      name: name.trim(),
      type: assetType,
      isCustom: true,
      ...(assetType === 'stock'
        ? { sector: sectorOrCategory?.trim() || 'Custom Equity', peRatio: 25.0 }
        : { category: sectorOrCategory?.trim() || 'Custom Digital Asset', circulatingSupply: 100000000 }),
      price: Number(numericPrice.toFixed(numericPrice < 5 ? 4 : 2)),
      change24h: Number(change.toFixed(2)),
      marketCap: Math.round(numericPrice * 50000000),
      volume24h: Math.round(numericPrice * 2500000),
      high24h: Number((numericPrice * 1.03).toFixed(numericPrice < 5 ? 4 : 2)),
      low24h: Number((numericPrice * 0.97).toFixed(numericPrice < 5 ? 4 : 2)),
      confidenceScore: conf,
      color: assetType === 'stock' ? '#38bdf8' : '#a855f7',
      volatility: assetType === 'stock' ? 0.026 : 0.042,
      seed: cleanSymbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 17),
      customHistory: Array.isArray(customHistory) && customHistory.length >= 4 ? customHistory : null,
      description: `User-created ${assetType === 'stock' ? 'equity' : 'cryptocurrency'} added via Custom Data Studio.`,
    }

    setCustomAssets((prev) => {
      const filtered = prev.filter((a) => a.symbol !== cleanSymbol)
      return [...filtered, newAsset]
    })
    return { ok: true, asset: newAsset }
  }

  function removeCustomAsset(symbol) {
    setCustomAssets((prev) => prev.filter((a) => a.symbol !== symbol))
  }

  const value = {
    allAssets: liveAssets,
    stocks,
    cryptos,
    customAssets,
    baseStocks: STOCK_ASSETS,
    baseCryptos: CRYPTO_ASSETS,
    assetsMap,
    cashBalance,
    holdings,
    transactions,
    realizedPnl,
    portfolioSummary,
    totalAccountValue,
    watchlist,
    settings,
    notifications,
    selectedAssetModal,
    setSelectedAssetModal,
    executeTrade,
    addDemoHolding,
    removeHolding,
    toggleWatchlist,
    isInWatchlist,
    markAllNotificationsRead,
    resetToFreshAccount,
    restoreDemoAccount,
    resetWatchlist,
    updateSettings,
    addCustomAsset,
    removeCustomAsset,
  }

  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>
}

export function useMarket() {
  const ctx = useContext(MarketContext)
  if (!ctx) throw new Error('useMarket must be used inside MarketProvider')
  return ctx
}
