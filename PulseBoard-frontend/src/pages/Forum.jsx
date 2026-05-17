// src/pages/Forum.jsx
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import PostCard from '../components/cards/PostCard'
import Spinner from '../components/ui/Spinner'
import { getPosts, getTags } from '../services/forumService'
import { useAuthStore } from '../store/authStore'

const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest' },
  { value: '-vote_count', label: 'Top Voted' },
]

export default function Forum() {
  const [rawPosts,    setRawPosts]    = useState([])
  const [rawTags,     setRawTags]     = useState([])
  const [activeTag,   setActiveTag]   = useState('')
  const [sort,        setSort]        = useState('-created_at')
  const [loading,     setLoading]     = useState(true)
  const [page,        setPage]        = useState(1)
  const [meta,        setMeta]        = useState({})

  const token    = useAuthStore(s => s.token)
  const navigate = useNavigate()

  // Load tags once
  useEffect(() => {
    getTags()
      .then(r => setRawTags(r.data))
      .catch(console.error)
  }, [])

  // Load posts on filter change
  useEffect(() => {
    setLoading(true)
    const params = {
      sort,
      page,
      ...(activeTag && { tag: activeTag }),
    }
    getPosts(params)
      .then(r => {
        setRawPosts(r.data)
        // If the response is a paginated object, update meta
        if (r.data && !Array.isArray(r.data)) {
          setMeta({ 
            count: r.data.count, 
            next: r.data.next, 
            prev: r.data.previous 
          })
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [sort, activeTag, page])

  // DEFENSIVE DATA EXTRACTION
  // These ensure that the .map() functions below always receive an array
  const posts = Array.isArray(rawPosts) ? rawPosts : (rawPosts?.results ?? [])
  const tags  = Array.isArray(rawTags)  ? rawTags  : (rawTags?.results  ?? [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Community Forum</h1>
            <p className="text-sm text-gray-400 mt-1">
              Ask questions · Share analysis · Discuss crypto
            </p>
          </div>
          {token
            ? (
              <Link to="/forum/new"
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl
                           text-sm font-medium hover:bg-indigo-700 transition">
                + New Post
              </Link>
            ) : (
              <button onClick={() => navigate('/login')}
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl
                           text-sm font-medium hover:bg-indigo-700 transition">
                Login to Post
              </button>
            )
          }
        </div>

        <div className="flex gap-6">

          {/* Left — Tag sidebar */}
          <aside className="hidden md:block w-48 shrink-0">
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
                Tags
              </p>
              <button
                onClick={() => { setActiveTag(''); setPage(1) }}
                className={`block w-full text-left px-3 py-2 rounded-lg text-sm mb-1
                  ${activeTag === ''
                    ? 'bg-indigo-50 text-indigo-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'}`}>
                All topics
              </button>
              {tags.map(tag => (
                <button key={tag.slug || tag.id}
                  onClick={() => { setActiveTag(tag.slug); setPage(1) }}
                  className={`block w-full text-left px-3 py-2 rounded-lg text-sm mb-1
                    ${activeTag === tag.slug
                      ? 'bg-indigo-50 text-indigo-600 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'}`}>
                  #{tag.name}
                </button>
              ))}
            </div>
          </aside>

          {/* Right — Post list */}
          <div className="flex-1 min-w-0">

            {/* Sort toggle */}
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-gray-400">
                {meta.count ?? posts.length} posts
              </p>
              <div className="flex gap-1 bg-white border border-gray-100 p-1 rounded-xl shadow-sm">
                {SORT_OPTIONS.map(o => (
                  <button key={o.value} onClick={() => { setSort(o.value); setPage(1) }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition
                      ${sort === o.value
                        ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                        : 'text-gray-400 hover:text-gray-700'}`}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {loading && <Spinner />}

            {!loading && posts.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <p className="text-4xl mb-3">💬</p>
                <p className="font-medium">No posts yet</p>
                <p className="text-sm mt-1">Be the first to start a discussion.</p>
              </div>
            )}

            {!loading && posts.length > 0 && (
              <div className="flex flex-col gap-3">
                {posts.map(post => <PostCard key={post.id} post={post} />)}
              </div>
            )}

            {/* Pagination */}
            {(meta.next || meta.prev) && (
              <div className="flex justify-center gap-3 mt-8">
                <button onClick={() => setPage(p => p - 1)} disabled={!meta.prev}
                  className="px-4 py-2 rounded-xl text-sm border border-gray-200 bg-white
                             disabled:opacity-40 hover:border-indigo-300 transition">
                  ← Previous
                </button>
                <span className="px-4 py-2 text-sm text-gray-500">Page {page}</span>
                <button onClick={() => setPage(p => p + 1)} disabled={!meta.next}
                  className="px-4 py-2 rounded-xl text-sm border border-gray-200 bg-white
                             disabled:opacity-40 hover:border-indigo-300 transition">
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}