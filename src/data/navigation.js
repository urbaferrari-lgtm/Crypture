import {
  ArrowLeftRight,
  Bitcoin,
  BrainCircuit,
  CandlestickChart,
  Gauge,
  LayoutDashboard,
  Newspaper,
  PieChart,
  Repeat,
  Settings,
  Star,
} from 'lucide-react'

export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Stock Market', path: '/stocks', icon: CandlestickChart },
  { label: 'Crypto Market', path: '/crypto', icon: Bitcoin },
  { label: 'Market Sentiment', path: '/sentiment', icon: Gauge },
  { label: 'Trading Simulator', path: '/simulator', icon: Repeat },
  { label: 'My Portfolio', path: '/portfolio', icon: PieChart },
  { label: 'Currency Exchange', path: '/exchange', icon: ArrowLeftRight },
  { label: 'AI Predictor', path: '/predictor', icon: BrainCircuit },
  { label: 'Market News', path: '/news', icon: Newspaper },
  { label: 'Watchlist', path: '/watchlist', icon: Star },
  { label: 'Settings', path: '/settings', icon: Settings },
]
