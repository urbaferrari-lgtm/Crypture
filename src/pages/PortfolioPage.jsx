import { useMemo, useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { DollarSign, Percent, Plus, Trash2, TrendingUp, Wallet } from 'lucide-react'
import AssetBadge from '../components/AssetBadge'
import PriceChart from '../components/PriceChart'
import StatCard from '../components/StatCard'
import { useMarket } from '../context/MarketContext'
import { generatePortfolioGrowthSeries } from '../utils/calculations'
import { formatCurrency, formatPercent } from '../utils/formatters'

export default function PortfolioPage() {
  const {
    allAssets,
    assetsMap,
    portfolioSummary,
    cashBalance,
    totalAccountValue,
    addDemoHolding,
    removeHolding,
    setSelectedAssetModal,
  } = useMarket()

  const [timeframe, setTimeframe] = useState('1M')
  const [showAddForm, setShowAddForm] = useState(false)
  const [newSymbol, setNewSymbol] = useState('SOL')
  const [newQty, setNewQty] = useState('5')
  const [newPrice, setNewPrice] = useState('')
  const [formMsg, setFormMsg] = useState(null)

  const growthSeries = useMemo(
    () =>
      generatePortfolioGrowthSeries(
        portfolioSummary.totalHoldingsValue,
        portfolioSummary.totalInvested,
        timeframe
      ).map((pt) => ({ label: pt.label, price: pt.value })),
    [portfolioSummary.totalHoldingsValue, portfolioSummary.totalInvested, timeframe]
  )

  function handleAddAsset(e) {
    e.preventDefault()
    const asset = assetsMap[newSymbol]
    const entryPrice = Number(newPrice) > 0 ? Number(newPrice) : asset?.price
    const res = addDemoHolding({
      symbol: newSymbol,
      quantity: Number(newQty),
      avgPrice: entryPrice,
    })
    if (res.ok) {
      setFormMsg(null)
      setShowAddForm(false)
      setNewPrice('')
    } else {
      setFormMsg(res.error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Portfolio Calculator</h2>
          <p className="mt-0.5 text-sm text-slate-400">
            Dynamic valuation, asset allocation breakdown, and performance tracking across demo holdings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:from-blue-500 hover:to-purple-500"
        >
          <Plus className="h-4 w-4" />
          Add Demo Asset
        </button>
      </div>

      {/* Add Demo Asset Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddAsset}
          className="fintech-card rounded-2xl border border-blue-500/35 p-5"
        >
          <h3 className="text-sm font-semibold text-white">Add Demo Position to Portfolio</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            All totals, returns, and allocation charts recalculate automatically.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Asset</label>
              <select
                value={newSymbol}
                onChange={(e) => setNewSymbol(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs text-white outline-none"
              >
                {allAssets.map((a) => (
                  <option key={a.symbol} value={a.symbol}>
                    {a.symbol} — {a.name} ({formatCurrency(a.price)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Quantity</label>
              <input
                type="number"
                step="any"
                min="0"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 font-mono-num text-xs text-white outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Avg Purchase Price (Optional)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder={`Default: ${formatCurrency(assetsMap[newSymbol]?.price || 0)}`}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 font-mono-num text-xs text-white outline-none"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Add Position
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
          {formMsg && <p className="mt-2 text-xs text-rose-400">{formMsg}</p>}
        </form>
      )}

      {/* Portfolio KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Portfolio Value"
          value={formatCurrency(portfolioSummary.totalHoldingsValue)}
          subtitle={`Account w/ Cash: ${formatCurrency(totalAccountValue)}`}
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          title="Total Invested Amount"
          value={formatCurrency(portfolioSummary.totalInvested)}
          subtitle={`Virtual Cash: ${formatCurrency(cashBalance)}`}
          icon={DollarSign}
          accent="purple"
        />
        <StatCard
          title="Total Profit / Loss"
          value={`${portfolioSummary.unrealizedTotalPnl >= 0 ? '+' : ''}${formatCurrency(portfolioSummary.unrealizedTotalPnl)}`}
          change={portfolioSummary.totalReturnPct}
          subtitle="Unrealized holdings P&L"
          icon={TrendingUp}
          accent={portfolioSummary.unrealizedTotalPnl >= 0 ? 'emerald' : 'rose'}
        />
        <StatCard
          title="Percentage Return"
          value={formatPercent(portfolioSummary.totalReturnPct)}
          subtitle={`Realized P&L: ${formatCurrency(portfolioSummary.realizedPnl)}`}
          icon={Percent}
          accent={portfolioSummary.totalReturnPct >= 0 ? 'emerald' : 'rose'}
        />
      </div>

      {/* Growth Line Chart + Asset Allocation Pie Chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="fintech-card rounded-2xl p-5 xl:col-span-2">
          <PriceChart
            data={growthSeries}
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            positive={portfolioSummary.unrealizedTotalPnl >= 0}
            height={285}
            title="Portfolio Growth Curve"
            subtitle="Simulated historical holdings valuation"
          />
        </div>

        <div className="fintech-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <h3 className="text-base font-semibold text-white">Asset Allocation</h3>
            <p className="text-xs text-slate-400">Weighting by current market value</p>
          </div>

          {portfolioSummary.allocation.length === 0 ? (
            <div className="flex h-56 items-center justify-center text-xs text-slate-400">
              Add demo assets to view allocation chart.
            </div>
          ) : (
            <>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={portfolioSummary.allocation}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {portfolioSummary.allocation.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} stroke="rgba(15,23,42,0.8)" />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: '#020617',
                        borderColor: 'rgba(148,163,184,0.2)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {portfolioSummary.allocation.map((slice) => (
                  <div key={slice.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="font-semibold text-slate-200">{slice.name}</span>
                    </div>
                    <span className="font-mono-num text-slate-300">
                      {slice.percentage}% ({formatCurrency(slice.value)})
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Holdings Table */}
      <div className="fintech-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">Holdings Breakdown</h3>
            <p className="text-xs text-slate-400">
              Individual asset performance, average purchase price, and current market valuation
            </p>
          </div>
        </div>

        {portfolioSummary.enrichedHoldings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
            No holdings in portfolio. Click &ldquo;Add Demo Asset&rdquo; above or trade in the Simulator.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="pb-3 font-semibold">Asset</th>
                  <th className="pb-3 font-semibold text-right">Quantity</th>
                  <th className="pb-3 font-semibold text-right">Avg Purchase Price</th>
                  <th className="pb-3 font-semibold text-right">Current Market Price</th>
                  <th className="pb-3 font-semibold text-right">Invested</th>
                  <th className="pb-3 font-semibold text-right">Market Value</th>
                  <th className="pb-3 font-semibold text-right">Performance (P&amp;L)</th>
                  <th className="pb-3 font-semibold text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {portfolioSummary.enrichedHoldings.map((item) => {
                  const pos = item.unrealizedPnl >= 0
                  return (
                    <tr key={item.symbol} className="hover:bg-slate-900/40">
                      <td
                        className="cursor-pointer py-3.5 pr-3"
                        onClick={() => assetsMap[item.symbol] && setSelectedAssetModal(assetsMap[item.symbol])}
                      >
                        <AssetBadge
                          symbol={item.symbol}
                          name={item.name}
                          type={item.type}
                          color={item.color}
                          size="sm"
                        />
                      </td>
                      <td className="py-3.5 text-right font-mono-num text-slate-200">{item.quantity}</td>
                      <td className="py-3.5 text-right font-mono-num text-slate-300">
                        {formatCurrency(item.avgPrice)}
                      </td>
                      <td className="py-3.5 text-right font-mono-num font-semibold text-white">
                        {formatCurrency(item.currentPrice)}
                      </td>
                      <td className="py-3.5 text-right font-mono-num text-slate-300">
                        {formatCurrency(item.investedAmount)}
                      </td>
                      <td className="py-3.5 text-right font-mono-num font-bold text-white">
                        {formatCurrency(item.marketValue)}
                      </td>
                      <td
                        className={`py-3.5 text-right font-mono-num font-semibold ${
                          pos ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {pos ? '+' : ''}
                        {formatCurrency(item.unrealizedPnl)} ({formatPercent(item.returnPct)})
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => removeHolding(item.symbol)}
                          className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400"
                          title={`Remove ${item.symbol}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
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
  )
}
