// src/pages/Pipeline.jsx
import { useState, useEffect } from 'react'
import Navbar from '../components/layout/Navbar'
import Spinner from '../components/ui/Spinner'
import api from '../services/api'
import { fmtDate, timeAgo } from '../utils/formatters'

const SOURCE_LABELS = {
  'coingecko':          { label: 'CoinGecko',    icon: '📈' },
  'cryptocompare-news': { label: 'CryptoCompare', icon: '📰' },
  'cmc-dex':            { label: 'CMC DEX',       icon: '🐋' },
}

function StatusBadge({ status }) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full
      ${status === 'success'
        ? 'bg-green-100 text-green-700'
        : 'bg-red-100 text-red-600'}`}>
      {status === 'success' ? '✓ success' : '✗ error'}
    </span>
  )
}

export default function Pipeline() {
  const [rawLogs, setRawLogs] = useState([]) // Renamed for clarity
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get('/pipeline/logs/')
      .then(r => {
        // Capture the full response data
        setRawLogs(r.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // DEFENSIVE DATA EXTRACTION
  // Ensures logs is ALWAYS an array even if the API returns a paginated object
  const logs = Array.isArray(rawLogs) ? rawLogs : (rawLogs?.results ?? [])

  const sourceGroups = ['coingecko', 'cryptocompare-news', 'cmc-dex'].map(src => ({
    src,
    // logs.find will now work because 'logs' is guaranteed to be an array
    latest: logs.find(l => l.source_name === src),
  }))

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-8">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Pipeline Status</h1>
          <p className="text-sm text-gray-400 mt-1">
            Automated data fetches · every 10–30 minutes
          </p>
        </div>

        {/* Source summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {sourceGroups.map(({ src, latest }) => {
            const info = SOURCE_LABELS[src] ?? { label: src, icon: '⚙️' }
            return (
              <div key={src}
                className={`bg-white rounded-2xl p-5 border shadow-sm
                  ${latest?.status === 'error' ? 'border-red-200' : 'border-gray-100'}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">{info.icon}</span>
                  <span className="font-semibold text-gray-800">{info.label}</span>
                </div>
                {latest ? (
                  <>
                    <StatusBadge status={latest.status} />
                    <p className="text-xs text-gray-400 mt-2">
                      {timeAgo(latest.started_at)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {latest.records_saved} records saved
                    </p>
                    {latest.error_message && (
                      <p className="text-xs text-red-500 mt-2 truncate">
                        {latest.error_message}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-gray-400">No runs yet</p>
                )}
              </div>
            )
          })}
        </div>

        {/* Full log table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50">
            <h2 className="font-semibold text-gray-800">Recent Runs</h2>
          </div>

          {loading ? <div className="p-6"><Spinner /></div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-400 uppercase tracking-wider">
                  <tr>
                    <th className="text-left px-6 py-3">Source</th>
                    <th className="text-left px-6 py-3">Status</th>
                    <th className="text-left px-6 py-3">Started</th>
                    <th className="text-left px-6 py-3">Records</th>
                    <th className="text-left px-6 py-3">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log.id}
                      className={`border-t border-gray-50
                        ${log.status === 'error' ? 'bg-red-50' : 'hover:bg-gray-50'}`}>
                      <td className="px-6 py-3 font-medium text-gray-700">
                        {SOURCE_LABELS[log.source_name]?.icon}{' '}
                        {SOURCE_LABELS[log.source_name]?.label ?? log.source_name}
                      </td>
                      <td className="px-6 py-3">
                        <StatusBadge status={log.status} />
                      </td>
                      <td className="px-6 py-3 text-gray-500">
                        {timeAgo(log.started_at)}
                      </td>
                      <td className="px-6 py-3 text-gray-500">
                        {log.records_saved}
                      </td>
                      <td className="px-6 py-3 text-red-500 max-w-xs truncate text-xs">
                        {log.error_message || '—'}
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                        No fetch logs yet. Start Celery worker to populate this table.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>
    </div>
  )
}