import { useMemo, useState } from 'react'
import { Clock, Newspaper, Search, X } from 'lucide-react'
import { MARKET_NEWS, NEWS_CATEGORIES } from '../data/newsData'
import { useMarket } from '../context/MarketContext'

export default function MarketNewsPage() {
  const { assetsMap, setSelectedAssetModal } = useMarket()
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeArticle, setActiveArticle] = useState(null)

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return MARKET_NEWS.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      return catMatch && textMatch
    })
  }, [selectedCategory, searchQuery])

  const impactColors = {
    Bullish: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Bearish: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    Neutral: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Market News &amp; Briefings</h2>
        <p className="mt-0.5 text-sm text-slate-400">
          Simulated financial headlines across equities, digital assets, macroeconomics, and technology.
        </p>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-1.5">
          {NEWS_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search news headlines..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500/60"
          />
        </div>
      </div>

      {/* News Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredNews.map((article) => (
          <article
            key={article.id}
            onClick={() => setActiveArticle(article)}
            className="fintech-card fintech-card-hover flex cursor-pointer flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg bg-blue-500/15 px-2.5 py-1 text-[11px] font-semibold text-blue-300">
                  {article.category}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                    impactColors[article.impact] || impactColors.Neutral
                  }`}
                >
                  {article.impact} Bias
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold leading-snug text-white">{article.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{article.description}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {article.timestamp}
                </span>
                <span>• {article.readTime}</span>
              </div>

              <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
                {article.relatedSymbols.map((sym) => {
                  const asset = assetsMap[sym]
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => asset && setSelectedAssetModal(asset)}
                      className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-slate-200 hover:border-blue-500/50 hover:text-white"
                    >
                      {sym}
                    </button>
                  )
                })}
              </div>
            </div>
          </article>
        ))}
      </div>

      {filteredNews.length === 0 && (
        <div className="fintech-card rounded-2xl p-10 text-center text-sm text-slate-400">
          <Newspaper className="mx-auto mb-2 h-8 w-8 text-slate-600" />
          No simulated news articles matched your filter.
        </div>
      )}

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="fintech-card w-full max-w-xl rounded-2xl border border-slate-700/70 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-lg bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-300">
                {activeArticle.category}
              </span>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-3 text-lg font-bold text-white">{activeArticle.title}</h3>
            <p className="mt-1 text-xs text-slate-400">
              {activeArticle.timestamp} • {activeArticle.readTime} • Simulated MarketBrief
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-200">{activeArticle.description}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{activeArticle.details}</p>
          </div>
        </div>
      )}
    </div>
  )
}
