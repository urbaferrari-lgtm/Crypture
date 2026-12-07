export function getSentimentLabel(score) {
  if (score >= 80) return 'Strong Bullish'
  if (score >= 62) return 'Bullish'
  if (score >= 45) return 'Neutral'
  if (score >= 28) return 'Bearish'
  return 'Strong Bearish'
}

export function getSentimentBadgeStyle(label) {
  switch (label) {
    case 'Strong Bullish':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
    case 'Bullish':
      return 'bg-green-500/15 text-green-300 border-green-500/30'
    case 'Neutral':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    case 'Bearish':
      return 'bg-orange-500/15 text-orange-300 border-orange-500/30'
    case 'Strong Bearish':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/35'
    default:
      return 'bg-slate-500/15 text-slate-300 border-slate-500/30'
  }
}

export const GLOBAL_SENTIMENT = {
  confidenceScore: 72,
  label: 'Bullish',
  bullishPct: 58,
  neutralPct: 24,
  bearishPct: 18,
  fearGreedIndex: 71,
  institutionalFlowScore: 76,
  retailMomentumScore: 68,
}

export const SENTIMENT_TREND_HISTORY = [
  { date: 'Nov 03', bullish: 44, neutral: 29, bearish: 27, confidence: 56 },
  { date: 'Nov 07', bullish: 47, neutral: 27, bearish: 26, confidence: 59 },
  { date: 'Nov 11', bullish: 51, neutral: 25, bearish: 24, confidence: 62 },
  { date: 'Nov 15', bullish: 49, neutral: 26, bearish: 25, confidence: 60 },
  { date: 'Nov 19', bullish: 54, neutral: 24, bearish: 22, confidence: 66 },
  { date: 'Nov 23', bullish: 57, neutral: 23, bearish: 20, confidence: 69 },
  { date: 'Nov 27', bullish: 55, neutral: 25, bearish: 20, confidence: 68 },
  { date: 'Dec 02', bullish: 58, neutral: 24, bearish: 18, confidence: 72 },
]
