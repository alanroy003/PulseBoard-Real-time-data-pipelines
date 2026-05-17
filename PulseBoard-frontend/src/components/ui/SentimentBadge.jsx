// src/components/ui/SentimentBadge.jsx
const S = {bullish:'bg-green-100 text-green-700',bearish:'bg-red-100 text-red-700',neutral:'bg-gray-100 text-gray-600'}
const I = {bullish:'🟢',bearish:'🔴',neutral:'⚪'}
export default function SentimentBadge({ sentiment }) {
  return <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${S[sentiment]??S.neutral}`}>{I[sentiment]} {sentiment}</span>
}