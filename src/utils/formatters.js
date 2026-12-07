const CURRENCY_LOCALES = {
  USD: { symbol: '$', locale: 'en-US' },
  INR: { symbol: '₹', locale: 'en-IN' },
  EUR: { symbol: '€', locale: 'de-DE' },
  GBP: { symbol: '£', locale: 'en-GB' },
  JPY: { symbol: '¥', locale: 'ja-JP' },
}

export function formatCurrency(value, currency = 'USD', forceDecimals) {
  const num = Number(value) || 0
  const abs = Math.abs(num)
  const decimals =
    forceDecimals !== undefined
      ? forceDecimals
      : currency === 'JPY'
        ? 0
        : abs > 0 && abs < 0.01
          ? 5
          : abs > 0 && abs < 5
            ? 4
            : 2

  const meta = CURRENCY_LOCALES[currency] || CURRENCY_LOCALES.USD
  const formatted = Math.abs(num).toLocaleString(meta.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
  return `${num < 0 ? '-' : ''}${meta.symbol}${formatted}`
}

export function formatCompactCurrency(value, currency = 'USD') {
  const num = Number(value) || 0
  const meta = CURRENCY_LOCALES[currency] || CURRENCY_LOCALES.USD
  const abs = Math.abs(num)
  const sign = num < 0 ? '-' : ''

  if (abs >= 1e12) return `${sign}${meta.symbol}${(abs / 1e12).toFixed(2)}T`
  if (abs >= 1e9) return `${sign}${meta.symbol}${(abs / 1e9).toFixed(2)}B`
  if (abs >= 1e6) return `${sign}${meta.symbol}${(abs / 1e6).toFixed(2)}M`
  if (abs >= 1e3) return `${sign}${meta.symbol}${(abs / 1e3).toFixed(2)}K`
  return formatCurrency(num, currency)
}

export function formatNumber(value, decimals = 2) {
  const num = Number(value) || 0
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatCompactSupply(value, symbol = '') {
  const num = Number(value) || 0
  let formatted = ''
  if (num >= 1e9) formatted = `${(num / 1e9).toFixed(2)}B`
  else if (num >= 1e6) formatted = `${(num / 1e6).toFixed(2)}M`
  else if (num >= 1e3) formatted = `${(num / 1e3).toFixed(1)}K`
  else formatted = num.toLocaleString('en-US')
  return symbol ? `${formatted} ${symbol}` : formatted
}

export function formatPercent(value, showPlus = true) {
  const num = Number(value) || 0
  const prefix = showPlus && num > 0 ? '+' : ''
  return `${prefix}${num.toFixed(2)}%`
}

export function formatTimestamp(isoString) {
  try {
    const date = new Date(isoString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return isoString
  }
}
