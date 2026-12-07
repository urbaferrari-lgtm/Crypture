import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

export default function StatCard({
  title,
  value,
  change,
  changeLabel,
  subtitle,
  icon: Icon,
  accent = 'blue',
  onClick,
}) {
  const accentColors = {
    blue: 'from-blue-500/20 to-indigo-500/5 text-blue-400 border-blue-500/25',
    purple: 'from-purple-500/20 to-fuchsia-500/5 text-purple-400 border-purple-500/25',
    emerald: 'from-emerald-500/20 to-teal-500/5 text-emerald-400 border-emerald-500/25',
    amber: 'from-amber-500/20 to-orange-500/5 text-amber-400 border-amber-500/25',
    rose: 'from-rose-500/20 to-pink-500/5 text-rose-400 border-rose-500/25',
  }

  const hasChange = change !== undefined && change !== null
  const isPositive = Number(change) >= 0

  return (
    <div
      onClick={onClick}
      className={`fintech-card fintech-card-hover rounded-2xl p-4 sm:p-5 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 truncate font-mono-num text-2xl font-bold tracking-tight text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${accentColors[accent] || accentColors.blue}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {hasChange && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono-num font-semibold ${
              isPositive
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-rose-500/15 text-rose-400'
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {isPositive ? '+' : ''}
            {Number(change).toFixed(2)}%
          </span>
        )}
        {changeLabel && <span className="font-medium text-slate-300">{changeLabel}</span>}
        {subtitle && <span className="text-slate-400">{subtitle}</span>}
      </div>
    </div>
  )
}
