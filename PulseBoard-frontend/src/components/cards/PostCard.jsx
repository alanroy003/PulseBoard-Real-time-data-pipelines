// src/components/cards/PostCard.jsx
import { Link } from 'react-router-dom'
import { timeAgo } from '../../utils/formatters'
export default function PostCard({ post }) {
  return (
    <Link to={`/forum/${post.id}`}
       className="block bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="font-semibold text-gray-800 mb-1">{post.title}</p>
          <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
            <span>by <span className="text-indigo-600 font-medium">{post.author.username}</span></span>
            <span>{post.author.reputation} pts</span>
            <span>{timeAgo(post.created_at)}</span>
            <span>{post.views} views</span>
          </div>
          {post.tags?.length > 0 && (
            <div className="flex gap-1 mt-2 flex-wrap">
              {post.tags.map(t => (
                <span key={t.slug} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  #{t.name}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="text-center min-w-[48px]">
          <p className="text-xl font-bold text-indigo-600">{post.vote_count}</p>
          <p className="text-xs text-gray-400">votes</p>
          <p className="text-sm font-medium text-gray-700 mt-1">{post.reply_count}</p>
          <p className="text-xs text-gray-400">replies</p>
        </div>
      </div>
    </Link>
  )
}