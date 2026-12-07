import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  DollarSign,
  RotateCcw,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import AssetBadge from '../components/AssetBadge'
import StatCard from '../components/StatCard'
import { useMarket } from '../context/MarketContext'
import { formatCurrency, formatPercent, formatTimestamp } from '../utils/formatters'

export default function TradingSimulatorPage() {
  const location = useLocation()
  const {
    allAssets,
    assetsMap,
    cashBalance,
    holdings,
    transactions,
    portfolioSummary,
    executeTrade,
    resetToFreshAccount,
    restoreDemoAccount,
  } = useMarket()

  const initialSymbol = location.state?.selectedSymbol || 'BTC'
  const [selectedSymbol, setSelectedSymbol] = useState(initialSymbol)
  const [assetCategory, setAssetCategory] = useState('all')
  const [side, setSide] = useState('BUY')
  const [quantity, setQuantity] = useState('0.05')
  const [feedback, setFeedback] = useState(null)

  const selectableAssets = useMemo(() => {
    if (assetCategory === 'all') return allAssets
    return allAssets.filter((a) => a.type === assetCategory)
  }, [allAssets, assetCategory])

  const activeAsset = assetsMap[selectedSymbol] || selectableAssets[0] || allAssets[0]
  const currentHolding = holdings.find((h) => h.symbol === activeAsset?.symbol)
  const availableShares = currentHolding ? currentHolding.quantity : 0

  const numericQty = Number(quantity) || 0
  const estimatedValue = activeAsset ? numericQty * activeAsset.price : 0

  function handleQuickFraction(fraction) {
    if (!activeAsset) return
    if (side === 'BUY') {
      const maxQty = cashBalance / activeAsset.price
      const qty = maxQty * fraction
      setQuantity(qty > 0 ? qty.toFixed(activeAsset.type === 'crypto' ? 4 : 2) : '0')
    } else {
      const qty = availableShares * fraction
      setQuantity(qty > 0 ? qty.toFixed(activeAsset.type === 'crypto' ? 4 : 2) : '0')
    }
    setFeedback(null)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!activeAsset) return
    const result = executeTrade({
      symbol: activeAsset.symbol,
      side,
      quantity: numericQty,
    })
    if (result.ok) {
      setFeedback({
        type: 'success',
        text: `${side === 'BUY' ? 'Bought' : 'Sold'} ${result.transaction.quantity} ${activeAsset.symbol} at ${formatCurrency(result.transaction.price)} (${formatCurrency(result.transaction.total)}).`,
      })
    } else {
      setFeedback({
        type: 'error',
        text: result.error,
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Virtual Trading Simulator</h2>
          <p className="mt-0.5 text-sm text-slate-400">
            Practice buying and selling simulated stocks and cryptocurrencies with LocalStorage persistence.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              resetToFreshAccount()
              setFeedback({ type: 'success', text: 'Account reset to $10,000.00 virtual cash balance.' })
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-500/50 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to $10,000 Cash
          </button>
          <button
            type="button"
            onClick={() => {
              restoreDemoAccount()
              setFeedback({ type: 'success', text: 'Restored starter demo portfolio and $10,000 cash.' })
            }}
            className="rounded-xl border border-purple-500/35 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200 transition hover:bg-purple-500/25"
          >
            Restore Demo Portfolio
          </button>
        </div>
      </div>

      {/* Simulator Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Virtual Cash Available"
          value={formatCurrency(cashBalance)}
          subtitle="Starting virtual cash: $10,000"
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          title="Holdings Market Value"
          value={formatCurrency(portfolioSummary.totalHoldingsValue)}
          subtitle={`${portfolioSummary.enrichedHoldings.length} open positions`}
          icon={TrendingUp}
          accent="purple"
        />
        <StatCard
          title="Unrealized Profit / Loss"
          value={`${portfolioSummary.unrealizedTotalPnl >= 0 ? '+' : ''}${formatCurrency(portfolioSummary.unrealizedTotalPnl)}`}
          change={portfolioSummary.totalReturnPct}
          subtitle="Open positions P&L"
          icon={DollarSign}
          accent={portfolioSummary.unrealizedTotalPnl >= 0 ? 'emerald' : 'rose'}
        />
        <StatCard
          title="Realized Profit / Loss"
          value={`${portfolioSummary.realizedPnl >= 0 ? '+' : ''}${formatCurrency(portfolioSummary.realizedPnl)}`}
          subtitle="Closed trades net P&L"
          icon={DollarSign}
          accent={portfolioSummary.realizedPnl >= 0 ? 'emerald' : 'rose'}
        />
      </div>

      {/* Order Ticket + Current Holdings */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Order Ticket */}
        <form onSubmit={handleSubmit} className="fintech-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Order Execution</h3>
            <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-300">
              Instant Sim Fill
            </span>
          </div>

          {/* Buy / Sell Tabs */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950/80 p-1">
            <button
              type="button"
              onClick={() => {
                setSide('BUY')
                setFeedback(null)
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                side === 'BUY'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              BUY
            </button>
            <button
              type="button"
              onClick={() => {
                setSide('SELL')
                setFeedback(null)
              }}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                side === 'SELL'
                  ? 'bg-rose-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              SELL
            </button>
          </div>

          {/* Asset Type Filter */}
          <div className="mt-4 flex items-center gap-1.5">
            {[
              { id: 'all', label: 'All Assets' },
              { id: 'crypto', label: 'Crypto' },
              { id: 'stock', label: 'Stocks' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setAssetCategory(cat.id)
                  const first =
                    cat.id === 'all'
                      ? allAssets[0]
                      : allAssets.find((a) => a.type === cat.id)
                  if (first && activeAsset?.type !== cat.id && cat.id !== 'all') {
                    setSelectedSymbol(first.symbol)
                  }
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  assetCategory === cat.id
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Asset Selector */}
          <div className="mt-3">
            <label className="mb-1.5 block text-xs font-medium text-slate-400">Select Asset</label>
            <select
              value={activeAsset?.symbol || ''}
              onChange={(e) => {
                setSelectedSymbol(e.target.value)
                setFeedback(null)
              }}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2.5 text-sm font-medium text-white outline-none focus:border-blue-500/60"
            >
              {selectableAssets.map((a) => (
                <option key={a.symbol} value={a.symbol}>
                  {a.symbol} — {a.name} ({formatCurrency(a.price)})
                </option>
              ))}
            </select>
          </div>

          {/* Live Price & Available Balance */}
          {activeAsset && (
            <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800/80 bg-slate-900/50 p-3 text-xs">
              <div>
                <p className="text-slate-400">Market Price</p>
                <p className="mt-0.5 font-mono-num font-bold text-white">
                  {formatCurrency(activeAsset.price)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-slate-400">Available {activeAsset.symbol}</p>
                <p className="mt-0.5 font-mono-num font-bold text-slate-200">{availableShares}</p>
              </div>
            </div>
          )}

          {/* Quantity Input */}
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label className="font-medium text-slate-400">Quantity</label>
              <div className="flex gap-1">
                {[0.25, 0.5, 0.75, 1].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => handleQuickFraction(pct)}
                    className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 hover:bg-slate-700 hover:text-white"
                  >
                    {pct === 1 ? 'MAX' : `${pct * 100}%`}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="number"
              step="any"
              min="0"
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value)
                setFeedback(null)
              }}
              placeholder="0.00"
              className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2.5 font-mono-num text-sm font-semibold text-white outline-none focus:border-blue-500/60"
            />
          </div>

          {/* Estimated Order Total */}
          <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/70 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Estimated Transaction Value</span>
              <span className="font-mono-num text-base font-bold text-white">
                {formatCurrency(estimatedValue)}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
              <span>Simulated Fee</span>
              <span className="font-mono-num text-emerald-400">$0.00 (Demo)</span>
            </div>
          </div>

          {feedback && (
            <div
              className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-xs ${
                feedback.type === 'success'
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <button
            type="submit"
            className={`mt-4 w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition ${
              side === 'BUY'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 shadow-emerald-600/20 hover:from-emerald-500 hover:to-teal-500'
                : 'bg-gradient-to-r from-rose-600 to-pink-600 shadow-rose-600/20 hover:from-rose-500 hover:to-pink-500'
            }`}
          >
            {side === 'BUY' ? `Buy ${activeAsset?.symbol}` : `Sell ${activeAsset?.symbol}`}
          </button>
        </form>

        {/* Current Holdings */}
        <div className="fintech-card rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">Current Holdings</h3>
              <p className="text-xs text-slate-400">
                Click any position to load it into the order ticket
              </p>
            </div>
          </div>

          {portfolioSummary.enrichedHoldings.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-800 text-center text-sm text-slate-400">
              You have no active holdings yet. Place a simulated BUY order on the left to start building your portfolio.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="pb-2.5 font-semibold">Asset</th>
                    <th className="pb-2.5 font-semibold text-right">Qty</th>
                    <th className="pb-2.5 font-semibold text-right">Avg Cost</th>
                    <th className="pb-2.5 font-semibold text-right">Current Price</th>
                    <th className="pb-2.5 font-semibold text-right">Value</th>
                    <th className="pb-2.5 font-semibold text-right">Unrealized P&amp;L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {portfolioSummary.enrichedHoldings.map((item) => {
                    const pos = item.unrealizedPnl >= 0
                    return (
                      <tr
                        key={item.symbol}
                        onClick={() => {
                          setSelectedSymbol(item.symbol)
                          setAssetCategory('all')
                        }}
                        className="cursor-pointer transition hover:bg-slate-900/50"
                      >
                        <td className="py-3 pr-2">
                          <AssetBadge
                            symbol={item.symbol}
                            name={item.name}
                            type={item.type}
                            color={item.color}
                            size="sm"
                          />
                        </td>
                        <td className="py-3 text-right font-mono-num text-slate-200">{item.quantity}</td>
                        <td className="py-3 text-right font-mono-num text-slate-300">
                          {formatCurrency(item.avgPrice)}
                        </td>
                        <td className="py-3 text-right font-mono-num font-semibold text-white">
                          {formatCurrency(item.currentPrice)}
                        </td>
                        <td className="py-3 text-right font-mono-num font-semibold text-white">
                          {formatCurrency(item.marketValue)}
                        </td>
                        <td
                          className={`py-3 text-right font-mono-num font-semibold ${
                            pos ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {pos ? '+' : ''}
                          {formatCurrency(item.unrealizedPnl)} ({formatPercent(item.returnPct)})
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="fintech-card rounded-2xl p-5">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-white">Transaction History</h3>
          <p className="text-xs text-slate-400">
            Complete audit log of simulated trades saved in LocalStorage
          </p>
        </div>

        {transactions.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">No simulated transactions recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 font-semibold">Timestamp</th>
                  <th className="pb-2.5 font-semibold">Action</th>
                  <th className="pb-2.5 font-semibold">Asset</th>
                  <th className="pb-2.5 font-semibold text-right">Quantity</th>
                  <th className="pb-2.5 font-semibold text-right">Execution Price</th>
                  <th className="pb-2.5 font-semibold text-right">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {transactions.map((tx) => (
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
                    <td className="py-3 text-right font-mono-num font-bold text-white">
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
