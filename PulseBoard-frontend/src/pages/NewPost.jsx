// src/pages/NewPost.jsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import { createPost, getTags } from '../services/forumService'
import { useEffect } from 'react'

export default function NewPost() {
  const [title,     setTitle]     = useState('')
  const [body,      setBody]      = useState('')
  const [tags,      setTags]      = useState([])
  const [allTags,   setAllTags]   = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [error,     setError]     = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    getTags()
      .then(r => setAllTags(r.data.results ?? r.data))
      .catch(console.error)
  }, [])

  const toggleTag = (slug) => {
    setTags(prev =>
      prev.includes(slug) ? prev.filter(t => t !== slug) : [...prev, slug]
    )
  }

  const handleSubmit = async () => {
  if (!title.trim() || !body.trim()) {
    setError('Title and body are required.')
    return
  }
  setSubmitting(true)
  setError('')
  try {
    const res = await createPost({ title, body, tag_slugs: tags })
    toast.success('Post published! 🎉')
    navigate(`/forum/${res.data.id}`)
  } catch (err) {
    const detail = err.response?.data?.detail
    if (err.response?.status === 401) {
      toast.error('Please sign in to post.')
      navigate('/login', { state: { from: '/forum/new' } })
    } else {
      setError(detail ?? 'Failed to publish. Try again.')
    }
    setSubmitting(false)
  }
}

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-6 py-8">
        <div className="mb-6">
          <Link to="/forum" className="text-sm text-indigo-600 hover:underline">
            ← Back to Forum
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">New Post</h1>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600
                            text-sm rounded-xl p-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)}
              placeholder="What's your question or discussion topic?"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm
                         focus:outline-none focus:border-indigo-400 focus:ring-2
                         focus:ring-indigo-100 transition" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Body</label>
            <textarea value={body} onChange={e => setBody(e.target.value)}
              placeholder="Describe your question or share your analysis…"
              rows={8}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm
                         focus:outline-none focus:border-indigo-400 focus:ring-2
                         focus:ring-indigo-100 transition resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <button key={tag.slug} onClick={() => toggleTag(tag.slug)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition
                    ${tags.includes(tag.slug)
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  #{tag.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link to="/forum"
              className="px-4 py-2 rounded-xl text-sm text-gray-500
                         border border-gray-200 hover:border-gray-300 transition">
              Cancel
            </Link>
            <button onClick={handleSubmit} disabled={submitting}
              className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm
                         font-medium hover:bg-indigo-700 disabled:opacity-50 transition">
              {submitting ? 'Publishing…' : 'Publish Post'}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}