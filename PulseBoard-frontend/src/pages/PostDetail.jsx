// src/pages/PostDetail.jsx
import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Spinner from '../components/ui/Spinner'
import {
  getPost, getReplies, createReply,
  votePost, voteReply, acceptReply
} from '../services/forumService'
import { useAuthStore } from '../store/authStore'
import { timeAgo } from '../utils/formatters'

// ── Reply component (recursive for threading) ─────────────────────────
function ReplyItem({ reply, postAuthorId, postId, onRefresh, depth = 0 }) {
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [replyBody,     setReplyBody]     = useState('')
  const [submitting,    setSubmitting]    = useState(false)

  const token = useAuthStore(s => s.token)
  const user  = useAuthStore(s => s.user)

  const handleVote = async (dir) => {
    if (!token) return
    try {
      await voteReply(postId, reply.id, dir)
      onRefresh()
    } catch (e) {
      console.error(e)
    }
  }

  const handleAccept = async () => {
    try {
      await acceptReply(postId, reply.id)
      onRefresh()
    } catch (e) {
      console.error(e)
    }
  }

  const handleReply = async () => {
    if (!replyBody.trim()) return
    setSubmitting(true)
    try {
      await createReply(postId, { body: replyBody, parent: reply.id })
      setReplyBody('')
      setShowReplyForm(false)
      onRefresh()
    } catch (e) {
      console.error(e)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={`${depth > 0 ? 'ml-8 border-l-2 border-indigo-50 pl-4' : ''}`}>
      <div className={`bg-white rounded-xl p-4 border shadow-sm mb-3
        ${reply.is_accepted ? 'border-green-200 bg-green-50' : 'border-gray-100'}`}>

        {reply.is_accepted && (
          <div className="flex items-center gap-1 text-green-600 text-xs font-semibold mb-2">
            ✅ Accepted Answer
          </div>
        )}

        {/* Author row */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center
                          justify-center text-indigo-600 font-bold text-xs">
            {reply.author.username[0].toUpperCase()}
          </div>
          <span className="text-sm font-medium text-gray-700">
            {reply.author.username}
          </span>
          <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
            {reply.author.reputation} pts
          </span>
          <span className="text-xs text-gray-400 ml-auto">
            {timeAgo(reply.created_at)}
          </span>
        </div>

        {/* Body */}
        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap mb-3">
          {reply.body}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {/* Vote */}
          <div className="flex items-center gap-1">
            <button onClick={() => handleVote(1)} disabled={!token}
              className="text-gray-400 hover:text-green-600 disabled:opacity-40
                         transition text-lg leading-none">▲</button>
            <span className="text-sm font-medium text-gray-600">
              {reply.vote_count}
            </span>
            <button onClick={() => handleVote(-1)} disabled={!token}
              className="text-gray-400 hover:text-red-500 disabled:opacity-40
                         transition text-lg leading-none">▼</button>
          </div>

          {/* Reply */}
          {token && depth < 2 && (
            <button onClick={() => setShowReplyForm(!showReplyForm)}
              className="text-xs text-indigo-600 hover:underline">
              Reply
            </button>
          )}

          {/* Accept (post author only) */}
          {token && user?.id === postAuthorId && !reply.is_accepted && (
            <button onClick={handleAccept}
              className="text-xs text-green-600 hover:underline ml-auto">
              ✓ Accept answer
            </button>
          )}
        </div>
      </div>

      {/* Inline reply form */}
      {showReplyForm && (
        <div className="ml-8 mb-3">
          <textarea value={replyBody} onChange={e => setReplyBody(e.target.value)}
            placeholder={`Reply to ${reply.author.username}…`}
            rows={3}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm
                       focus:outline-none focus:border-indigo-400 focus:ring-2
                       focus:ring-indigo-100 transition resize-none mb-2" />
          <div className="flex gap-2">
            <button onClick={handleReply} disabled={submitting}
              className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-xs
                         font-medium hover:bg-indigo-700 disabled:opacity-50 transition">
              {submitting ? 'Posting…' : 'Post reply'}
            </button>
            <button onClick={() => setShowReplyForm(false)}
              className="text-xs text-gray-400 hover:text-gray-600">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Nested children */}
      {reply.children?.map(child => (
        <ReplyItem
          key={child.id}
          reply={child}
          postAuthorId={postAuthorId}
          postId={postId}
          onRefresh={onRefresh}
          depth={depth + 1}
        />
      ))}
    </div>
  )
}

// ── Main PostDetail component ──────────────────────────────────────────
export default function PostDetail() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const [post,     setPost]     = useState(null)
  const [replies,  setReplies]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [newReply, setNewReply] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const token = useAuthStore(s => s.token)
  const user  = useAuthStore(s => s.user)

  const loadData = () => {
    Promise.all([getPost(id), getReplies(id)])
      .then(([postRes, repliesRes]) => {
        setPost(postRes.data)
        const r = repliesRes.data
        setReplies(Array.isArray(r) ? r : (r.results ?? []))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [id])

const handlePostVote = async (dir) => {
  if (!token) {
    toast.error('Sign in to vote')
    navigate('/login', { state: { from: `/forum/${id}` } })
    return
  }
  try {
    await votePost(id, dir)
    loadData()
    toast.success(dir === 1 ? 'Upvoted! ▲' : 'Downvoted ▼')
  } catch (e) {
    toast.error(e.response?.data?.detail ?? 'Could not vote')
  }
}

const handleNewReply = async () => {
  if (!newReply.trim()) return
  setSubmitting(true)
  try {
    await createReply(id, { body: newReply })
    setNewReply('')
    loadData()
    toast.success('Reply posted!')
  } catch {
    toast.error('Failed to post reply. Are you signed in?')
  } finally {
    setSubmitting(false)
  }
}

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Spinner />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="text-center py-20 text-gray-400">Post not found.</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-8">

        <Link to="/forum" className="text-sm text-indigo-600 hover:underline">
          ← Back to Forum
        </Link>

        {/* Post */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mt-4 mb-6">

          {/* Author + meta */}
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center
                            justify-center text-indigo-600 font-bold text-sm">
              {post.author.username[0].toUpperCase()}
            </div>
            <div>
              <span className="text-sm font-medium text-gray-800">
                {post.author.username}
              </span>
              <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5
                               rounded-full ml-2">
                {post.author.reputation} pts
              </span>
            </div>
            <span className="text-xs text-gray-400 ml-auto">
              {timeAgo(post.created_at)} · {post.views} views
            </span>
          </div>

          {/* Title + body */}
          <h1 className="text-xl font-bold text-gray-900 mb-3">{post.title}</h1>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap mb-4">
            {post.body}
          </p>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-4">
              {post.tags.map(t => (
                <span key={t.slug}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  #{t.name}
                </span>
              ))}
            </div>
          )}

          {/* Vote */}
          <div className="flex items-center gap-3 pt-3 border-t border-gray-50">
            <div className="flex items-center gap-2">
              <button onClick={() => handlePostVote(1)}
                className="text-gray-400 hover:text-green-600 transition text-xl">▲</button>
              <span className="font-semibold text-gray-700">{post.vote_count}</span>
              <button onClick={() => handlePostVote(-1)}
                className="text-gray-400 hover:text-red-500 transition text-xl">▼</button>
            </div>
            <span className="text-sm text-gray-400">
              {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
            </span>
          </div>
        </div>

        {/* Replies */}
        <h2 className="text-base font-semibold text-gray-700 mb-4">
          {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}
        </h2>

        <div className="mb-8">
          {replies.map(reply => (
            <ReplyItem
              key={reply.id}
              reply={reply}
              postAuthorId={post.author.id}
              postId={id}
              onRefresh={loadData}
              depth={0}
            />
          ))}
          {replies.length === 0 && (
            <div className="text-center py-10 text-gray-400">
              <p className="text-3xl mb-2">💬</p>
              <p className="text-sm">No replies yet. Be the first to answer!</p>
            </div>
          )}
        </div>

        {/* New reply form */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-3">Your Reply</h3>
          {!token
            ? (
              <p className="text-sm text-gray-500">
                <button onClick={() => navigate('/login')}
                  className="text-indigo-600 hover:underline font-medium">
                  Log in
                </button>{' '}
                to post a reply.
              </p>
            ) : (
              <>
                <textarea value={newReply} onChange={e => setNewReply(e.target.value)}
                  placeholder="Write your answer or comment…"
                  rows={5}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm
                             focus:outline-none focus:border-indigo-400 focus:ring-2
                             focus:ring-indigo-100 transition resize-none mb-3" />
                <button onClick={handleNewReply} disabled={submitting}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm
                             font-medium hover:bg-indigo-700 disabled:opacity-50 transition">
                  {submitting ? 'Posting…' : 'Post Reply'}
                </button>
              </>
            )
          }
        </div>

      </main>
    </div>
  )
}