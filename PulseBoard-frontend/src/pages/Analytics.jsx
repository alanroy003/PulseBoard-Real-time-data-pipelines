// src/pages/Analytics.jsx
import { useState, useEffect } from 'react'
import Navbar from '../components/layout/Navbar'
import LineChart from '../components/charts/LineChart'
import Spinner from '../components/ui/Spinner'
import { getSentimentSummary, getWhaleStats, getDailySummary } from '../services/analyticsService'
import { fmtUSD, fmtDate } from '../utils/formatters'

const SENTIMENT_COLORS = {
  bullish: '#22c55e',
  neutral:  '#94a3b8',
  bearish:  '#ef4444',
}

function SentimentBar({ sentiment, count, total }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div className="mb-4">
      <div className="flex justify-between text-sm mb-1">
        <span className="capitalize font-medium text-gray-700">{sentiment}</span>
        <span className="text-gray-500">{count} articles ({pct}%)</span>
      </div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${pct}%`,
            backgroundColor: SENTIMENT_COLORS[sentiment] ?? '#94a3b8'
          }}
        />
      </div>
    </div>
  )
}

export default function Analytics() {
  const [rawSentiment, setRawSentiment] = useState([])
  const [whaleStats, setWhaleStats] = useState(null)
  const [rawSummary, setRawSummary] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getSentimentSummary(),
      getWhaleStats(24),
      getDailySummary({ category: 'crypto', identifier: 'bitcoin', days: 30 }),
    ])
      .then(([s, w, d]) => {
        setRawSentiment(s.data)
        setWhaleStats(w.data)
        setRawSummary(d.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // DEFENSIVE DATA EXTRACTION
  const sentiment = Array.isArray(rawSentiment) ? rawSentiment : (rawSentiment?.results ?? [])
  const summary = Array.isArray(rawSummary) ? rawSummary : (rawSummary?.results ?? [])

  const totalArticles = sentiment.reduce((acc, s) => acc + (s.count || 0), 0)

  const chartLabels = summary.map(d => d.date ? fmtDate(d.date) : '')
  const chartData   = summary.map(d => parseFloat(d.avg_value || 0))

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-400 mt-1">Sentiment overview · whale volume · price trends</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Sentiment breakdown */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-semibold text-gray-800 mb-4">News Sentiment</h2>
              {sentiment.length === 0
                ? <p className="text-sm text-gray-400">No sentiment data yet.</p>
                : sentiment.map(s => (
                    <SentimentBar
                      key={s.sentiment}
                      sentiment={s.sentiment}
                      count={s.count}
                      total={totalArticles}
                    />
                  ))
              }
              <p className="text-xs text-gray-400 mt-4">
                Based on {totalArticles} articles
              </p>
            </div>

            {/* Whale volume */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="font-semibold text-gray-800 mb-4">Whale Activity (24h)</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400 mb-1">Total volume</p>
                  <p className="text-xl font-bold text-gray-800">
                    {whaleStats?.total_usd ? fmtUSD(whaleStats.total_usd) : '—'}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400 mb-1">Total trades</p>
                  <p className="text-xl font-bold text-gray-800">
                    {whaleStats?.total_txns ?? '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* 30-day BTC trend */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm lg:col-span-2">
              <h2 className="font-semibold text-gray-800 mb-4">Bitcoin — 30 Day Average Price</h2>
              {summary.length === 0
                ? (
                  <div className="text-center py-10 text-gray-400">
                    <p className="text-sm">No summary data yet.</p>
                    <p className="text-xs mt-1">
                      Daily summaries are generated at midnight — check back tomorrow.
                    </p>
                  </div>
                ) : (
                  <LineChart labels={chartLabels} data={chartData} label="BTC Avg Price" />
                )
              }
            </div>

          </div>
        )}
      </main>
    </div>
  )
}