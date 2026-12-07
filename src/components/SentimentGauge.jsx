import { getSentimentBadgeStyle, getSentimentLabel } from '../data/sentimentData'

export function SentimentBadge({ score, label }) {
  const resolvedLabel = label || getSentimentLabel(score)
  const cls = getSentimentBadgeStyle(resolvedLabel)
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {resolvedLabel}
    </span>
  )
}

export function SentimentGauge({ score = 72, label }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0))
  const resolvedLabel = label || getSentimentLabel(clamped)
  const angle = -90 + (clamped / 100) * 180

  const strokeColor =
    clamped >= 75
      ? '#10b981'
      : clamped >= 60
        ? '#22c55e'
        : clamped >= 45
          ? '#f59e0b'
          : '#f43f5e'

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-32 w-56">
        <svg viewBox="0 0 200 110" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="sentimentArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="75%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          {/* Background Track */}
          <path
            d="M 20 95 A 80 80 0 0 1 180 95"
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Colored Track */}
          <path
            d="M 20 95 A 80 80 0 0 1 180 95"
            fill="none"
            stroke="url(#sentimentArcGrad)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray="251.2"
            strokeDashoffset={251.2 * (1 - clamped / 100)}
          />
          {/* Needle */}
          <g transform={`translate(100, 95) rotate(${angle})`}>
            <line x1="0" y1="0" x2="0" y2="-62" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
            <circle cx="0" cy="0" r="6" fill={strokeColor} stroke="#0f172a" strokeWidth="2" />
          </g>
        </svg>
        <div className="absolute inset-x-0 bottom-0 text-center">
          <span className="font-mono-num text-3xl font-extrabold text-white">{clamped}</span>
          <span className="text-sm text-slate-400"> / 100</span>
        </div>
      </div>
      <div className="mt-2">
        <SentimentBadge score={clamped} label={resolvedLabel} />
      </div>
    </div>
  )
}
