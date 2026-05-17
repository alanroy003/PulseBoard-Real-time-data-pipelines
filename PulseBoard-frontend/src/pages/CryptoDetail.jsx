// src/pages/CryptoDetail.jsx
import { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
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
import { toPriceDataset } from '../utils/chartHelpers'
import { fmtPrice} from '../utils/formatters'
import { useState } from 'react'

// Map coinId → CMC/CryptoCompare symbol
const COIN_SYMBOL_MAP = {
  bitcoin:     'BTC',
  ethereum:    'ETH',
  binancecoin: 'BNB',
  solana:      'SOL',
}

export default function CryptoDetail() {
  const { id: coinId } = useParams()
  const symbol = COIN_SYMBOL_MAP[coinId] ?? coinId.toUpperCase()
  const [interval, setInterval] = useState('1D')

  const { data: prices, loading: pricesLoading } =
    useCryptoPrices(coinId, { ordering: '-fetched_at' })

  const { data: news, loading: newsLoading } =
    useNews({ coin: symbol })

  const { data: whales, loading: whalesLoading } =
    useWhales({ symbol })

  // Compute stats from price array
  const stats = useMemo(() => {
    if (!prices || prices.length === 0) return null
    const vals = prices.map(p => parseFloat(p.price_usd))
    return {
      current:    prices[0]?.price_usd,
      change:     prices[0]?.change_24h_pct,
      market_cap: prices[0]?.market_cap,
      high:       Math.max(...vals),
      low:        Math.min(...vals),
    }
  }, [prices])

  const { labels, data: chartData } = toPriceDataset(prices)

  const articles  = Array.isArray(news)   ? news   : (news?.results   ?? [])
  const whaleTxns = Array.isArray(whales) ? whales : (whales?.results ?? [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">

        {/* Breadcrumb */}
        <div className="mb-6">
          <Link to="/" className="text-sm text-indigo-600 hover:underline">
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1 capitalize">
            {coinId.replace('-', ' ')}
            <span className="text-gray-400 font-normal ml-2 text-lg">
              ({symbol})
            </span>
          </h1>
        </div>

        {/* StatCards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Current Price"
            value={stats ? fmtPrice(stats.current) : '—'}
            change={stats?.change}
          />
          <StatCard
            label="24h High"
            value={stats ? fmtPrice(stats.high) : '—'}
          />
          <StatCard
            label="24h Low"
            value={stats ? fmtPrice(stats.low) : '—'}
          />
          <StatCard
            label="Market Cap"
            value={stats?.market_cap
              ? fmtUSD(stats.market_cap)
              : '—'}
          />
        </div>

        {/* Full chart */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-800">Price History</h2>
            <IntervalToggle value={interval} onChange={setInterval} />
          </div>
          {pricesLoading
            ? <Spinner />
            : <LineChart labels={labels} data={chartData} label={`${symbol}/USD`} />
          }
        </div>

        {/* Related news + whale trades side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Related News */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h2 className="font-semibold text-gray-800 mb-4">
              {symbol} News
            </h2>
            {newsLoading ? <Spinner /> : (
              <div className="flex flex-col gap-3">
                {articles.slice(0, 5).map(a => (
                  <NewsCard key={a.id} article={a} compact />
                ))}
                {articles.length === 0 && (
                  <p className="text-sm text-gray-400">No news tagged {symbol} yet.</p>
                )}
              </div>
            )}
          </div>

          {/* Related Whale Trades */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h2 className="font-semibold text-gray-800 mb-4">
              {symbol} Whale Trades
            </h2>
            {whalesLoading ? <Spinner /> : (
              <div className="flex flex-col gap-3">
                {whaleTxns.slice(0, 3).map(tx => (
                  <WhaleCard key={tx.id} tx={tx} />
                ))}
                {whaleTxns.length === 0 && (
                  <p className="text-sm text-gray-400">
                    No whale trades for {symbol} yet.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  )
}