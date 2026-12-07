import { useId } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '../utils/formatters'

const TIMEFRAMES = ['1D', '1W', '1M', '3M', '1Y', 'ALL']

export default function PriceChart({
  data = [],
  timeframe,
  onTimeframeChange,
  positive = true,
  height = 290,
  title,
  subtitle,
  currency = 'USD',
  showTimeframes = true,
  dataKey = 'price',
}) {
  const gradId = useId().replace(/:/g, '')
  const strokeColor = positive ? '#10b981' : '#f43f5e'

  return (
    <div className="w-full">
      {(title || showTimeframes) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && <h3 className="text-base font-semibold text-white">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
          </div>
          {showTimeframes && onTimeframeChange && (
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/80 p-1">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => onTimeframeChange(tf)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    timeframe === tf
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.34} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.08)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={66}
              tickFormatter={(v) => formatCurrency(v, currency)}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null
                const val = payload[0].value
                return (
                  <div className="rounded-xl border border-slate-700/80 bg-slate-950/95 px-3 py-2 shadow-xl backdrop-blur">
                    <p className="text-[11px] font-medium text-slate-400">{label}</p>
                    <p className="mt-0.5 font-mono-num text-sm font-bold text-white">
                      {formatCurrency(val, currency)}
                    </p>
                  </div>
                )
              }}
            />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={strokeColor}
              strokeWidth={2.2}
              fillOpacity={1}
              fill={`url(#${gradId})`}
              activeDot={{ r: 5, fill: strokeColor, stroke: '#0f172a', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
