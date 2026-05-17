// src/components/cards/NewsCard.jsx
import SentimentBadge from '../ui/SentimentBadge'
import { timeAgo } from '../../utils/formatters'

export default function NewsCard({ article, compact = false }) {
  const coins = article.coin_tags
    ? article.coin_tags.split('|').filter(t => ['BTC','ETH','SOL','BNB'].includes(t))
    : []

  if (compact) {
    return (
      <a href={article.url} target="_blank" rel="noreferrer"
         className="block pb-3 border-b border-gray-50 last:border-0
                    hover:bg-gray-50 rounded-lg px-1 py-2 transition">
        <div className="flex items-center gap-2 mb-1">
          <SentimentBadge sentiment={article.sentiment} />
          <span className="text-xs text-gray-400 ml-auto">
            {timeAgo(article.published_at)}
          </span>
        </div>
        <p className="text-xs font-medium text-gray-700 leading-snug line-clamp-2">
          {article.title}
        </p>
      </a>
    )
  }

  return (
    <a href={article.url} target="_blank" rel="noreferrer"
       className="block bg-white rounded-xl p-4 border border-gray-100 shadow-sm
                  hover:shadow-md hover:border-indigo-100 transition">
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <SentimentBadge sentiment={article.sentiment} />
        <span className="text-xs text-gray-400">{article.source?.name}</span>
        <span className="text-xs text-gray-400 ml-auto">
          {timeAgo(article.published_at)}
        </span>
      </div>
      <p className="text-sm font-medium text-gray-800 leading-snug">{article.title}</p>
      {coins.length > 0 && (
        <div className="flex gap-1 mt-2 flex-wrap">
          {coins.map(c => (
            <span key={c}
              className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
              {c}
            </span>
          ))}
        </div>
      )}
    </a>
  )
}