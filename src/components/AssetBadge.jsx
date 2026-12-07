export default function AssetBadge({ symbol, name, type, color = '#3b82f6', size = 'md' }) {
  const dims =
    size === 'sm'
      ? 'h-8 w-8 text-xs rounded-lg'
      : size === 'lg'
        ? 'h-11 w-11 text-sm rounded-xl'
        : 'h-9 w-9 text-xs rounded-xl'

  return (
    <div className="flex items-center gap-3 min-w-0">
      <div
        className={`flex shrink-0 items-center justify-center font-mono-num font-bold text-white shadow-inner ${dims}`}
        style={{
          background: `linear-gradient(135deg, ${color}35 0%, ${color}15 100%)`,
          border: `1px solid ${color}55`,
          color,
        }}
      >
        {symbol.slice(0, 4)}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="truncate font-semibold text-slate-100">{symbol}</span>
          {type && (
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide ${
                type === 'crypto'
                  ? 'bg-purple-500/15 text-purple-300'
                  : 'bg-blue-500/15 text-blue-300'
              }`}
            >
              {type}
            </span>
          )}
        </div>
        {name && <p className="truncate text-xs text-slate-400">{name}</p>}
      </div>
    </div>
  )
}
