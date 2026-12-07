export const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸', usdRate: 1.0 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳', usdRate: 84.45 },
  { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺', usdRate: 0.924 },
  { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧', usdRate: 0.788 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵', usdRate: 151.80 },
]

export const QUICK_PAIRS = [
  { from: 'USD', to: 'INR', label: 'USD → INR' },
  { from: 'INR', to: 'USD', label: 'INR → USD' },
  { from: 'EUR', to: 'USD', label: 'EUR → USD' },
  { from: 'GBP', to: 'USD', label: 'GBP → USD' },
  { from: 'USD', to: 'EUR', label: 'USD → EUR' },
  { from: 'USD', to: 'GBP', label: 'USD → GBP' },
  { from: 'USD', to: 'JPY', label: 'USD → JPY' },
]

export function getDemoExchangeRate(fromCode, toCode) {
  const from = CURRENCIES.find((c) => c.code === fromCode)
  const to = CURRENCIES.find((c) => c.code === toCode)
  if (!from || !to) return 1
  return to.usdRate / from.usdRate
}

export function generateExchangeHistory(fromCode, toCode) {
  const currentRate = getDemoExchangeRate(fromCode, toCode)
  const labels = ['D-28', 'D-24', 'D-20', 'D-16', 'D-12', 'D-8', 'D-4', 'Today']
  const seed = fromCode.charCodeAt(0) * 13 + toCode.charCodeAt(0) * 7
  return labels.map((label, idx) => {
    const progress = idx / (labels.length - 1)
    const wave = Math.sin(progress * Math.PI * 2 + seed) * 0.012
    const drift = (1 - progress) * ((seed % 2 === 0 ? -1 : 1) * 0.015)
    const rate = idx === labels.length - 1 ? currentRate : currentRate * (1 + wave + drift)
    return {
      date: label,
      rate: Number(rate.toFixed(currentRate < 1 ? 5 : currentRate > 50 ? 2 : 4)),
    }
  })
}
