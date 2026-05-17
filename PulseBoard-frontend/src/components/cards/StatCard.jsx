// src/components/cards/StatCard.jsx — add Link support
import { Link } from 'react-router-dom'

export default function StatCard({ label, value, change, icon, href }) {
  const up = parseFloat(change) >= 0
  const content = (
    <div className={`bg-white rounded-2xl p-5 border border-gray-100 shadow-sm
      ${href ? 'hover:border-indigo-200 hover:shadow-md transition cursor-pointer' : ''}`}>
      <div className="flex justify-between items-start mb-2">
        <p className="text-xs text-gray-400 uppercase tracking-wider">{label}</p>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      {change != null && (
        <span className={`text-xs font-semibold mt-1 inline-block
          ${up ? 'text-green-500' : 'text-red-500'}`}>
          {up ? '▲' : '▼'} {Math.abs(parseFloat(change)).toFixed(2)}%
        </span>
      )}
    </div>
  )
  return href ? <Link to={href}>{content}</Link> : content
}