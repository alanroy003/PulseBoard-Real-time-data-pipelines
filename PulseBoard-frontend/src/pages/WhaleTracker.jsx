// src/pages/WhaleTracker.jsx
import { useState, useEffect } from 'react'
import Navbar from '../components/layout/Navbar'
import WhaleCard from '../components/cards/WhaleCard'
import Spinner from '../components/ui/Spinner'
import { useWhales } from '../hooks/useWhales'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import { getWhaleStats, getWhaleBySymbol } from '../services/analyticsService'
import { fmtUSD } from '../utils/formatters'

const SYMBOLS = ['ALL', 'WETH', 'WBTC', 'SOL', 'BNB']
const TYPES   = ['all', 'buy', 'sell']

export default function WhaleTracker() {
  const [symbol,   setSymbol]   = useState('ALL')
  const [minUsd,   setMinUsd]   = useState('')
  const [tradeType, setTradeType] = useState('all')
  const [stats,    setStats]    = useState(null)
  const [rawBreakdown, setRawBreakdown] = useState([]) // Renamed to avoid confusion

  // Build filter params
  const params = {
    ...(symbol !== 'ALL'    && { symbol }),
    ...(minUsd.trim()       && { min_usd: minUsd.trim() }),
    ...(tradeType !== 'all' && { type: tradeType }),
    ordering: '-tx_at',
  }

  const { data: whales, loading, refetch } = useWhales(params)
  useAutoRefresh(refetch, 30000)

  // Load analytics stats once
  useEffect(() => {
    getWhaleStats(24)
      .then(r => setStats(r.data))
      .catch(console.error)
      
    getWhaleBySymbol(24)
      .then(r => setRawBreakdown(r.data))
      .catch(console.error)
  }, [])

  // DEFENSIVE DATA EXTRACTION
  const trades = Array.isArray(whales) ? whales : (whales?.results ?? [])
  const breakdown = Array.isArray(rawBreakdown) ? rawBreakdown : (rawBreakdown?.results ?? [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">🐋 Whale Tracker</h1>
          <p className="text-sm text-gray-400 mt-1">
            Large DEX trades · auto-refreshes every 30s
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">24h Trades</p>
            <p className="text-2xl font-bold text-gray-800">
              {stats ? (stats.total_txns ?? 0) : '—'}
            </p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">24h Volume</p>
            <p className="text-2xl font-bold text-gray-800">
              {stats?.total_usd ? fmtUSD(stats.total_usd) : '—'}
            </p>
          </div>

          {/* Safe mapping of top 2 symbols from breakdown */}
          {breakdown.slice(0, 2).map(b => (
            <div key={b.base_symbol}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">
                {b.base_symbol} volume
              </p>
              <p className="text-2xl font-bold text-gray-800">{fmtUSD(b.total_usd)}</p>
              <p className="text-xs text-gray-400 mt-1">{b.count} trades</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          {/* Symbol pills */}
          <div className="flex gap-1 bg-white border border-gray-100 p-1 rounded-xl shadow-sm">
            {SYMBOLS.map(s => (
              <button key={s} onClick={() => setSymbol(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition
                  ${symbol === s
                    ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                    : 'text-gray-400 hover:text-gray-700'}`}>
                {s}
              </button>
            ))}
          </div>

          {/* Trade type */}
          <div className="flex gap-1 bg-white border border-gray-100 p-1 rounded-xl shadow-sm">
            {TYPES.map(t => (
              <button key={t} onClick={() => setTradeType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition
                  ${tradeType === t
                    ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                    : 'text-gray-400 hover:text-gray-700'}`}>
                {t}
              </button>
            ))}
          </div>

          {/* Min USD */}
          <input
            type="number"
            placeholder="Min USD (e.g. 100000)"
            value={minUsd}
            onChange={e => setMinUsd(e.target.value)}
            className="pl-4 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-white
                       shadow-sm focus:outline-none focus:border-indigo-400
                       focus:ring-2 focus:ring-indigo-100 w-52 transition"
          />
        </div>

        {/* Trade feed */}
        {loading && <Spinner />}

        {!loading && trades.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🌊</p>
            <p className="font-medium">No whale trades found</p>
            <p className="text-sm mt-1">
              Try lowering the min USD or wait for the next fetch.
            </p>
          </div>
        )}

        {!loading && trades.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {trades.map(tx => <WhaleCard key={tx.id} tx={tx} />)}
          </div>
        )}

      </main>
    </div>
  )
}