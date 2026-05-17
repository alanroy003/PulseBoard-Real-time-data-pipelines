// src/pages/Dashboard.jsx
import { useState, useCallback } from 'react'
import Navbar from '../components/layout/Navbar'
import StatCard from '../components/cards/StatCard'
import LineChart from '../components/charts/LineChart'
import NewsCard from '../components/cards/NewsCard'
import WhaleCard from '../components/cards/WhaleCard'
import IntervalToggle from '../components/ui/IntervalToggle'
import Spinner from '../components/ui/Spinner'
import { useCryptoPrices } from '../hooks/useCryptoPrices'
import { useNews } from '../hooks/useNews'
import { useWhales } from '../hooks/useWhales'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import { toPriceDataset } from '../utils/chartHelpers'
import { fmtPrice } from '../utils/formatters'

const COINS = [
  { id: 'bitcoin',      symbol: 'BTC', icon: '₿' },
  { id: 'ethereum',     symbol: 'Ξ', icon: 'Ξ' },
  { id: 'binancecoin',  symbol: 'BNB', icon: 'B' },
  { id: 'solana',       symbol: 'SOL', icon: '◎' },
]

function CoinCard({ coin }) {
  const { data, loading } = useCryptoPrices(coin.id, { ordering: '-fetched_at' })
  // Defensive check for prices array
  const prices = Array.isArray(data) ? data : (data?.results ?? []);
  const latest = prices[0];

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm animate-pulse">
        <div className="h-3 bg-gray-200 rounded w-1/2 mb-3" />
        <div className="h-7 bg-gray-200 rounded w-3/4 mb-2" />
        <div className="h-3 bg-gray-200 rounded w-1/3" />
      </div>
    )
  }

  return (
    <StatCard
      label={coin.symbol}
      value={latest ? fmtPrice(latest.price_usd) : '—'}
      change={latest?.change_24h_pct}
      icon={coin.icon}
      href={`/crypto/${coin.id}`}
    />
  )
}

export default function Dashboard() {
  const [interval, setInterval] = useState('1D')

  // BTC chart data
  const { data: btcPricesRaw, loading: btcLoading, refetch: refetchBtc } =
    useCryptoPrices('bitcoin', { ordering: '-fetched_at' })
  const btcPrices = Array.isArray(btcPricesRaw) ? btcPricesRaw : (btcPricesRaw?.results ?? []);

  // Latest news
  const { data: newsRaw, loading: newsLoading, refetch: refetchNews } =
    useNews({ ordering: '-published_at' })
  const articles = Array.isArray(newsRaw) ? newsRaw : (newsRaw?.results ?? []);

  // Latest whale trades
  const { data: whalesRaw, loading: whalesLoading, refetch: refetchWhales } =
    useWhales({ ordering: '-tx_at' })
  const whaleTxns = Array.isArray(whalesRaw) ? whalesRaw : (whalesRaw?.results ?? []);

  // Auto-refresh all data every 60s
  const refreshAll = useCallback(() => {
    refetchBtc()
    refetchNews()
    refetchWhales()
  }, [refetchBtc, refetchNews, refetchWhales])

  useAutoRefresh(refreshAll, 60000)

  // Chart helper consumes the safely extracted array
  const { labels, data: chartData } = toPriceDataset(btcPrices)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">
            Live crypto intelligence · auto-refreshes every 60s
          </p>
        </div>

        {/* Row 1 — StatCards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {COINS.map(coin => <CoinCard key={coin.id} coin={coin} />)}
        </div>

        {/* Row 2 — Chart (2/3) + News (1/3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

          {/* BTC Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="font-semibold text-gray-800">Bitcoin Price</h2>
                <p className="text-xs text-gray-400">24h chart</p>
              </div>
              <IntervalToggle value={interval} onChange={setInterval} />
            </div>
            {btcLoading
              ? <Spinner />
              : <LineChart labels={labels} data={chartData} label="BTC/USD" />
            }
          </div>

          {/* Latest News */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-gray-800">Latest News</h2>
              <a href="/news" className="text-xs text-indigo-600 hover:underline">
                View all →
              </a>
            </div>
            {newsLoading
              ? <Spinner />
              : (
                <div className="flex flex-col gap-3">
                  {articles.slice(0, 5).map((item) => (
                    <NewsCard key={item.id} article={item} />
                  ))}
                  {articles.length === 0 && (
                    <p className="text-sm text-gray-400">No news yet.</p>
                  )}
                </div>
              )
            }
          </div>
        </div>

        {/* Row 3 — Whale Trades */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="font-semibold text-gray-800">🐋 Recent Whale Trades</h2>
              <p className="text-xs text-gray-400">DEX trades above $50k</p>
            </div>
            <a href="/whales" className="text-xs text-indigo-600 hover:underline">
              View all →
            </a>
          </div>
          {whalesLoading
            ? <Spinner />
            : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {whaleTxns.slice(0, 4).map(tx => (
                  <WhaleCard key={tx.id} tx={tx} />
                ))}
                {whaleTxns.length === 0 && (
                  <p className="text-sm text-gray-400">No whale trades yet.</p>
                )}
              </div>
            )
          }
        </div>

      </main>
    </div>
  )
}