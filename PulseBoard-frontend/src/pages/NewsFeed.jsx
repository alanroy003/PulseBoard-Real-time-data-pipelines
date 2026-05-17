// src/pages/NewsFeed.jsx
import { useState } from 'react'
import Navbar from '../components/layout/Navbar'
import NewsCard from '../components/cards/NewsCard'
import Spinner from '../components/ui/Spinner'
import { useNews } from '../hooks/useNews'

const SENTIMENTS = ['all', 'bullish', 'neutral', 'bearish']

const SENTIMENT_STYLE = {
  all:     'bg-gray-100 text-gray-700',
  bullish: 'bg-green-100 text-green-700',
  neutral: 'bg-gray-100 text-gray-600',
  bearish: 'bg-red-100 text-red-700',
}

export default function NewsFeed() {
  const [sentiment, setSentiment] = useState('all')
  const [coin, setCoin]           = useState('')
  const [page, setPage]           = useState(1)

  const params = {
    ...(sentiment !== 'all' && { sentiment }),
    ...(coin.trim() && { coin: coin.trim().toUpperCase() }),
    page,
  }

  const { data, loading, error } = useNews(params)

  // data might be paginated: { count, next, previous, results }
  // or a plain array — handle both
  const articles = Array.isArray(data) ? data : (data?.results ?? [])
  const hasNext  = !Array.isArray(data) && !!data?.next
  const hasPrev  = !Array.isArray(data) && !!data?.previous

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Crypto News</h1>
          <p className="text-sm text-gray-400 mt-1">
            Aggregated from 50+ sources · sentiment scored
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">

          {/* Sentiment tabs */}
          <div className="flex gap-1 bg-white border border-gray-100 p-1 rounded-xl shadow-sm">
            {SENTIMENTS.map(s => (
              <button key={s} onClick={() => { setSentiment(s); setPage(1) }}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition
                  ${sentiment === s
                    ? SENTIMENT_STYLE[s] + ' shadow-sm'
                    : 'text-gray-400 hover:text-gray-700'}`}>
                {s}
              </button>
            ))}
          </div>

          {/* Coin filter */}
          <div className="relative">
            <input
              type="text"
              placeholder="Filter by coin (BTC, ETH…)"
              value={coin}
              onChange={e => { setCoin(e.target.value); setPage(1) }}
              className="pl-4 pr-4 py-2 text-sm border border-gray-200 rounded-xl
                         bg-white shadow-sm focus:outline-none focus:border-indigo-400
                         focus:ring-2 focus:ring-indigo-100 w-52 transition"
            />
          </div>

          {/* Result count */}
          {!loading && (
            <span className="text-sm text-gray-400 ml-auto">
              {Array.isArray(data) ? data.length : data?.count ?? 0} articles
            </span>
          )}
        </div>

        {/* Articles grid */}
        {loading && <Spinner />}

        {!loading && error && (
          <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-600">
            Failed to load news. Check your API connection.
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">📰</p>
            <p className="font-medium">No articles found</p>
            <p className="text-sm mt-1">Try changing the filter or wait for next fetch.</p>
          </div>
        )}

        {!loading && articles.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {articles.map(a => <NewsCard key={a.id} article={a} />)}
          </div>
        )}

        {/* Pagination */}
        {!loading && (hasPrev || hasNext) && (
          <div className="flex justify-center gap-3 mt-8">
            <button onClick={() => setPage(p => p - 1)} disabled={!hasPrev}
              className="px-4 py-2 rounded-xl text-sm border border-gray-200 bg-white
                         disabled:opacity-40 hover:border-indigo-300 transition">
              ← Previous
            </button>
            <span className="px-4 py-2 text-sm text-gray-500">Page {page}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={!hasNext}
              className="px-4 py-2 rounded-xl text-sm border border-gray-200 bg-white
                         disabled:opacity-40 hover:border-indigo-300 transition">
              Next →
            </button>
          </div>
        )}

      </main>
    </div>
  )
}