// src/components/cards/WhaleCard.jsx
import { fmtUSD, timeAgo } from '../../utils/formatters'
const TYPE_STYLE = { buy:'bg-green-100 text-green-700', sell:'bg-red-100 text-red-700' }
export default function WhaleCard({ tx }) {
  const isBig = tx.quote_amount >= 500_000
  return (
    <div className={`bg-white rounded-xl p-4 border shadow-sm
      ${isBig?'border-orange-200 bg-orange-50':'border-gray-100'}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-800">{tx.pair_name}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
            ${TYPE_STYLE[tx.trade_type]??'bg-gray-100 text-gray-600'}`}>
            {tx.trade_type?.toUpperCase() || '—'}
          </span>
          {isBig && <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">🐋 BIG</span>}
        </div>
        <span className="text-xs text-gray-400">{timeAgo(tx.tx_at)}</span>
      </div>
      <p className="text-xl font-bold text-gray-900">{fmtUSD(tx.quote_amount)}</p>
      <p className="text-xs text-gray-500 mt-1">{tx.dex_name} · {tx.network}</p>
    </div>
  )
}