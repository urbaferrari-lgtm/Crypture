import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MarketProvider } from './context/MarketContext'
import MainLayout from './layout/MainLayout'
import AIPredictorPage from './pages/AIPredictorPage'
import CryptoMarketPage from './pages/CryptoMarketPage'
import CurrencyExchangePage from './pages/CurrencyExchangePage'
import DashboardPage from './pages/DashboardPage'
import MarketNewsPage from './pages/MarketNewsPage'
import MarketSentimentPage from './pages/MarketSentimentPage'
import PortfolioPage from './pages/PortfolioPage'
import SettingsPage from './pages/SettingsPage'
import StockMarketPage from './pages/StockMarketPage'
import TradingSimulatorPage from './pages/TradingSimulatorPage'
import WatchlistPage from './pages/WatchlistPage'

export default function App() {
  return (
    <MarketProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/stocks" element={<StockMarketPage />} />
            <Route path="/crypto" element={<CryptoMarketPage />} />
            <Route path="/sentiment" element={<MarketSentimentPage />} />
            <Route path="/simulator" element={<TradingSimulatorPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/exchange" element={<CurrencyExchangePage />} />
            <Route path="/predictor" element={<AIPredictorPage />} />
            <Route path="/news" element={<MarketNewsPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MarketProvider>
  )
}
